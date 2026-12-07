import {mediaBase} from './media.js';
import {requireElement} from './dom.js';
const bucket = mediaBase + 'ipod/';
const tracks = [
  {title: 'Надо было ставить линукс V.2.0.0', file: 'linux.mp3', cover: 'linux-6b0451fbc0.webp'},
  {title: 'QA не плюй мне в душу', file: 'qa.mp3', cover: 'qa-cb4677cb58.webp'},
  {title: 'Не мотивированное говно', file: 'not-motivated.mp3', cover: 'not-motivated-8d520490f1.webp'},
];

function clock(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return minutes + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

export function musicPlayer(canvas: HTMLCanvasElement, sound: HTMLButtonElement) {
  const dialog = requireElement<HTMLDialogElement>('#music-player');
  const audio = requireElement<HTMLAudioElement>('#music-audio', dialog);
  const title = requireElement('#music-track', dialog);
  const covers = document.querySelectorAll<HTMLImageElement>('.ipod-cover');
  for (const cover of covers) {
    cover.addEventListener('error', () => {
      if (cover.src.startsWith(bucket)) cover.src = './covers/' + tracks[current].cover;
    });
  }
  const play = requireElement('#music-play', dialog);
  const mini = requireElement('#music-mini');
  const miniOpen = requireElement<HTMLButtonElement>('#music-mini-open', mini);
  const miniTrack = requireElement('#music-mini-track', mini);
  const miniState = requireElement('#music-mini-state', mini);
  const playButtons = [play, requireElement('#music-mini-play', mini)];
  const volumeControls = [dialog, mini].map(player => requireElement<HTMLInputElement>('.music-volume input', player));
  const seek = requireElement<HTMLInputElement>('#music-seek', dialog);
  const elapsed = requireElement('#music-elapsed', dialog);
  const duration = requireElement('#music-duration', dialog);
  const queue = requireElement('#music-queue', dialog);
  const status = requireElement('#music-status', dialog);
  let current = 0;
  let playRequest = 0;
  let returnFocus: HTMLElement = canvas;

  const buttons = tracks.map((track, index) => {
    const row = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = track.title;
    button.addEventListener('click', () => select(index, true));
    row.append(button);
    queue.append(row);
    return button;
  });

  function showError() {
    status.textContent = 'This track is currently unavailable.';
    status.hidden = false;
    miniState.textContent = 'Track unavailable';
  }

  async function start() {
    const request = ++playRequest;
    status.hidden = true;
    miniState.textContent = 'iPod';
    try {
      await audio.play();
    } catch (error) {
      if (request === playRequest && !(error instanceof DOMException && error.name === 'AbortError')) showError();
    }
  }

  function updateTime() {
    const known = Number.isFinite(audio.duration) && audio.duration > 0;
    seek.disabled = !known;
    seek.max = String(known ? audio.duration : 0);
    seek.value = String(audio.currentTime);
    elapsed.textContent = clock(audio.currentTime);
    duration.textContent = known ? clock(audio.duration) : '–:–';
  }

  function select(index: number, autoplay: boolean) {
    ++playRequest;
    current = (index + tracks.length) % tracks.length;
    const track = tracks[current];
    status.hidden = true;
    miniState.textContent = 'iPod';
    title.textContent = miniTrack.textContent = track.title;
    miniOpen.setAttribute('aria-label', 'Open iPod · ' + track.title);
    buttons.forEach((button, i) => button.setAttribute('aria-current', i === current ? 'true' : 'false'));
    for (const cover of covers) cover.src = new URL(track.cover, bucket).href;
    audio.src = new URL(track.file, bucket).href;
    updateTime();
    if (autoplay) start();
  }

  function updatePlaybackControls() {
    const playing = !audio.paused && !audio.ended;
    for (const button of playButtons) {
      button.textContent = playing ? 'Ⅱ' : '▶';
      button.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    }
    sound.textContent = playing ? '♫ Sound on' : '♫ Sound off';
    sound.setAttribute('aria-pressed', String(playing));
  }

  function pause() {
    ++playRequest;
    audio.pause();
    updatePlaybackControls();
  }

  sound.addEventListener('click', () => {
    if (!audio.paused && !audio.ended) {
      pause();
      return;
    }
    mini.hidden = false;
    select(0, true);
  });

  function updateVolumeControls() {
    for (const control of volumeControls) {
      control.value = String(Math.round(audio.volume * 100));
      control.setAttribute('aria-valuetext', control.value + '%');
    }
  }

  audio.volume = Number(volumeControls[0].value) / 100;
  for (const control of volumeControls) {
    control.addEventListener('input', () => {
      audio.volume = Number(control.value) / 100;
      updateVolumeControls();
    });
  }
  audio.addEventListener('volumechange', updateVolumeControls);
  updateVolumeControls();

  for (const button of playButtons) {
    button.addEventListener('click', () => {
      if (audio.paused) start();
      else pause();
    });
  }
  seek.addEventListener('input', () => { audio.currentTime = Number(seek.value); });
  for (const [direction, offset] of [['previous', -1], ['next', 1]] as const) {
    for (const id of ['music-' + direction, 'music-mini-' + direction]) {
      requireElement('#' + id).addEventListener('click', () => select(current + offset, !audio.paused));
    }
  }
  for (const event of ['timeupdate', 'durationchange', 'emptied']) audio.addEventListener(event, updateTime);
  for (const event of ['play', 'pause', 'emptied']) audio.addEventListener(event, updatePlaybackControls);
  audio.addEventListener('ended', () => {
    if (current < tracks.length - 1) select(current + 1, true);
    else updatePlaybackControls();
  });
  audio.addEventListener('error', () => {
    showError();
    updatePlaybackControls();
  });
  function open(x: number, y: number, trigger: HTMLElement = canvas) {
    returnFocus = trigger;
    dialog.showModal();
    mini.hidden = true;
    dialog.style.transformOrigin = `${x - (innerWidth - dialog.offsetWidth) / 2}px ${y - (innerHeight - dialog.offsetHeight) / 2}px`;
    play.focus();
  }

  miniOpen.addEventListener('click', () => {
    const rect = miniOpen.getBoundingClientRect();
    open(rect.left + rect.width / 2, rect.top + rect.height / 2, miniOpen);
  });
  requireElement('#music-mini-dismiss', mini).addEventListener('click', () => {
    pause();
    mini.hidden = true;
    canvas.focus({preventScroll: true});
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    mini.hidden = false;
    returnFocus.focus({preventScroll: true});
  });
  select(0, false);

  return {open};
}
