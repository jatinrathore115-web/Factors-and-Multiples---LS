/* Ice Cave Maths • fixtures: seed a consistent learner state for any state ID (dev jump menu + automated tests).
   Sample answers follow the PDF's illustrated path; feedback pages get the PDF's sample wrong answers. */
(function (ICM) {
  'use strict';
  const store = ICM.store;
  const SAMPLE_PAIRS = [
    { from: '002', t: 6, a: 2, b: 3 }, { from: '007', t: 6, a: 1, b: 6 },
    { from: '011', t: 15, a: 3, b: 5 }, { from: '013', t: 15, a: 1, b: 15 },
    { from: '021', t: 24, a: 2, b: 12 }, { from: '023', t: 24, a: 3, b: 8 }, { from: '025', t: 24, a: 4, b: 6 }, { from: '027', t: 24, a: 1, b: 24 }];
  // wrong-answer fixtures (origin question → recorded attempt)
  const WRONG = {
    '008': { origin: '007', att: { a: 2, b: 2, product: 4, target: 6 } },
    '014': { origin: '013', att: { a: 3, b: 4, product: 12, target: 15 } },
    '029': { origin: '023', att: { a: 3, b: 6, product: 18, target: 24 } },
    '041': { origin: '040', att: { d: 2, choice: 10, n: 24 } },
    '080': { origin: '079', att: { extra: [8], picked: [1, 2, 8] } },
    '085': { origin: '084', att: { extra: [5], picked: [1, 5] } },
    '093': { origin: '092', att: { base: 6, k: 3, choice: 16 } },
    '112': { origin: '111', att: { base: 8, k: 3, choice: 20 } },
    '119': { origin: '118', att: { extra: [30], picked: [24, 30] } },
    '124': { origin: '123', att: { extra: [9], picked: [9, 12] } }
  };
  const srcOf = id => (ICM.pages[id] ? ICM.pages[id].src : 0);

  function seed(id) {
    const fresh = store.fresh();
    const n = srcOf(id);
    const page = ICM.pages[id];
    if (page && page.path === 'fractions') {
      // fractions path is independent: keep main progress, reset only its own route
      const s = Object.assign({}, store.s); s.fracRoute = { history: [], current: id }; store.replace(s); return;
    }
    for (const p of SAMPLE_PAIRS) {
      if (n <= srcOf(p.from)) continue;
      if (WRONG[id] && WRONG[id].origin === p.from) continue; // the failed question has not found its pair
      if (id === '030' && p.t === 24 && !['021', '023'].includes(p.from)) continue;
      if (id === '029' && p.t === 24 && p.from !== '021') continue;
      (fresh.discovered[p.t] = fresh.discovered[p.t] || []).push({ a: p.a, b: p.b, key: ICM.math.key(p.a, p.b), at: p.from });
      fresh.selected[p.from] = [p.a, p.b];
    }
    if (id === '028' || n > 28) { /* all four pairs of 24 found on the illustrated path */ }
    if (WRONG[id]) { fresh.lastAttempt[WRONG[id].origin] = WRONG[id].att; fresh.originQuestionId = WRONG[id].origin; }
    for (const m of (ICM.milestones || [])) {
      const at = Object.values(ICM.pages).filter(p => p.milestone === m.id).map(p => p.src);
      if (at.length && n > Math.min(...at)) fresh.earned[m.id] = true;
    }
    // a plausible visited history along the clean path (feedback states are never in it)
    const clean = ICM.order.main.filter(x => srcOf(x) < n && !WRONG[x] && ICM.pages[x].kind !== 'feedback' && !['030'].includes(x));
    fresh.route = { history: clean.slice(-30), current: id };
    if (ICM.fixtures.extra[id]) ICM.fixtures.extra[id](fresh);
    store.replace(fresh);
  }

  /** named fixtures for branches without their own page */
  const list = [
    { id: 'done-zero', label: '021 Done with zero pairs', page: '021', seed() { seed('021'); } },
    { id: 'done-one', label: '030 with one pair', page: '030', seed() { seed('023'); } },
    { id: 'dup-007', label: '007 duplicate pending (3 × 2)', page: '007', seed() { seed('007'); store.setSelected('007', [3, 2]); } },
    { id: 'retry-002', label: '008 from 002 (5 × 1)', page: '008', seed() { seed('002'); store.s.lastAttempt['002'] = { a: 5, b: 1, product: 5, target: 6 }; store.s.originQuestionId = '002'; store.save(); } }
  ];

  ICM.fixtures = { seed, list, extra: {}, SAMPLE_PAIRS, WRONG };
})(window.ICM = window.ICM || {});
