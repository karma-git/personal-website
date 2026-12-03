const bucket = 'https://s3.ht26.andrewhorbach.com/public/personal-website/ipod/';
const tracks = [
  {title: 'Надо было ставить линукс V.2.0.0', file: 'linux.mp3'},
  {title: 'QA не плюй мне в душу', file: 'qa.mp3'},
  {title: 'Не мотивированное говно', file: 'not-motivated.mp3'},
];

function clock(seconds) {
  const minutes = Math.floor(seconds / 60);
  return minutes + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

export function musicPlayer(canvas, sound) {
  const dialog = document.querySelector('#music-player');
  const audio = dialog.querySelector('#music-audio');
  const title = dialog.querySelector('#music-track');
  const play = dialog.querySelector('#music-play');
  const mini = document.querySelector('#music-mini');
  const miniOpen = mini.querySelector('#music-mini-open');
  const miniTrack = mini.querySelector('#music-mini-track');
  const miniState = mini.querySelector('#music-mini-state');
  const playButtons = [play, mini.querySelector('#music-mini-play')];
  const volumeControls = [dialog, mini].map(player => player.querySelector('.music-volume input'));
  const seek = dialog.querySelector('#music-seek');
  const elapsed = dialog.querySelector('#music-elapsed');
  const duration = dialog.querySelector('#music-duration');
  const queue = dialog.querySelector('#music-queue');
  const status = dialog.querySelector('#music-status');
  let current = 0;
  let playRequest = 0;
  let returnFocus = canvas;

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
      if (request === playRequest && error.name !== 'AbortError') showError();
    }
  }

  function updateTime() {
    const known = Number.isFinite(audio.duration) && audio.duration > 0;
    seek.disabled = !known;
    seek.max = known ? audio.duration : 0;
    seek.value = audio.currentTime;
    elapsed.textContent = clock(audio.currentTime);
    duration.textContent = known ? clock(audio.duration) : '–:–';
  }

  function select(index, autoplay) {
    ++playRequest;
    current = (index + tracks.length) % tracks.length;
    const track = tracks[current];
    status.hidden = true;
    miniState.textContent = 'iPod';
    title.textContent = miniTrack.textContent = track.title;
    miniOpen.setAttribute('aria-label', 'Open iPod · ' + track.title);
    buttons.forEach((button, i) => button.setAttribute('aria-current', i === current ? 'true' : 'false'));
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
      control.value = Math.round(audio.volume * 100);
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
  for (const [direction, offset] of [['previous', -1], ['next', 1]]) {
    for (const id of ['music-' + direction, 'music-mini-' + direction]) {
      document.getElementById(id).addEventListener('click', () => select(current + offset, !audio.paused));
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
  function open(x, y, trigger = canvas) {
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
  mini.querySelector('#music-mini-dismiss').addEventListener('click', () => {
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
