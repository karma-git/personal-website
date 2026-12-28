import {preferences, saveSound} from './preferences.js';
import {mediaBase, themeTracks} from './media.js';
import {requireElement} from './dom.js';
const bucket = mediaBase + 'ipod/';
const originals = [
  {title: 'Надо было ставить линукс V.2.0.0', file: 'linux.mp3', cover: 'linux-6b0451fbc0.webp'},
  {title: 'QA не плюй мне в душу', file: 'qa.mp3', cover: 'qa-cb4677cb58.webp'},
  {title: 'Не мотивированное говно', file: 'not-motivated.mp3', cover: 'not-motivated-8d520490f1.webp'},
];

function clock(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return minutes + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

export function musicPlayer(canvas: HTMLCanvasElement, sound: HTMLButtonElement) {
  let tracks = originals;
  let theme = '';
  let resumePending = false;
  let volume = 0.7;
  let gain = 1;
  let frame = 0;
  let switching = false;
  const dialog = requireElement<HTMLDialogElement>('#music-player');
  const audio = requireElement<HTMLAudioElement>('#music-audio', dialog);
  const title = requireElement('#music-track', dialog);
  const covers = document.querySelectorAll<HTMLImageElement>('.ipod-cover');
  for (const cover of covers) {
    cover.addEventListener('error', () => {
      if (cover.src.startsWith(bucket) && tracks[current].cover) cover.src = './covers/' + tracks[current].cover;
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

  function buildQueue() {
    queue.replaceChildren();
    return tracks.map((track, index) => {
      const row = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = track.title;
      button.addEventListener('click', () => {
        saveSound(true);
        select(index, true);
      });
      row.append(button);
      queue.append(row);
      return button;
    });
  }
  let buttons = buildQueue();

  function showError() {
    status.textContent = 'This track is currently unavailable.';
    status.hidden = false;
    miniState.textContent = 'Track unavailable';
  }

  async function start() {
    resumePending = false;
    const request = ++playRequest;
    status.hidden = true;
    miniState.textContent = 'iPod';
    try {
      const playback = audio.play();
      updatePlaybackControls();
      await playback;
    } catch (error) {
      if (request === playRequest && !(error instanceof DOMException && error.name === 'AbortError')) {
        if (error instanceof DOMException && error.name === 'NotAllowedError') {
          resumePending = preferences.sound === 'on';
        } else showError();
        updatePlaybackControls();
      }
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

  const tv = requireElement("#device-screen");
  function applyGain() {
    const video = document.querySelector<HTMLVideoElement>('#player video');
    const duck = !tv.hidden || (video && !video.paused && !video.ended && !video.muted) ? 0.12 : 1;
    audio.volume = volume * gain * duck;
  }
  for (const event of ['play', 'pause', 'ended', 'volumechange', 'emptied']) {
    document.addEventListener(event, e => {
      if (e.target instanceof HTMLVideoElement) applyGain();
    }, true);
  }
  new MutationObserver(applyGain).observe(tv, {attributeFilter: ["hidden"]});
  new MutationObserver(applyGain).observe(requireElement('#player'), {childList:true});

  function fade(to: number, done?: () => void) {
    cancelAnimationFrame(frame);
    const from = gain, startTime = performance.now();
    function step(now: number) {
      const t = Math.min(1, Math.max(0, (now - startTime) / 320));
      gain = from + (to - from) * t;
      applyGain();
      if (t < 1) frame = requestAnimationFrame(step);
      else done?.();
    }
    frame = requestAnimationFrame(step);
  }

  function setTheme(id: string, userChoice: boolean) {
    if (theme === id) return;
    const initial = !theme;
    theme = id;
    const playTheme = userChoice && preferences.sound !== 'off';
    resumePending = false;
    // A paused player needs play() in the trusted event itself. Only fade
    // out an already playing element, and respect pause during that fade.
    const transition = playTheme && !audio.paused && !audio.ended && !audio.error;
    if (playTheme && !dialog.open) mini.hidden = false;
    const change = () => {
      const track = themeTracks[theme];
      tracks = track ? [{title: theme[0].toUpperCase() + theme.slice(1),
        file: track, cover: ''}, ...originals] : originals;
      buttons = buildQueue();
      switching = false;
      select(0, playTheme && (!transition || !audio.paused));
      // Audible from the outset so the browser applies its normal autoplay policy.
      if (initial && preferences.sound === 'on') start();
    };
    switching = true;
    if (transition) fade(0, change);
    else change();
  }

  function select(index: number, autoplay: boolean) {
    if (switching) return;
    cancelAnimationFrame(frame);
    ++playRequest;
    current = (index + tracks.length) % tracks.length;
    const track = tracks[current];
    status.hidden = true;
    miniState.textContent = 'iPod';
    title.textContent = miniTrack.textContent = track.title;
    miniOpen.setAttribute('aria-label', 'Open iPod · ' + track.title);
    buttons.forEach((button, i) => button.setAttribute('aria-current', i === current ? 'true' : 'false'));
    for (const cover of covers) cover.src = track.cover ? new URL(track.cover, bucket).href : '/img/favicon.ico';
    audio.loop = !track.cover;
    audio.pause();
    audio.src = new URL(track.file, bucket).href;
    gain = autoplay ? 0 : 1;
    applyGain();
    if (autoplay) fade(1);
    updateTime();
    if (autoplay) start();
    else updatePlaybackControls();
  }

  function updatePlaybackControls() {
    const playing = !audio.paused && !audio.ended && !audio.error;
    for (const button of playButtons) {
      button.textContent = playing ? 'Ⅱ' : '▶';
      button.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    }
    sound.textContent = playing ? '♫ Sound on' : '♫ Sound off';
    sound.setAttribute('aria-pressed', String(playing));
  }

  function pause() {
    saveSound(false);
    resumePending = false;
    ++playRequest;
    audio.pause();
    updatePlaybackControls();
  }

  function resume(event: Event) {
    if (!resumePending || !event.isTrusted || preferences.sound !== 'on') return;
    if (event instanceof KeyboardEvent && (event.repeat || event.ctrlKey || event.metaKey ||
        event.altKey || ['Escape','Shift','Tab','Control','Alt','Meta'].includes(event.key))) return;
    // The control's own handler must be the only one to toggle playback.
    if (event.target instanceof Element && event.target.closest(
      '#sound,#music-play,#music-mini-play,#music-mini-dismiss,#music-queue,#style-menu')) return;
    start();
  }
  document.addEventListener('pointerup', resume, true);
  document.addEventListener('keydown', resume, true);
  document.addEventListener('click', resume, true);

  sound.addEventListener('click', () => {
    if (!audio.paused && !audio.ended) {
      pause();
      return;
    }
    saveSound(true);
    mini.hidden = false;
    start();
  });

  function updateVolumeControls() {
    for (const control of volumeControls) {
      control.value = String(Math.round(volume * 100));
      control.setAttribute('aria-valuetext', control.value + '%');
    }
  }

  volume = Number(volumeControls[0].value) / 100;
  applyGain();
  for (const control of volumeControls) {
    control.addEventListener('input', () => {
      volume = Number(control.value) / 100;
      applyGain();
      updateVolumeControls();
    });
  }

  updateVolumeControls();

  for (const button of playButtons) {
    button.addEventListener('click', () => {
      if (audio.paused) { saveSound(true); start(); }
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
  for (const event of ['play', 'playing', 'pause', 'emptied']) audio.addEventListener(event, updatePlaybackControls);
  audio.addEventListener('ended', () => {
    if (current < tracks.length - 1) select(current + 1, true);
    else select(theme === 'original' ? 0 : 1, true);
  });
  audio.addEventListener('error', () => {
    audio.pause();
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

  return {open, setTheme};
}
