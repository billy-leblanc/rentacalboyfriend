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

  // Song easter egg: "Twinkle Twinkle Little Star" (public domain), one note per click.
  // Semitones from C. Phrase-ending notes ring longer.
  const SONG = [0, 0, 7, 7, 9, 9, 7, 5, 5, 4, 4, 2, 2, 0, 7, 7, 5, 5, 4, 4, 2,
                7, 7, 5, 5, 4, 4, 2, 0, 0, 7, 7, 9, 9, 7, 5, 5, 4, 4, 2, 2, 0];
  const PHRASE_ENDS = new Set([6, 13, 20, 27, 34, 41]);
  let songIndex = 0;

  function songNote(ac, st, long) {
    const t = ac.currentTime + 0.005;
    bell(ac, note(st), t, long ? 0.9 : 0.45, 0.85);
    bell(ac, note(st - 12), t, long ? 0.9 : 0.4, 0.22); // soft octave below for warmth
  }

  // Ta-da: a quick sparkly run up two octaves and a final shimmer.
  // Tick: a tiny soft pop for tab taps and passing on a card.
  SOUNDS.tick = function (ac) {
    bell(ac, note(19), ac.currentTime + 0.005, 0.12, 0.35);
  };

  // Bonk: a sad little slide down, for "nice try bozo".
  SOUNDS.bonk = function (ac) {
    const t = ac.currentTime + 0.01;
    const osc = ac.createOscillator();
    const env = ac.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(90, t + 0.35);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(0.35, t + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    osc.connect(env).connect(master);
    osc.start(t);
    osc.stop(t + 0.45);
    bell(ac, note(-12), t + 0.42, 0.5, 0.5);
    bell(ac, note(-13), t + 0.6, 0.7, 0.45);
  };

  // Buzz: a bee. A low sawtooth hum, fluttered by a fast wobble like wings, bending as it flies off.
  SOUNDS.buzz = function (ac) {
    const t = ac.currentTime + 0.01;
    const hum = ac.createOscillator();
    const wings = ac.createOscillator();
    const wingDepth = ac.createGain();
    const soften = ac.createBiquadFilter();
    const env = ac.createGain();
    hum.type = 'sawtooth';
    hum.frequency.setValueAtTime(175, t);
    hum.frequency.linearRampToValueAtTime(215, t + 0.25);
    hum.frequency.linearRampToValueAtTime(160, t + 0.7);
    wings.frequency.value = 38;
    wingDepth.gain.value = 0.35;
    soften.type = 'lowpass';
    soften.frequency.value = 900;
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(0.5, t + 0.05);
    env.gain.setValueAtTime(0.5, t + 0.45);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
    wings.connect(wingDepth).connect(env.gain);
    hum.connect(soften).connect(env).connect(master);
    hum.start(t); wings.start(t);
    hum.stop(t + 0.8); wings.stop(t + 0.8);
  };

  SOUNDS.finale = function (ac) {
    const t = ac.currentTime + 0.05;
    [0, 4, 7, 12, 16, 19, 24].forEach((st, i) => bell(ac, note(st), t + i * 0.055, 0.5, 0.6));
    [24, 28, 31].forEach(st => bell(ac, note(st), t + 0.45, 1.2, 0.35));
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
    // Plays the next song note. Returns true when that note finished the song.
    songStep() {
      const i = songIndex;
      songIndex = (songIndex + 1) % SONG.length;
      if (!isMuted()) {
        try {
          const ac = audio();
          if (ac) songNote(ac, SONG[i], PHRASE_ENDS.has(i));
        } catch { /* ignore */ }
      }
      return i === SONG.length - 1;
    },
    resetSong() { songIndex = 0; },
    setMuted(muted) {
      try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch { /* ignore */ }
    },
    isMuted
  };
})();

/*
 * Real phone vibration. Use: Haptics.buzz(20) or Haptics.buzz([18, 22, 18, 22, 30])
 * Android: the normal vibrate API, pattern and all.
 * iPhone: Safari ignores vibrate(), but flipping a hidden on/off switch makes the phone do its own
 * haptic tap (iOS 18 and up). We tap once per "on" pulse of the pattern. Only works right after
 * the person touches the screen, which is when we use it anyway.
 */
window.Haptics = (function () {
  function iosTap() {
    const label = document.createElement('label');
    label.setAttribute('aria-hidden', 'true');
    label.style.display = 'none';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    label.appendChild(input);
    document.head.appendChild(label);
    label.click();
    label.remove();
  }
  return {
    buzz(pattern) {
      try {
        if (typeof navigator.vibrate === 'function') { navigator.vibrate(pattern); return; }
        const steps = Array.isArray(pattern) ? pattern : [pattern];
        let at = 0;
        steps.forEach((ms, i) => {
          if (i % 2 === 0) setTimeout(iosTap, at); // even steps vibrate, odd steps are pauses
          at += ms;
        });
      } catch { /* vibration is a nice-to-have */ }
    }
  };
})();
