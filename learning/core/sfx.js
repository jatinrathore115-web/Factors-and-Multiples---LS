/* Ice Cave Maths • original synthesised sound (Web Audio). No external files.
   Effects: soft click (select), airy slide (transfer), short chime (confirm), a bright rising "correct" arpeggio,
   a soft falling "not quite" (wrong answer), restrained crack (the attempt breaks), gentle swish and pop (things
   appearing), crystal. Music: a quiet music-box loop over soft pads (see the music section below). */
(function (ICM) {
  'use strict';
  const cfg = ICM.config;
  let ctx = null, master = null, sfxBus = null, noiseBuf = null, musicBus = null;
  let active = 0; const MAX_ACTIVE = 4;
  let ducked = false;
  const played = []; // names of effects actually scheduled (read by tests)

  // Creating an AudioContext can block the page for seconds on some machines (it opens the audio device).
  // prepare() does that once at load, after the first paint, so the Start tap only has to resume it.
  function prepare() {
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        ctx = new AC();
        master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
        sfxBus = ctx.createGain(); sfxBus.gain.value = 0.55; sfxBus.connect(master);
        noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0); let seed = 7;
        for (let i = 0; i < d.length; i++) { seed = (seed * 16807) % 2147483647; d[i] = (seed / 2147483647) * 2 - 1; }
        buildMusicBus();
      }
    } catch (e) { ctx = null; }
  }
  function unlock() {
    prepare();
    try {
      if (ctx && ctx.state === 'suspended') ctx.resume().then(() => music.start(), () => {});
      else music.start();
    } catch (e) { /* stays silent */ }
  }

  /** may a sound play now? the answer sounds (key) always may; others wait out a crowd of overlapping effects */
  function ready(key) { return ctx && !cfg.muted && ctx.state === 'running' && (key || active < MAX_ACTIVE); }
  function hold(ms) { active++; setTimeout(() => active--, ms); }

  function tone(freq, t0, dur, vol, type) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(sfxBus); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(t0, dur, vol, filterType, f0, f1, q) {
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = filterType; f.Q.value = q || 1;
    f.frequency.setValueAtTime(f0, t0); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.02, dur / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(sfxBus); src.start(t0); src.stop(t0 + dur + 0.02);
  }

  const play = {
    click() {
      // the first tap of a session (Start) unlocks audio; the context is still resuming, so play once it runs
      if (ctx && ctx.state === 'suspended' && !cfg.muted) { ctx.resume().then(() => { if (ctx.state === 'running') play.click(); }, () => {}); return; }
      if (!ready()) return; played.push('click'); hold(80); const t = ctx.currentTime; tone(1250, t, 0.05, 0.12, 'triangle'); noise(t, 0.03, 0.05, 'highpass', 3000); },
    slide() { if (!ready()) return; hold(400); const t = ctx.currentTime; noise(t, 0.34, 0.07, 'bandpass', 700, 2400, 1.4); },
    chime() { if (!ready()) return; hold(900); const t = ctx.currentTime; tone(1318.5, t, 0.7, 0.13); tone(1975.5, t + 0.07, 0.8, 0.09); tone(2637, t + 0.07, 0.4, 0.03); },
    bell() { if (!ready()) return; hold(900); const t = ctx.currentTime; tone(1568, t, 0.9, 0.11); tone(2349, t + 0.04, 0.7, 0.06); },
    crack() {
      if (!ready()) return; hold(500); const t = ctx.currentTime;
      noise(t, 0.05, 0.16, 'highpass', 2500, 0, 0.7);
      for (let i = 0; i < 4; i++) noise(t + 0.03 + i * 0.025 + Math.random() * 0.01, 0.03, 0.08, 'bandpass', 3500 + i * 600, 0, 3);
    },
    scatter() { if (!ready()) return; hold(500); const t = ctx.currentTime; noise(t, 0.28, 0.05, 'highpass', 4200, 6000, 0.8); },
    pop() { if (!ready()) return; hold(200); const t = ctx.currentTime; tone(880, t, 0.12, 0.08, 'sine'); tone(1320, t + 0.05, 0.12, 0.05); },
    crystal() { if (!ready()) return; hold(1400); const t = ctx.currentTime; [1046.5, 1318.5, 1568, 2093].forEach((f, i) => tone(f, t + i * 0.09, 0.9, 0.08)); },
    /** a right answer: a quick rising C-major arpeggio on a soft mallet, landing on a held top note with a little sparkle */
    correct() {
      if (!ready(true)) return; played.push('correct'); hold(1200); const t = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((f, i) => mallet(f, t + i * 0.075, 0.42, 0.14));
      mallet(1046.5, t + 0.225, 0.95, 0.16);
      tone(2093, t + 0.26, 0.6, 0.025); noise(t + 0.24, 0.35, 0.025, 'bandpass', 6000, 9000, 2);
    },
    /** a wrong answer: two soft falling notes ("not quite"), warm and low, never a buzzer */
    wrong() {
      if (!ready(true)) return; played.push('wrong'); hold(700); const t = ctx.currentTime;
      glide(392, 370, t, 0.2, 0.13); glide(311.13, 262, t + 0.2, 0.38, 0.13);
    },
    /** something rises into view (the number tray, a new action button): a short airy swish */
    swish() { if (!ready()) return; played.push('swish'); hold(300); const t = ctx.currentTime; noise(t, 0.22, 0.035, 'bandpass', 900, 2600, 1.2); },
    /** the way on opens (Next lights up): one quiet glint */
    glint() { if (!ready()) return; played.push('glint'); hold(500); const t = ctx.currentTime; tone(1568, t, 0.35, 0.045); tone(2349, t + 0.06, 0.4, 0.03); },
    /** a new concept slides in: a soft low whoosh */
    whoosh() { if (!ready()) return; played.push('whoosh'); hold(500); const t = ctx.currentTime; noise(t, 0.42, 0.04, 'lowpass', 500, 1800, 0.7); }
  };
  play.bell = play.correct; // every right-answer moment in the views calls bell()

  /** a soft mallet note (marimba-like): sine body plus a quickly fading 4th harmonic for the strike */
  function mallet(freq, t0, dur, vol) { tone(freq, t0, dur, vol); tone(freq * 4, t0, 0.08, vol * 0.25); }
  /** a sung-like note that slides down a little: a triangle through a soft low-pass */
  function glide(f0, f1, t0, dur, vol) {
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    f.type = 'lowpass'; f.frequency.value = 1400;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.025); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(f); f.connect(g); g.connect(sfxBus); o.start(t0); o.stop(t0 + dur + 0.02);
  }

  /* ---------- background music ----------
     A calm loop made here, not a recording: soft pads on a four-chord cycle (C, A minor, F, G, each with a gentle added
     note), a low sine root on each bar, and a music-box melody that picks notes from the C pentatonic scale, mostly
     chord tones, so every bar is different but never clashes. 70 beats a minute, through a low-pass and a light echo.
     Quiet by design: it sits well under the voice and dips further while the voice speaks (duck). It starts with the
     first tap (browsers allow sound only after one), fades out when the lesson pauses or the tab is hidden, and stays
     off with ?music=off (tests) or when muted. */
  const BEAT = 60 / 70, STEP = BEAT / 2, MUSIC_LEVEL = 0.2;
  const CHORDS = [ // [root (bass), pad notes, chord tones for the melody]
    [130.81, [261.63, 329.63, 392.0, 587.33], [523.25, 659.25, 783.99, 1046.5]],        // C add9
    [110.0, [220.0, 261.63, 329.63, 392.0], [523.25, 659.25, 880.0, 1046.5]],           // A minor 7
    [87.31, [174.61, 220.0, 261.63, 329.63], [523.25, 659.25, 880.0, 698.46]],          // F maj7
    [98.0, [196.0, 246.94, 293.66, 440.0], [587.33, 783.99, 987.77, 1174.66]]           // G add9
  ];
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  let musicOut = null, timer = 0, nextAt = 0, step = 0, rnd = 11, playing = false;
  function buildMusicBus() {
    musicBus = ctx.createGain(); musicBus.gain.value = 0;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = 0.4;
    const echo = ctx.createDelay(1); echo.delayTime.value = STEP * 3;
    const fb = ctx.createGain(); fb.gain.value = 0.28; const wet = ctx.createGain(); wet.gain.value = 0.22;
    musicOut = ctx.createGain(); musicOut.gain.value = 1;
    musicOut.connect(lp); lp.connect(musicBus); lp.connect(echo); echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(musicBus);
    musicBus.connect(master);
  }
  const rand = () => { rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647; };
  function voice(freq, t0, dur, vol, type, attack) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(musicOut); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function scheduleStep(t) {
    const bar = Math.floor(step / 8) % CHORDS.length, inBar = step % 8, [root, pad, tones] = CHORDS[bar];
    if (inBar === 0) {
      pad.forEach(f => { voice(f, t, BEAT * 4.6, 0.022, 'sine', 0.9); voice(f * 1.003, t, BEAT * 4.6, 0.012, 'triangle', 1.1); });
      voice(root, t, BEAT * 3.6, 0.05, 'sine', 0.06);
    }
    if (inBar === 4) voice(root * 1.5, t, BEAT * 1.8, 0.022, 'sine', 0.06);
    // the melody: a note on most beats and some off-beats, resting now and then, mostly on chord tones
    const chance = inBar % 2 === 0 ? 0.62 : 0.22;
    if (rand() < chance) {
      const pool = rand() < 0.7 ? tones : PENTA, f = pool[Math.floor(rand() * pool.length)];
      voice(f, t, 1.4, 0.05, 'sine', 0.01); voice(f * 2, t, 0.35, 0.008, 'sine', 0.005); // music-box tine and its shimmer
    }
    step++;
  }
  function pump() {
    if (!ctx || ctx.state !== 'running') return;
    if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.05;
    while (nextAt < ctx.currentTime + 0.5) { scheduleStep(nextAt); nextAt += STEP; }
  }
  function level() { return cfg.muted || !cfg.music || !playing ? 0 : (ducked ? MUSIC_LEVEL * 0.55 : MUSIC_LEVEL); }
  const music = {
    start() {
      if (!ctx || !musicBus || !cfg.music) return;
      playing = true;
      if (!timer) { step = 0; nextAt = 0; timer = setInterval(pump, 150); pump(); }
      musicBus.gain.setTargetAtTime(level(), ctx.currentTime, 1.2); // fades in over a few seconds
    },
    /** fade out and stop scheduling (pause, hidden tab); start() brings it back */
    stop() {
      playing = false;
      if (!ctx || !musicBus) return;
      musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
      clearInterval(timer); timer = 0;
    },
    get playing() { return playing; }
  };

  /** lower effects and music under speech; restore after */
  function duck(on) {
    if (!ctx || ducked === on) return; ducked = on;
    sfxBus.gain.setTargetAtTime(on ? 0.3 : 0.55, ctx.currentTime, 0.08);
    if (musicBus && playing) musicBus.gain.setTargetAtTime(level(), ctx.currentTime, 0.35);
  }

  ICM.sfx = { prepare, unlock, duck, music, ...play, played, get context() { return ctx; } };
})(window.ICM = window.ICM || {});
