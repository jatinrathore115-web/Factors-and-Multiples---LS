/* Ice Cave Maths • learner state, kept separate from the DOM. Every view rebuilds from this. */
(function (ICM) {
  'use strict';
  const SCHEMA = 3;
  const KEY = 'icecave.factors-multiples.progress';
  const M = ICM.math;

  function fresh() {
    return {
      schema: SCHEMA,
      route: { history: [], current: null },          // main path visited history
      fracRoute: { history: [], current: null },      // fractions path (independent)
      attempts: {},                // stateId -> [{v, ok, t}]
      discovered: {},              // target -> [{a, b, key, at}] learner orientation preserved
      selected: {},                // stateId -> pending answer (array | set array | object)
      completedChecks: {},         // checkId -> true (credit once)
      lastAttempt: {},             // originId -> {values..., product...}
      originQuestionId: null,
      currentCue: null,
      earned: {},                  // milestoneId -> true
      guided24: false,             // learner chose "find one together" with zero pairs
      fractionsDone: false,
      mainDone: false
    };
  }

  let s = fresh();
  let storageOk = true;

  function load() {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (!data || data.schema !== SCHEMA) return false;
      s = Object.assign(fresh(), data);
      return true;
    } catch (e) { storageOk = false; return false; }
  }
  function save() {
    if (!storageOk) return;
    try { window.localStorage.setItem(KEY, JSON.stringify(s)); }
    catch (e) { storageOk = false; }
  }
  function reset(keepFractions) {
    const fr = s.fractionsDone, fh = s.fracRoute;
    s = fresh();
    if (keepFractions) { s.fractionsDone = fr; s.fracRoute = fh; }
    save();
  }

  /* ---- pairs ---- */
  const pairsFor = t => (s.discovered[t] = s.discovered[t] || []);
  function hasPair(t, a, b) { const k = M.key(a, b); return pairsFor(t).some(p => p.key === k); }
  function pairDiscoveredAt(t, at) { return pairsFor(t).find(p => p.at === at) || null; }
  /** record once; returns 'new' | 'same-state' | 'duplicate' */
  function addPair(t, a, b, at) {
    const k = M.key(a, b);
    const here = pairDiscoveredAt(t, at);
    if (here && here.key === k) return 'same-state';
    const existing = pairsFor(t).find(p => p.key === k);
    if (existing) return 'duplicate';
    if (here) { // learner went Back and found a different pair here: replace
      s.discovered[t] = pairsFor(t).filter(p => p.at !== at);
    }
    pairsFor(t).push({ a, b, key: k, at });
    save();
    return 'new';
  }
  /** pairs discovered before a given state (for idempotent rebuilds) */
  function pairsBefore(t, at) { return pairsFor(t).filter(p => p.at !== at); }

  function recordAttempt(id, v, ok) {
    (s.attempts[id] = s.attempts[id] || []).push({ v, ok, t: Date.now() });
    save();
  }
  /** wrong tries at a check (the two-tries rule: after the second, the answer is shown) */
  function wrongCount(id) { return (s.attempts[id] || []).filter(a => !a.ok).length; }
  function setSelected(id, v) { s.selected[id] = v; save(); }
  function getSelected(id, dflt) { return id in s.selected ? s.selected[id] : dflt; }
  function clearSelected(id) { delete s.selected[id]; save(); }

  function complete(checkId) { if (s.completedChecks[checkId]) return false; s.completedChecks[checkId] = true; save(); return true; }
  function earn(mId) { if (s.earned[mId]) return false; s.earned[mId] = true; save(); return true; }

  ICM.store = {
    SCHEMA, get s() { return s; }, load, save, reset, fresh,
    get storageOk() { return storageOk; },
    pairsFor, hasPair, addPair, pairsBefore, pairDiscoveredAt,
    recordAttempt, wrongCount, setSelected, getSelected, clearSelected, complete, earn,
    replace(next) { s = Object.assign(fresh(), next); save(); }
  };
})(window.ICM = window.ICM || {});
