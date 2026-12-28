/* Ice Cave Maths • Factors and Multiples: the 135-page source ledger as states.
   Each state: stable id (= PDF page), src page, concept, view, displayed line (speech derived 1:1), cues, routes. */
(function (ICM) {
  'use strict';
  ICM.pages = ICM.pages || {};
  ICM.order = ICM.order || { main: [], fractions: [] };
  const add = (p) => { p.path = p.path || 'main'; ICM.pages[p.id] = p; if (!ICM.order[p.path].includes(p.id)) ICM.order[p.path].push(p.id); return p; };
  ICM.addPage = add;

  ICM.milestones = [
    { id: 'm1', label: 'Making 6 and 15' }, { id: 'm2', label: 'From pairs to factors' }, { id: 'm3', label: 'Pairs of 24' },
    { id: 'm4', label: 'Check by division' }, { id: 'm5', label: 'A square number' }, { id: 'm6', label: 'Common factors' },
    { id: 'm7', label: 'Multiples of 6' }, { id: 'm8', label: 'Multiples of 8' }, { id: 'm9', label: 'Common multiples' },
    { id: 'm10', label: 'Two roles' }];

  const P = ICM.views.pair, S = ICM.views.screens;

  /* ---------- 001 title ---------- */
  add(S.title({ id: '001', src: 1, path: 'main', concept: 'Title', first: '002',
    line: '', heading: 'Factors and Multiples', /* no caption bubble and no subtitle on the title (product owner): the heading names the lesson */ cubes: [6, 12, 18],
    art: 'title' /* the supplied thumbnail (ICM.assets.title) is the start screen; the round play button sits on it */ }));
  // no "Fractions practice" link on the title (product owner); fractions practice opens from the end screen (END)

  /* ---------- Making 6 and 15 (002–016) ---------- */
  const G1 = 'make', C1 = 'Making 6 and 15';
  add(P.question({ id: '002', src: 2, group: G1, concept: C1, target: 6, line: 'Find two numbers that multiply to give 6.', fail: '008', success: '003', firstEncounter: true }));
  add(P.success({ id: '003', src: 3, group: G1, concept: C1, target: 6, from: '002', line: "That's right!", next: '004' }));
  add(P.swapPage({ id: '004', src: 4, group: G1, concept: C1, target: 6, from: '002', line: "Let's swap the two numbers.", next: '005' }));
  add(P.productSame({ id: '005', src: 5, group: G1, concept: C1, target: 6, from: '002', line: 'The product stays the same.', next: '006' }));
  add(P.bothOrders({ id: '006', src: 6, group: G1, concept: C1, target: 6, from: '002', line: 'Both orders give the same pair.', next: '007' }));
  add(P.question({ id: '007', src: 7, group: G1, concept: C1, target: 6, line: 'Find another pair of numbers that multiply to give 6.', fail: '008', success: '009' }));
  add(P.retry({ id: '008', src: 8, group: G1, concept: C1, target: 6, origins: ['002', '007'], prefix: 'Not quite!', note: 'Try a different pair.', sample: { a: 2, b: 2, product: 4 } }));
  add(P.success({ id: '009', src: 9, group: G1, concept: C1, target: 6, from: '007', line: "That's right!", next: '010', toShelf: true }));
  add(P.summary({ id: '010', src: 10, group: G1, concept: C1, target: 6, line: "We've found both ways to make 6.", cueWord: 'both', count: true, next: '011' }));
  add(P.question({ id: '011', src: 11, group: G1, concept: C1, target: 15, line: 'Now find two numbers that multiply to give 15.', fail: '014', success: '012' }));
  add(P.success({ id: '012', src: 12, group: G1, concept: C1, target: 15, from: '011', line: "That's right!", next: '013', toShelf: true }));
  add(P.question({ id: '013', src: 13, group: G1, concept: C1, target: 15, line: 'Find another way to make 15.', fail: '014', success: '015' }));
  add(P.retry({ id: '014', src: 14, group: G1, concept: C1, target: 15, origins: ['011', '013'], prefix: 'Not quite!', sample: { a: 3, b: 4, product: 12 } }));
  add(P.success({ id: '015', src: 15, group: G1, concept: C1, target: 15, from: '013', line: "That's right!", next: '016', toShelf: true }));
  add(P.summary({ id: '016', src: 16, group: G1, concept: C1, target: 15, line: "We've found both ways to make 15.", cueWord: 'both', count: true, next: '017', milestone: 'm1' }));

  /* ---------- Find pairs of 24 (021–031) ---------- */
  const G3 = 'p24', C3 = 'Find pairs of 24';
  const succ24 = n => ({ 1: '022', 2: '024', 3: '026', 4: '028' })[n] || '031';
  add(P.question({ id: '021', src: 21, group: G3, concept: C3, target: 24, explore: true, line: 'Find as many factor pairs of 24 as you can.', fail: '029', success: succ24 }));
  add(P.success({ id: '022', src: 22, group: G3, concept: C3, target: 24, from: '021', line: "That's right!", next: '023', toShelf: true }));
  add(P.question({ id: '023', src: 23, group: G3, concept: C3, target: 24, explore: true, line: 'Find another factor pair.', fail: '029', success: succ24 }));
  add(P.success({ id: '024', src: 24, group: G3, concept: C3, target: 24, from: '023', line: "That's another factor pair!", next: '025', toShelf: true }));
  add(P.question({ id: '025', src: 25, group: G3, concept: C3, target: 24, explore: true, line: 'Find one more factor pair.', fail: '029', success: succ24 }));
  add(P.success({ id: '026', src: 26, group: G3, concept: C3, target: 24, from: '025', line: "That's another factor pair!", next: '027', toShelf: true }));
  add(P.question({ id: '027', src: 27, group: G3, concept: C3, target: 24, explore: true, line: 'Try finding the last pair.', fail: '029', success: succ24 }));
  add(P.success({ id: '028', src: 28, group: G3, concept: C3, target: 24, from: '027', line: "That's right!", next: '031', toShelf: true }));
  add(P.retry({ id: '029', src: 29, group: G3, concept: C3, target: 24, origins: ['021', '023', '025', '027'], prefix: 'Try again.', sample: { a: 3, b: 6, product: 18 } }));
  add(Object.assign(P.summary({ id: '030', src: 30, group: G3, concept: C3, target: 24, cueWord: 'pairs', next: '032', milestone: 'm3' }), {
    line: () => ICM.store.pairsFor(24).length === 1 ? "You found a pair. Let's check for more." : "You found some pairs. Let's check for more." }));
  add(P.summary({ id: '031', src: 31, group: G3, concept: C3, target: 24, all: true, line: "You found all four pairs! Let's check them.", cueWord: 'four', next: '032', milestone: 'm3' }));
})(window.ICM = window.ICM || {});
