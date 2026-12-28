/* Ice Cave Maths • runtime configuration. URL flags are for QA only and never shown in the learner UI:
   ?dev=1        development jump menu (every page + feedback fixture)
   ?speed=8      faster preview clock and motion for automated tests
   ?voice=off    disable the synthetic voice preview
   ?music=off    no background music
   ?motion=reduce force reduced motion
   ?frames=off   no per-group fit (used by tools/frames.mjs to measure content) */
(function (ICM) {
  'use strict';
  const q = new URLSearchParams(location.search);
  const prefersReduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PREF_KEY = 'icecave.prefs';
  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem(PREF_KEY) || '{}') || {}; } catch (e) { prefs = {}; }

  const cfg = {
    dev: q.get('dev') === '1',
    speed: Math.max(1, Math.min(40, Number(q.get('speed')) || 1)),
    // there are no sound or settings controls on screen any more, so preferences saved by an earlier version are ignored:
    // nobody can end up muted (or with captions or motion changed) without a way to undo it. The OS reduced-motion setting still applies.
    muted: false,
    voicePreview: q.get('voice') !== 'off',
    music: q.get('music') !== 'off', // quiet background music (core/sfx.js); ?music=off for QA
    fullCaptions: false,
    reducedMotion: q.get('motion') === 'reduce' || prefersReduced,
    forcePreview: false,
    frames: q.get('frames') !== 'off',
    savePrefs() {
      try { localStorage.setItem(PREF_KEY, JSON.stringify({ muted: cfg.muted, voicePreview: cfg.voicePreview, fullCaptions: cfg.fullCaptions, reducedMotion: cfg.reducedMotion })); } catch (e) { /* storage unavailable */ }
    },
    /** scale a motion duration (ms) for test speed; reduced motion shortens travel */
    ms(d) { return Math.max(1, Math.round(d / cfg.speed)); }
  };
  ICM.config = cfg;
})(window.ICM = window.ICM || {});
