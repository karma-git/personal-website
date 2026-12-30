// Keep the original GLB for development and browsers without DecompressionStream.
// Both locales can share a single lossless, content-addressed production copy.
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';

const packed = gzipSync(readFileSync('build/room/models/room-assets.glb'), {level: 9});
const hash = createHash('sha256').update(packed).digest('hex').slice(0, 20);
const url = `/room/models/room-assets.${hash}.glb.gz`;
writeFileSync('build' + url, packed);
for (const file of ['build/room/index.html', 'build/ru/room/index.html']) {
  const html = readFileSync(file, 'utf8');
  if (!html.includes('id="room-model"')) throw Error(`Missing model link in ${file}`);
  writeFileSync(file, html.replace('id="room-model"', `id="room-model" data-packed="${url}"`));
}
writeFileSync('build/_headers', `${url}\n  Cache-Control: public, max-age=31536000, immutable\n`, {flag: 'wx'});
