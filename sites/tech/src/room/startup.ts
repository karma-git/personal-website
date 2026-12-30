import {requireElement} from './dom.js';
import {trackRoomEvent} from './analytics.js';

const ru = document.documentElement.lang === 'ru';
const startup = requireElement('#startup');
const stage = requireElement('#load-stage');
const percent = requireElement('#load-percent');
const track = requireElement('#load-track');
const fill = requireElement('i', track);
const canvas = requireElement<HTMLCanvasElement>('main > canvas');
const controller = new AbortController();

requireElement('#reading-view').addEventListener('click', () => trackRoomEvent({event: 'reading_view_open'}));
function fail(error: unknown) {
  if (controller.signal.aborted) return;
  controller.abort();
  console.error('Room startup failed', error);
  startup.classList.add('failed');
}

async function download() {
  const link = requireElement<HTMLLinkElement>('#room-model');
  const reload = !!link.dataset.retry;
  if (reload) performance.mark('room:request');
  const response = await fetch(link.href, {
    signal: controller.signal,
    cache: reload ? 'reload' : 'default',
  });
  if (!response.ok || !response.body) throw Error(`Room model HTTP ${response.status}`);

  // Fetch exposes decoded chunks. An HTTP-encoded Content-Length counts different bytes.
  const total = response.headers.has('Content-Encoding') ? 0 : Number(response.headers.get('Content-Length'));
  let received = 0;
  let previous = -1;
  const measured = response.body.pipeThrough(new TransformStream({
    transform(chunk, output) {
      received += chunk.byteLength;
      if (total > 0) {
        const value = Math.floor(received * 100 / total);
        if (value !== previous) {
          previous = value;
          track.setAttribute('aria-valuenow', String(value));
          percent.textContent = fill.style.width = value + '%';
        }
      }
      output.enqueue(chunk);
    },
    flush() {
      performance.mark('room:downloaded');
      track.removeAttribute('aria-valuenow');
      fill.style.removeProperty('width');
      percent.textContent = '';
      stage.textContent = ru ? 'Готовим комнату' : 'Preparing room';
    },
  }));
  const data = link.href.endsWith('.gz') ? measured.pipeThrough(new DecompressionStream('gzip')) : measured;
  return new Response(data).arrayBuffer();
}

async function start() {
  canvas.addEventListener('webglcontextlost', fail, {once: true});
  const model = download();
  await Promise.all([model, import('./room.js').then(room => room.buildRoom(canvas, model))]);
  if (controller.signal.aborted) return;
  canvas.removeEventListener('webglcontextlost', fail);
  startup.hidden = true;
  canvas.inert = requireElement('#room-map').inert = requireElement('#sound').inert = false;
  document.querySelector<HTMLElement>('.portrait-controls:not([hidden]) [aria-pressed=true]')?.focus({preventScroll: true});
  performance.mark('room:controls');
  requestAnimationFrame(() => performance.mark('room:visible'));
}

void start().catch(fail);
