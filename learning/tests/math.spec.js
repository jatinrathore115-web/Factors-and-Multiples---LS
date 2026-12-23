/* Deterministic maths + learner-store tests. Run: node --test tests/math.spec.js */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const M = require('../core/math.js');

/** load core/state.js in a sandbox with an in-memory localStorage */
function makeStore() {
  const mem = new Map();
  const window = {
    localStorage: { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)) },
    ICM: { math: M }
  };
  const ctx = vm.createContext({ window, JSON, Date, Object, Array, Set });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../core/state.js'), 'utf8'), ctx);
  return window.ICM.store;
}

const permutations = a => a.length <= 1 ? [a] : a.flatMap((x, i) => permutations([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));

test('6 and 15: two unique pairs each, reversal never duplicates', () => {
  assert.deepEqual(M.pairs(6), [[1, 6], [2, 3]]);
  assert.deepEqual(M.pairs(15), [[1, 15], [3, 5]]);
  for (const t of [6, 15]) for (const [a, b] of M.pairs(t)) {
    assert.ok(M.checkPair(a, b, t).ok); assert.ok(M.checkPair(b, a, t).ok);
    assert.equal(M.checkPair(a, b, t).key, M.checkPair(b, a, t).key);
  }
  const st = makeStore();
  assert.equal(st.addPair(6, 2, 3, '002'), 'new');
  assert.equal(st.addPair(6, 3, 2, '007'), 'duplicate');
  assert.equal(st.addPair(6, 2, 3, '002'), 'same-state');
  assert.equal(st.pairsFor(6).length, 1);
  assert.equal(st.addPair(6, 6, 1, '007'), 'new');
  assert.equal(st.pairsFor(6).length, 2);
});

test('wrong examples compute the real product', () => {
  assert.deepEqual(M.checkPair(2, 2, 6), { ok: false, product: 4, key: '2x2' });
  assert.equal(M.checkPair(3, 4, 15).product, 12);
  assert.equal(M.checkPair(3, 6, 24).product, 18);
  assert.equal(M.checkPair(3, 6, 24).ok, false);
});

test('24: four pairs, eight factors; all 24 discovery orders in both orientations', () => {
  assert.deepEqual(M.pairs(24), [[1, 24], [2, 12], [3, 8], [4, 6]]);
  assert.deepEqual(M.factors(24), [1, 2, 3, 4, 6, 8, 12, 24]);
  const orders = permutations(M.pairs(24));
  assert.equal(orders.length, 24);
  const states = ['021', '023', '025', '027'];
  for (const order of orders) for (const flip of [false, true]) {
    const st = makeStore();
    order.forEach(([a, b], i) => {
      const [x, y] = flip ? [b, a] : [a, b];
      assert.equal(st.addPair(24, x, y, states[i]), 'new');
      assert.equal(st.pairsFor(24).length, i + 1);
      // learner orientation preserved
      assert.deepEqual([st.pairsFor(24)[i].a, st.pairsFor(24)[i].b], [x, y]);
      // a reversal of any found pair is a duplicate
      assert.equal(st.addPair(24, y, x, 'later'), 'duplicate');
    });
  }
});

test('division: 24 ÷ 5 = 4 r 4, 36 ÷ 5 = 7 r 1, quotient 10 is wrong for 24 ÷ 2', () => {
  assert.deepEqual(M.divmod(24, 5), { q: 4, r: 4 });
  assert.deepEqual(M.divmod(36, 5), { q: 7, r: 1 });
  assert.equal(M.divmod(24, 2).q, 12);
  assert.notEqual(2 * 10, 24);
  assert.ok(!M.isFactor(5, 24)); assert.ok(!M.isFactor(5, 36));
  assert.throws(() => M.divmod(24, 0), RangeError);
});

test('36: five pairs, nine factors; 6 × 6 contributes one 6', () => {
  assert.deepEqual(M.pairs(36), [[1, 36], [2, 18], [3, 12], [4, 9], [6, 6]]);
  assert.deepEqual(M.factors(36), [1, 2, 3, 4, 6, 9, 12, 18, 36]);
  assert.equal(M.factors(36).filter(x => x === 6).length, 1);
});

test('common factors; correct subsets are incomplete', () => {
  assert.deepEqual(M.shared(M.factors(24), M.factors(36)), [1, 2, 3, 4, 6, 12]);
  assert.deepEqual(M.shared(M.factors(12), M.factors(15)), [1, 3]);
  const want = new Set([1, 3]);
  assert.ok(!M.sameSet(new Set([1]), want));
  assert.ok(!M.sameSet(new Set([1, 3, 5]), want), 'extraneous 5 rejected');
  assert.ok(M.sameSet(new Set([3, 1]), want));
  const want2 = new Set([1, 2, 3, 4, 6, 12]);
  assert.ok(!M.sameSet(new Set([1, 2, 3, 4, 6, 8, 12]), want2), 'extraneous 8 rejected');
});

test('positive multiples and common multiples', () => {
  assert.deepEqual(M.multiples(6, 8), [6, 12, 18, 24, 30, 36, 42, 48]);
  assert.deepEqual(M.multiples(8, 8), [8, 16, 24, 32, 40, 48, 56, 64]);
  assert.deepEqual(M.shared(M.multiples(6, 8), M.multiples(8, 8)), [24, 48]);
  assert.deepEqual(M.shared(M.multiples(6, 16), M.multiples(8, 12)), [24, 48, 72, 96]);
  assert.deepEqual(M.shared(M.multiples(3, 8), M.multiples(4, 8)), [12, 24]);
  const next = M.shared(M.multiples(3, 20), M.multiples(4, 20)).find(x => x > 24);
  assert.equal(next, 36);
  // zero is a multiple, but not a positive multiple
  assert.ok(M.isMultiple(0, 6)); assert.ok(!M.isPositiveMultiple(0, 6));
  assert.ok(!M.multiples(6, 8).includes(0));
  // extraneous 30 is not a common multiple of 6 and 8; 9 is not a common multiple of 3 and 4
  assert.ok(!M.isMultiple(30, 8)); assert.ok(!M.isMultiple(9, 4));
});

test('roles: 5 × 3 = 15 and 3 × 4 = 12', () => {
  assert.ok(M.isFactor(5, 15) && M.isFactor(3, 15));
  assert.ok(M.isMultiple(15, 5) && M.isMultiple(15, 3));
  assert.ok(M.isFactor(3, 12) && M.isFactor(4, 12));
  assert.ok(M.isMultiple(12, 3) && M.isMultiple(12, 4));
});

test('fractions: equivalence, magnitude, zero denominator, exact form vs equivalence', () => {
  const f = M.frac;
  assert.ok(M.equivalent(f(2, 4), f(1, 2)));
  assert.ok(M.equivalent(f(3, 6), f(1, 2)));
  assert.equal(M.fcmp(f(5, 4), f(1, 1)), 1);
  assert.notEqual(M.fcmp(f(1, 3), f(1, 6)), -1, '1/3 < 1/6 is rejected');
  assert.equal(M.fcmp(f(1, 3), f(1, 6)), 1);
  assert.throws(() => f(1, 0), RangeError);
  assert.throws(() => f(1, -2), RangeError);
  assert.throws(() => f(1.5, 2), RangeError);
  // exact representation: three sixths is not one half when sixths are required
  assert.ok(!M.sameForm(f(1, 2), f(3, 6)));
  assert.ok(M.sameForm(f(3, 6), f(3, 6)));
  assert.ok(M.equivalent(f(1, 2), f(3, 6)));
  // zero selected cells is a mathematical zero
  assert.equal(M.fcmp(f(0, 4), f(0, 1)), 0);
  // exact tick placement
  assert.equal(M.tickIndex(f(3, 4), 4), 3);
  assert.equal(M.tickIndex(f(5, 4), 4), 5);
  assert.equal(M.tickIndex(f(1, 3), 4), null);
});

test('validation rejects non-positive and unsafe integers', () => {
  for (const bad of [0, -1, 1.5, NaN, 2 ** 60]) assert.throws(() => M.pairs(bad), RangeError);
  assert.throws(() => M.checkPair(0, 6, 6), RangeError);
});

test('narration: displayed tokens map 1:1 to spoken tokens', () => {
  const lines = ['2 × 3 = 6.', '24 ÷ 5 = 4 r 4', 'Make 3/4 of the bar.', '6, 12, 18, 24 …'];
  for (const l of lines) assert.equal(M.tokenize(l).length, M.tokenize(l).map(M.speakToken).length);
  assert.equal(M.speakLine('2 × 3 = 6.'), 'two times three equals six.');
  assert.equal(M.speakToken('≠'), 'does not equal');
  assert.equal(M.speakToken('3/4'), 'three quarters');
  assert.equal(M.speakToken('1/2'), 'one half');
  assert.equal(M.words(36), 'thirty-six');
});

test('store: credit and milestones award once; selections survive', () => {
  const st = makeStore();
  assert.equal(st.complete('c1'), true); assert.equal(st.complete('c1'), false);
  assert.equal(st.earn('m1'), true); assert.equal(st.earn('m1'), false);
  st.setSelected('002', [2, null]);
  assert.deepEqual(st.getSelected('002'), [2, null]);
  st.recordAttempt('002', [2, 2], false);
  assert.equal(st.s.attempts['002'].length, 1);
  st.reset(true);
  assert.equal(st.s.earned.m1, undefined);
});
