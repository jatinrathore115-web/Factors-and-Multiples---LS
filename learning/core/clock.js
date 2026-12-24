/* Ice Cave Maths • narration is the master clock.
   Modes: 'audio' (recorded file + measured word times), 'tts' (speech-synthesis PREVIEW, boundary-corrected),
   'silent' (labelled preview clock, estimated word onsets). One narrator, never overlapping. */
(function (ICM) {
  'use strict';
  const M = ICM.math;
  const cfg = ICM.config;

  /** estimated onset (s) for every displayed token, plus total duration */
  function estimate(tokens) {
    const onsets = []; let t = 0.12;
    for (const tok of tokens) {
      onsets.push(t);
      const spoken = M.speakToken(tok);
      const letters = spoken.replace(/[^a-z0-9]/gi, '').length;
      let d = Math.max(0.2, 0.1 + 0.064 * letters);
      if (/[.!?]$/.test(tok)) d += 0.34; else if (/[,:;]$/.test(tok)) d += 0.18;
      t += d;
    }
    return { onsets, total: t + 0.08 };
  }

  let current = null;   // the active narration controller
  const log = [];       // cue timing log for sync QA: {state, cue, target, actual, mode}

  function voiceAvailable() { return 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function'; }

  function pickVoice() {
    if (!voiceAvailable()) return null;
    const vs = speechSynthesis.getVoices() || [];
    return vs.find(v => /en[-_]GB/i.test(v.lang) && /female|libby|sonia|hazel|serena/i.test(v.name)) ||
      vs.find(v => /en[-_](GB|AU|IE|IN)/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
  }

  /**
   * play({ id, line, say, cues:[{key, at:number|'end', run(live)}], signal, manifestEntry })
   * returns controller { done:Promise, pause(), resume(), stop(), get paused, mode }
   */
  function play(opts) {
    stopCurrent();
    const tokens = M.tokenize(opts.line);
    const est = estimate(tokens);
    const speed = cfg.speed || 1;
    const fired = new Set();
    const entry = opts.manifestEntry || null;
    let onsets = est.onsets.map(x => x / speed), total = est.total / speed;
    let mode = 'silent';
    let audio = null, utter = null;
    let started = performance.now(), pausedAt = 0, pausedTotal = 0, paused = false, ended = false;
    let warpBase = null; // tts boundary correction {time, at}
    let resolveDone; const done = new Promise(r => (resolveDone = r));
    let raf = 0;
    let frames = 0; // estimated clocks start once the new scene has been painted (2nd frame), so a slow first paint is not charged to narration
    // speech preview: the clock waits for the voice to actually start (engines take 100–600 ms), so no word shows before it is heard
    let voiceStarted = false, waitFrom = performance.now(), shown = 0;
    const VOICE_START_WAIT = 1500; // ms; a voice that never reports its start falls back to the estimated clock

    const wantSound = !cfg.muted;
    if (entry && entry.audio && entry.words && entry.words.length === tokens.length && !cfg.forcePreview) {
      // Recorded VO with measured word timestamps (none supplied yet: see docs/asset-gaps.md)
      mode = 'audio';
      onsets = entry.words.map(w => w.t);
      total = entry.duration || (onsets[onsets.length - 1] + 0.6);
      audio = new Audio(entry.audio);
      audio.muted = !wantSound; // muting keeps the timebase
      audio.addEventListener('error', () => { if (mode === 'audio') fallbackToPreview(); }, { once: true });
      audio.addEventListener('ended', () => finish(), { once: true });
      audio.play().catch(() => fallbackToPreview());
    } else if (wantSound && cfg.voicePreview && voiceAvailable() && speed === 1) {
      mode = 'tts';
      startTTS();
    }

    function fallbackToPreview() {
      mode = 'silent'; audio = null;
      onsets = est.onsets.map(x => x / speed); total = est.total / speed;
      started = performance.now(); pausedTotal = 0;
    }

    function startTTS() {
      try {
        const spoken = opts.say || M.speakLine(opts.line);
        // char offsets of every token in the spoken string (tokens are spoken 1:1)
        const spokenTokens = opts.say ? null : tokens.map(M.speakToken);
        const offs = []; if (spokenTokens) { let c = 0; for (const st of spokenTokens) { offs.push(c); c += st.length + 1; } }
        speechSynthesis.cancel();
        utter = new SpeechSynthesisUtterance(spoken);
        const v = pickVoice(); if (v) utter.voice = v;
        utter.rate = 0.92; utter.pitch = 1.08; utter.lang = (v && v.lang) || 'en-GB';
        utter.onboundary = e => {
          if (!spokenTokens || e.name === 'sentence') return;
          let i = 0; while (i + 1 < offs.length && offs[i + 1] <= e.charIndex) i++;
          warpBase = { time: onsets[i], at: performance.now() };
          startVoiceClock();
          // show the word now, as it is spoken, rather than on the next animation frame
          if (!paused && !ended && i + 1 > shown) { shown = i + 1; opts.onWords && opts.onWords(shown); }
        };
        utter.onstart = () => startVoiceClock();
        utter.onend = () => finish();
        utter.onerror = () => { if (!ended) { mode = 'silent'; } };
        speechSynthesis.speak(utter);
      } catch (e) { mode = 'silent'; }
    }

    function startVoiceClock() { if (voiceStarted) return; voiceStarted = true; frames = 2; started = performance.now(); pausedTotal = 0; }

    function now() {
      if (mode === 'audio' && audio) return audio.currentTime;
      const wall = ((paused ? pausedAt : performance.now()) - started - pausedTotal) / 1000;
      if (mode === 'tts' && warpBase) {
        // boundary-corrected: never let captions run ahead of the voice by more than one word
        const i = onsets.findIndex(o => o > warpBase.time);
        const cap = i < 0 ? total : onsets[i] - 0.01;
        const el = ((paused ? pausedAt : performance.now()) - warpBase.at) / 1000;
        return Math.min(warpBase.time + el, cap);
      }
      if (mode === 'tts') return Math.min(wall, total - 0.02); // until end event
      return wall;
    }

    function anchorTime(at) {
      if (at === 'end') return total;
      if (typeof at === 'number') return at < 0 ? 0 : onsets[Math.min(at, onsets.length - 1)] || 0;
      return 0;
    }

    const cues = (opts.cues || []).map(c => ({ ...c, t: anchorTime(c.at) })).sort((a, b) => a.t - b.t);

    function tick() {
      if (opts.signal && opts.signal.aborted) return stop();
      if (!paused) {
        if (mode === 'tts' && !voiceStarted) {
          if (performance.now() - waitFrom < VOICE_START_WAIT) { opts.onWords && opts.onWords(0); raf = requestAnimationFrame(tick); return; }
          startVoiceClock();
        }
        if (frames < 2 && mode !== 'audio') { frames++; started = performance.now(); pausedTotal = 0; if (frames < 2) { raf = requestAnimationFrame(tick); return; } }
        const t = now();
        let revealed = 0; while (revealed < onsets.length && onsets[revealed] <= t) revealed++;
        shown = Math.max(shown, revealed); // a spoken word never disappears when a voice boundary pulls the clock back
        opts.onWords && opts.onWords(shown);
        for (const c of cues) {
          if (c.t <= t && !fired.has(c.key)) {
            fired.add(c.key);
            log.push({ state: opts.id, cue: c.key, target: +(c.t * 1000).toFixed(1), actual: +(t * 1000).toFixed(1), mode });
            try { c.run(true); } catch (e) { console.error(e); }
          }
        }
        // Watchdog: never trap a learner waiting for an ended event that will not come
        if (mode === 'tts' && t >= total - 0.03) {
          const wall = (performance.now() - started - pausedTotal) / 1000;
          if (wall > total * 1.7 + 1.5) finish();
        }
        if (mode !== 'tts' && mode !== 'audio' && t >= total) finish();
        if (mode === 'audio' && audio && audio.ended) finish();
      }
      if (!ended) raf = requestAnimationFrame(tick);
    }

    function finish() {
      if (ended) return;
      ended = true;
      opts.onWords && opts.onWords(onsets.length);
      for (const c of cues) if (!fired.has(c.key)) {
        fired.add(c.key);
        log.push({ state: opts.id, cue: c.key, target: +(c.t * 1000).toFixed(1), actual: +(now() * 1000).toFixed(1), mode });
        try { c.run(true); } catch (e) { console.error(e); }
      }
      cancelAnimationFrame(raf);
      if (current === ctl) current = null;
      resolveDone('ended');
    }

    function stop() {
      if (ended) return;
      ended = true; cancelAnimationFrame(raf);
      if (audio) { audio.pause(); audio.src = ''; }
      if (utter && voiceAvailable()) speechSynthesis.cancel();
      if (current === ctl) current = null;
      resolveDone('stopped');
    }

    const ctl = {
      get mode() { return mode; }, get voiceStarted() { return voiceStarted; }, done, stop,
      get paused() { return paused; }, get ended() { return ended; },
      pause() {
        if (paused || ended) return; paused = true; pausedAt = performance.now();
        if (audio) audio.pause();
        if (utter && voiceAvailable()) speechSynthesis.pause();
      },
      resume() {
        if (!paused || ended) return;
        const gap = performance.now() - pausedAt; pausedTotal += gap; waitFrom += gap; if (warpBase) warpBase.at += gap;
        paused = false;
        if (audio) audio.play().catch(() => fallbackToPreview());
        if (utter && voiceAvailable()) speechSynthesis.resume();
      }
    };
    current = ctl;
    opts.onWords && opts.onWords(0);
    raf = requestAnimationFrame(tick);
    return ctl;
  }

  function stopCurrent() { if (current) current.stop(); current = null; }

  ICM.clock = { play, stopCurrent, estimate, log, voiceAvailable, get current() { return current; } };
  if (voiceAvailable()) { try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => {}; } catch (e) { /* ignore */ } }
})(window.ICM = window.ICM || {});
