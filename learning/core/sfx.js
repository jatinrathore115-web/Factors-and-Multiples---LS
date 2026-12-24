/* Ice Cave Maths • original synthesised effects (Web Audio). No external files.
   soft click (select), airy slide (transfer), short chime (confirm), restrained crack (error). */
(function (ICM) {
  'use strict';
  const cfg = ICM.config;
  let ctx = null, master = null, sfxBus = null, noiseBuf = null;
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
      }
    } catch (e) { ctx = null; }
  }
  function unlock() {
    prepare();
    try { if (ctx && ctx.state === 'suspended') ctx.resume(); } catch (e) { /* stays silent */ }
  }

  function ready() { return ctx && !cfg.muted && ctx.state === 'running' && active < MAX_ACTIVE; }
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
    crystal() { if (!ready()) return; hold(1400); const t = ctx.currentTime; [1046.5, 1318.5, 1568, 2093].forEach((f, i) => tone(f, t + i * 0.09, 0.9, 0.08)); }
  };

  /** lower effects under speech; restore after */
  function duck(on) {
    if (!ctx || ducked === on) return; ducked = on;
    sfxBus.gain.setTargetAtTime(on ? 0.3 : 0.55, ctx.currentTime, 0.08);
  }

  ICM.sfx = { prepare, unlock, duck, ...play, played, get context() { return ctx; } };
})(window.ICM = window.ICM || {});
