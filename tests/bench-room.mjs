// node tests/bench-room.mjs <production build> <evidence directory> [baseline]
import {chromium, expect} from '@playwright/test';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {extname, resolve, sep} from 'node:path';
import {gzipSync} from 'node:zlib';

const [, , build, out, mode] = process.argv;
mkdirSync(out, {recursive: true});
const profiles = {
  desktop: {width: 1366, height: 768, dpr: 1, cpu: 1, mbps: 65, latency: 35},
  mobile: {width: 390, height: 844, dpr: 2, cpu: 4, mbps: 12, latency: 90},
};

// Only insert User Timing marks in the old production JS, in memory.
function baseline(file, body) {
  const anchors = {
    'room/room.js': [
      ['const canvas = requireElement', 'module'],
      ['const renderer = new T.WebGLRenderer', 'renderer-start'],
      ['scene.environment = createStudioEnvironment(renderer);', 'environment', true],
      ['new GLTFLoader().load(', 'request'],
      ['gltf.scene.traverse(node =>', 'parsed'],
      ['mobileViewWidth = i ? 14.7 : 8.4;', 'bound', true],
      ['person.start();', 'rendered', true],
    ],
    'room/vendor/GLTFLoader.js': [['scope.parse( data, resourcePath', 'downloaded']],
  };
  if (!anchors[file]) return body;
  let code = body.toString();
  for (const [needle, name, after] of anchors[file]) {
    if (!code.includes(needle)) throw Error(needle);
    const mark = "performance.mark('room:" + name + "');";
    code = code.replace(needle, after ? needle + mark : mark + needle);
  }
  return Buffer.from(code);
}

const types = {'.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml'};
const assets = new Map();
const rules = existsSync(build + '/_headers') ? readFileSync(build + '/_headers', 'utf8') : '';
let requests;
const server = createServer((req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  const file = path.slice(1) + (path.endsWith('/') ? 'index.html' : '');
  const source = resolve(build, file);
  if (!source.startsWith(resolve(build) + sep) || !existsSync(source)) return res.writeHead(404).end();
  if (!assets.has(file)) {
    let body = readFileSync(source);
    if (mode === 'baseline') body = baseline(file, body);
    const type = types[extname(file)];
    if (type) body = gzipSync(body);
    const immutable = rules.includes(path + '\n  Cache-Control: public, max-age=31536000, immutable');
    const headers = {
      'Cache-Control': immutable ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate',
      'ETag': '"' + createHash('sha256').update(body).digest('hex') + '"',
      'Content-Type': type || 'application/octet-stream',
      ...(type && {'Content-Encoding': 'gzip'}),
    };
    assets.set(file, {headers, body});
  }
  const {headers, body} = assets.get(file);
  const cached = req.headers['if-none-match'] === headers.ETag;
  const status = cached ? 304 : 200;
  const bytes = cached ? 0 : body.length;
  const socket = req.socket, start = socket.bytesWritten;
  res.writeHead(status, cached ? headers : {...headers, 'Content-Length': bytes});
  res.end(cached ? undefined : body);
  requests.push({path, status, headers, bytes, wire: socket.bytesWritten - start});
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));

// Both versions populate the picker and submit the full frame in the same task.
// Wait for the GPU, visible canvas, enabled controls and another paint opportunity.
function probe() {
  if (!location.pathname.startsWith('/room/')) return;
  const observer = new MutationObserver(() => {
    const button = document.querySelector('.styles > button');
    if (!button) return;
    observer.disconnect();
    const canvas = document.querySelector('main > canvas');
    const gl = canvas.getContext('webgl2');
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    function check() {
      if (gl.isContextLost()) throw Error('Lost WebGL');
      if (gl.getSyncParameter(sync, gl.SYNC_STATUS) !== gl.SIGNALED ||
          !button.checkVisibility() || !canvas.checkVisibility() || canvas.inert ||
          !canvas.onpointerdown || document.querySelector('#map-portrait').disabled ||
          document.querySelector('#startup:not([hidden])')) return requestAnimationFrame(check);
      gl.deleteSync(sync);
      requestAnimationFrame(() => performance.mark('room:usable'));
    }
    requestAnimationFrame(check);
  });
  observer.observe(document, {subtree: true, childList: true});
}

function timings() {
  return {
    offset: performance.timeOrigin - top.performance.timeOrigin,
    marks: Object.fromEntries(performance.getEntriesByType('mark').filter(e => e.name.startsWith('room:'))
      .map(e => [e.name.slice(5), e.startTime])),
    entries: performance.getEntries().filter(e => ['navigation', 'resource', 'paint'].includes(e.entryType))
      .map(e => e.toJSON()),
  };
}

try {
  for (const [profile, p] of Object.entries(profiles)) {
    for (const entry of ['home', 'direct']) {
      for (let run = 1; run <= Number(process.env.RUNS || 3); run++) {
        const context = await chromium.launchPersistentContext('', {
          args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disk-cache-size=268435456'],
          viewport: {width: p.width, height: p.height}, deviceScaleFactor: p.dpr,
          isMobile: profile === 'mobile', hasTouch: profile === 'mobile', reducedMotion: 'reduce',
        });
        await context.addInitScript(probe);
        const browser = context.browser();
        const [page] = context.pages();
        const cdp = await context.newCDPSession(page);
        await cdp.send('Network.enable');
        await cdp.send('Network.emulateNetworkConditions', {
          offline: false, latency: p.latency, downloadThroughput: p.mbps * 125000, uploadThroughput: 625000,
        });
        await cdp.send('Emulation.setCPUThrottlingRate', {rate: p.cpu});
        for (const cache of ['cold', 'warm']) {
          const id = [profile, entry, run, cache].join('-');
          const file = out + '/' + id;
          requests = [];
          await browser.startTracing(page, {categories: ['devtools.timeline', 'blink.user_timing', 'loading', 'gpu', 'cc']});
          await page.goto('http://127.0.0.1:' + server.address().port + (entry === 'home' ? '/' : '/room/'),
            {waitUntil: 'domcontentloaded'});
          if (entry === 'home') await page.frameLocator('iframe').locator('main > canvas').waitFor({state: 'attached'});
          const room = page.frame({url: /\/room\/(index.html)?$/});
          await room.waitForFunction(() => performance.getEntriesByName('room:usable').length, null, {timeout: 60000});
          const frame = await room.evaluate(timings);
          const host = entry === 'home' ? await page.evaluate(timings) : null;
          const ready = frame.offset + frame.marks.usable;
          const trace = await browser.stopTracing();
          writeFileSync(file + '.json.gz', gzipSync(trace));
          if (run === 1) await page.screenshot({path: file + '.png'});
          await room.locator('main > canvas').press('d');
          await expect(room.locator('#status')).toContainText('Lower desk');
          const result = {id, browser: browser.version(), profile: p, ready, frame, host, requests};
          writeFileSync(file + '.json', JSON.stringify(result, null, 2));
          console.log(id, Math.round(ready), requests.filter(r => r.path.includes('.glb')).map(r => r.status));
          await page.goto('about:blank');
        }
        await context.close();
      }
    }
  }
} finally {
  server.close();
}
