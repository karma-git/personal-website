// A short original power-chord loop. All sound is synthesized locally.
export function setupAudio(button, status) {
  let context, interval;
  function stop() {
    clearInterval(interval);
    if (context) context.close().catch(() => {});
    context = null;
    button.textContent = '♫ Sound off';
    button.setAttribute('aria-pressed', 'false');
  }
  button.onclick = async () => {
    if (context) return stop();
    try {
      const audio = new AudioContext();
      context = audio;
      await audio.resume();
      if (context !== audio) return;
      const master = audio.createGain();
      master.gain.value = 0.13;
      master.connect(audio.destination);
      function note(time, frequency, duration, type, volume, slide = false) {
        const osc = audio.createOscillator(), envelope = audio.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(frequency, time);
        if (slide) osc.frequency.exponentialRampToValueAtTime(45, time + duration);
        envelope.gain.setValueAtTime(.001, time);
        envelope.gain.exponentialRampToValueAtTime(volume, time + .009);
        envelope.gain.exponentialRampToValueAtTime(.001, time + duration);
        osc.connect(envelope).connect(master);
        osc.start(time); osc.stop(time + duration);
      }
      let beat = 0, next = audio.currentTime + .04;
      function schedule() {
        next = Math.max(next, audio.currentTime);
        while (next < audio.currentTime + .12) {
          const root = [110, 87.31, 130.81, 98][Math.floor(beat / 8) % 4];
          if (beat % 2 === 0 || beat % 8 === 7) {
            note(next, root, .19, 'triangle', .52);
            note(next, root * 1.5, .15, 'sawtooth', .09);
          }
          if (beat % 4 === 0) note(next, 135, .12, 'sine', .7, true);
          if (beat % 4 === 2) note(next, 180, .07, 'triangle', .26);
          note(next, 3071, .024, 'square', .027);
          next += 60 / 112 / 2;
          beat++;
        }
      }
      schedule(); interval = setInterval(schedule, 45);
      button.textContent = '♫ Sound on';
      button.setAttribute('aria-pressed', 'true');
    } catch { stop(); status.textContent = 'Audio is unavailable in this browser.'; }
  };
  window.addEventListener('pagehide', stop);
}
