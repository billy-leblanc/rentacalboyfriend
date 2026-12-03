/*
 * Little UI sounds, synthesized in the browser (no audio files to download).
 * Use: Sounds.play('twinkle')
 * Mute: Sounds.setMuted(true) (remembered on this device)
 */
window.Sounds = (function () {
  const MUTE_KEY = 'cbf-sounds-muted';
  const VOLUME = 0.18; // keep it gentle
  let ctx = null;
  let master = null;

  function audio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = VOLUME;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // A soft bell: a triangle wave plus quiet overtones, with a quick attack and a gentle fade.
  function bell(ac, freq, start, duration, loudness) {
    const env = ac.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(loudness, start + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    env.connect(master);
    [[1, 'triangle', 1], [2, 'sine', 0.3], [3.01, 'sine', 0.1]].forEach(([mult, type, level]) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq * mult, start);
      gain.gain.value = level;
      osc.connect(gain).connect(env);
      osc.start(start);
      osc.stop(start + duration + 0.05);
    });
  }

  // Major pentatonic steps (in semitones): always sounds happy, never clashes.
  const PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  const ROOT = 523.25; // C5
  const note = (semitones) => ROOT * Math.pow(2, semitones / 12);

  const SOUNDS = {
    // Music-box run up four notes, then a tiny sparkle. Starts on a random step so it varies.
    twinkle(ac) {
      const t = ac.currentTime + 0.01;
      const startStep = Math.floor(Math.random() * 4);
      const steps = PENTATONIC.slice(startStep, startStep + 4);
      steps.forEach((st, i) => {
        const last = i === steps.length - 1;
        bell(ac, note(st), t + i * 0.075, last ? 0.7 : 0.32, last ? 0.9 : 0.7);
      });
      const top = steps[steps.length - 1] + 12;
      bell(ac, note(top), t + 0.36, 0.35, 0.25);
      bell(ac, note(top + 7), t + 0.43, 0.4, 0.18);
    }
  };

  function isMuted() {
    try { return localStorage.getItem(MUTE_KEY) === '1'; } catch { return false; }
  }

  return {
    play(name) {
      if (isMuted() || !SOUNDS[name]) return;
      try {
        const ac = audio();
        if (ac) SOUNDS[name](ac);
      } catch { /* sound is a nice-to-have; never break a click over it */ }
    },
    setMuted(muted) {
      try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch { /* ignore */ }
    },
    isMuted
  };
})();
