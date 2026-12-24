/* Ice Cave Maths • ledger continued: pages 017–020 and 032–135, plus the closing state. */
(function (ICM) {
  'use strict';
  const add = ICM.addPage;
  const Ls = ICM.views.lists, T = ICM.views.table, Pr = ICM.views.products, R = ICM.views.roles, S = ICM.views.screens;
  const M = ICM.math, motion = ICM.motion, store = ICM.store;
  const { h, centreAt, local, svgLayer, svgPath, chip } = ICM.v;

  /* ---------- From pairs to factors (017–020) ---------- */
  const G2 = 'board', C2 = 'From pairs to factors';
  add(Ls.boardPage({ id: '017', src: 17, group: G2, concept: C2, phase: 'look', line: 'Look at the numbers we used to make 6 and 15.', next: '018' }));
  add(Ls.boardPage({ id: '018', src: 18, group: G2, concept: C2, phase: 'collect', line: "Let's collect the numbers from each pair.", next: '019' }));
  add(Ls.boardPage({ id: '019', src: 19, group: G2, concept: C2, phase: 'named', line: 'These numbers are called factors.', next: '020' }));
  add(Ls.boardPage({ id: '020', src: 20, group: G2, concept: C2, phase: 'pairs', line: 'Two factors that multiply to give a number form a factor pair.', next: '021', milestone: 'm2' }));

  /* ---------- Check by division (032–059) ---------- */
  const G4 = 'divide', C4 = 'Check by division', GT = 'table', CT = 'Division table for 24';
  add(T.divIntro({ id: '032', src: 32, group: G4, concept: C4, phase: 'model', line: 'We can check a factor pair using division.', next: '033' }));
  add(T.divIntro({ id: '033', src: 33, group: G4, concept: C4, phase: 'transform', line: '24 divided by 2 equals 12.', next: '034' }));
  add(T.divIntro({ id: '034', src: 34, group: G4, concept: C4, phase: 'array', line: 'There is no remainder.', next: '035' }));
  add(T.divIntro({ id: '035', src: 35, group: G4, concept: C4, phase: 'define', line: 'A factor divides a number exactly.', next: '036' }));

  add(T.tablePage({ id: '036', src: 36, group: GT, concept: CT, n: 24, upto: 0, phase: 'done', line: "Let's check each number in order. Start with 1.", next: '037',
    extra(ctx) { const g = h('div', { class: 'drow is-active', style: 'position:absolute;border:2px dashed #ffda69aa', 'aria-hidden': 'true' }); ICM.v.place(g, 24, 60, 820, 62); g.style.visibility = 'hidden'; ctx.root.append(g); ctx.data.ghostRow = g; },
    cues: ctx => [{ on: '1', run: () => { ctx.data.ghostRow.style.visibility = ''; motion.enter(ctx.data.ghostRow); } }] }));
  const QF = '041';
  add(T.tablePage({ id: '037', src: 37, group: GT, concept: CT, n: 24, upto: 1, phase: 'ask', line: '24 divided by 1 equals what?', fail: QF, success: '038' }));
  add(T.tablePage({ id: '038', src: 38, group: GT, concept: CT, n: 24, upto: 1, phase: 'q', line: '24 divided by 1 equals 24.', next: '039' }));
  add(T.tablePage({ id: '039', src: 39, group: GT, concept: CT, n: 24, upto: 1, phase: 'pair', line: 'So 1 × 24 is a factor pair.', next: '040' }));
  add(T.tablePage({ id: '040', src: 40, group: GT, concept: CT, n: 24, upto: 2, phase: 'ask', line: '24 divided by 2 equals what?', fail: QF, success: '042' }));
  add(T.quotientFail({ id: '041', src: 41, group: GT, concept: CT, origins: ['037', '040', '044', '047', '053', '067'], sample: { d: 2, choice: 10, n: 24 } }));
  add(T.tablePage({ id: '042', src: 42, group: GT, concept: CT, n: 24, upto: 2, phase: 'q', line: '24 divided by 2 equals 12.', next: '043' }));
  add(T.tablePage({ id: '043', src: 43, group: GT, concept: CT, n: 24, upto: 2, phase: 'pair', line: 'So 2 × 12 is a factor pair.', next: '044' }));
  add(T.tablePage({ id: '044', src: 44, group: GT, concept: CT, n: 24, upto: 3, phase: 'ask', line: '24 divided by 3 equals what?', fail: QF, success: '045' }));
  add(T.tablePage({ id: '045', src: 45, group: GT, concept: CT, n: 24, upto: 3, phase: 'q', line: '24 divided by 3 equals 8.', next: '046' }));
  add(T.tablePage({ id: '046', src: 46, group: GT, concept: CT, n: 24, upto: 3, phase: 'pair', line: 'So 3 × 8 is a factor pair.', next: '047' }));
  add(T.tablePage({ id: '047', src: 47, group: GT, concept: CT, n: 24, upto: 4, phase: 'ask', line: '24 divided by 4 equals what?', fail: QF, success: '048' }));
  add(T.tablePage({ id: '048', src: 48, group: GT, concept: CT, n: 24, upto: 4, phase: 'q', line: '24 divided by 4 equals 6.', next: '049' }));
  add(T.tablePage({ id: '049', src: 49, group: GT, concept: CT, n: 24, upto: 4, phase: 'pair', line: 'So 4 × 6 is a factor pair.', next: '050' }));
  // 050: the PDF's Next plus empty picker is treated as a prediction pause (non-interactive ?)
  add(T.tablePage({ id: '050', src: 50, group: GT, concept: CT, n: 24, upto: 5, phase: 'predict', line: "Next, let's divide by 5.", next: '051' }));
  add(T.tablePage({ id: '051', src: 51, group: GT, concept: CT, n: 24, upto: 5, phase: 'rem', line: '24 divided by 5 leaves a remainder of 4.', next: '052' }));
  add(T.tablePage({ id: '052', src: 52, group: GT, concept: CT, n: 24, upto: 5, phase: 'nf', line: 'So 5 is not a factor of 24.', next: '053' }));
  add(T.tablePage({ id: '053', src: 53, group: GT, concept: CT, n: 24, upto: 6, phase: 'ask', line: "Let's check 6.", fail: QF, success: '054' }));
  add(T.tablePage({ id: '054', src: 54, group: GT, concept: CT, n: 24, upto: 6, phase: 'qpair', line: '24 divided by 6 equals 4.', next: '055' }));
  add(T.tablePage({ id: '055', src: 55, group: GT, concept: CT, n: 24, upto: 6, phase: 'done', line: '6 × 4 is the same pair as 4 × 6.', next: '056',
    cues: ctx => {
      const rs = ctx.data.rowEls, r4 = rs[3], r6 = rs[5];
      return [
        { on: 'same', run: () => { r4.right.classList.add('is-link'); r6.right.classList.add('is-link'); } },
        { on: 'end', run: () => {
          // a ghost copy swaps its numbers and lands on the earlier pair: they coincide; credit stays at four
          const ghost = chip('4 × 6', { small: true, state: 'right' });
          return ICM.fx.transfer(r6.pairEl, r4.pairEl, { duration: 640, ghost }).then(() => motion.pulse(r4.right));
        } }];
    } }));
  add(T.tablePage({ id: '056', src: 56, group: GT, concept: CT, n: 24, upto: 6, phase: 'done', line: 'From here, the pairs only repeat. No new pairs remain.', next: '057',
    extra(ctx) {
      ICM.v.slab(ctx.root, 884, -8, 306, 474);
      const box = h('div', { style: 'position:absolute;display:grid;gap:calc(var(--u)*14);justify-items:center' }); ICM.v.place(box, 896, 10, 282);
      box.append(h('div', { class: 'ulabel', text: 'Later divisors repeat:' }));
      ctx.data.rep = [[8, 3], [12, 2], [24, 1]].map(([a, b]) => { const c = chip(`${a} × ${b} = ${b} × ${a}`, { small: true, state: 'idle' }); c.classList.add('is-ghost'); box.append(c); return c; });
      const why = h('div', { class: 'ulabel', style: 'font-size:calc(var(--u)*24);color:#ffda69', text: 'Both numbers above 4 and 6? 5 × 5 = 25 is already more than 24.' });
      box.append(why); ctx.data.why = why; why.style.visibility = 'hidden';
      ctx.root.append(box);
    },
    cues: ctx => [{ on: 'repeat', run: () => ctx.data.rep.forEach((c, i) => { c.classList.remove('is-ghost'); motion.enter(c, i * 160); }) },
      { on: 'no', run: () => { ctx.data.why.style.visibility = ''; motion.fadeIn(ctx.data.why, 0, 360); } }] }));
  // 057–059 finish on the table's own screen: the pairs light up, their numbers fly into the factor row, a card counts them
  add(T.tableCollect({ id: '057', src: 57, group: GT, concept: CT, n: 24, phase: 'pairs', row: 'tray', line: 'Here are all four factor pairs of 24.', cue: 'four', next: '058' }));
  add(T.tableCollect({ id: '058', src: 58, group: GT, concept: CT, n: 24, phase: 'collect', row: 'pending', line: 'Collect each number from the pairs.', cue: 'collect', next: '059' }));
  add(T.tableCollect({ id: '059', src: 59, group: GT, concept: CT, n: 24, phase: 'factors', row: 'filled', line: '24 has eight factors.', cue: 'eight', note: 'Each pair gives two factors.', next: '060', milestone: 'm4' }));

  /* ---------- A square number (060–072) ---------- */
  const G5 = 'table36', C5 = 'A square number';
  add(T.tablePage({ id: '060', src: 60, group: G5, concept: C5, n: 36, upto: 0, phase: 'done', line: 'Now let’s use the same method to find the factors of 36.', next: '061',
    extra(ctx) {
      const old = h('div', { class: 'note note--soft', style: 'position:absolute', text: '24 ÷ 1 … 24 ÷ 6' }); ICM.v.place(old, 60, 80, 700); ctx.root.append(old); ctx.data.old = old;
      const t = h('div', { class: 'note note--warm', text: '36', style: 'font-size:calc(var(--u)*70)' }); ICM.v.place(t, 960, 120, 160); t.style.textAlign = 'center'; ctx.root.append(t); ctx.data.t = t; t.style.visibility = 'hidden';
    },
    cues: ctx => [{ on: 'start', run: () => ICM.anim(ctx.data.old, [{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: 'forwards' }) },
      { on: '36', run: () => { ctx.data.t.style.visibility = ''; motion.enter(ctx.data.t); } }] }));
  add(T.tablePage({ id: '061', src: 61, group: G5, concept: C5, n: 36, upto: 1, phase: 'qpair', line: '36 ÷ 1 = 36.', next: '062' }));
  add(T.tablePage({ id: '062', src: 62, group: G5, concept: C5, n: 36, upto: 2, phase: 'qpair', line: '36 ÷ 2 = 18.', next: '063' }));
  add(T.tablePage({ id: '063', src: 63, group: G5, concept: C5, n: 36, upto: 3, phase: 'qpair', line: '36 ÷ 3 = 12.', next: '064' }));
  add(T.tablePage({ id: '064', src: 64, group: G5, concept: C5, n: 36, upto: 4, phase: 'qpair', line: '36 ÷ 4 = 9.', next: '065' }));
  add(T.tablePage({ id: '065', src: 65, group: G5, concept: C5, n: 36, upto: 5, phase: 'rem', line: '5 leaves a remainder of 1.', next: '066' }));
  add(T.tablePage({ id: '066', src: 66, group: G5, concept: C5, n: 36, upto: 5, phase: 'nf', line: '5 is not a factor of 36.', next: '067' }));
  add(T.tablePage({ id: '067', src: 67, group: G5, concept: C5, n: 36, upto: 6, phase: 'ask', line: 'Now check 6.', fail: QF, success: '068' }));
  add(T.tablePage({ id: '068', src: 68, group: G5, concept: C5, n: 36, upto: 6, phase: 'qpair', line: '36 divided by 6 equals 6.', next: '069' }));
  add(T.tablePage({ id: '069', src: 69, group: G5, concept: C5, n: 36, upto: 6, phase: 'done', line: 'Sometimes both numbers in a pair are the same.', next: '070',
    cues: ctx => { const r = ctx.data.rowEls[5]; return [{ on: 'both', run: () => { [r.pairEl.opA, r.partner].forEach((s, i) => { s.style.color = '#FFDA69'; motion.pulse(s, i * 120); }); } }, { on: 'same', run: () => { r.right.classList.add('is-link'); ICM.sfx.chime(); } }]; } }));
  add(T.tablePage({ id: '070', src: 70, group: G5, concept: C5, n: 36, upto: 6, phase: 'done', line: 'Write 6 only once in the factor list.', next: '071',
    extra(ctx) {
      const fs = M.factors(36);
      const row = ICM.v.numRow({ head: 'Factors of 36', values: fs, state: v => (v === 6 ? 'warm' : 'idle') });
      ICM.v.place(row.el, 0, 478, 1186); ctx.root.append(row.el); ctx.data.list = row; ctx.data.fs = fs;
      row.cubes.forEach(c => c.classList.add('is-pending'));
    },
    cues: ctx => [{ on: 'write', run: () => {
      // two copies of 6 meet at one 6 in the list; both sixes stay in the equation
      const d = ctx.data, jobs = []; let i = 0;
      d.rowEls.forEach(r => { if (!r.pairEl) return; [r.pairEl.opA, r.partner].forEach(sp => {
        const v = +sp.textContent; const dst = d.list.cubes[d.fs.indexOf(v)];
        jobs.push(ICM.fx.transfer(sp, dst, { duration: 520, delay: 80 * i++, ghost: ICM.cube(v, { size: 'xs', flat: true, decorative: true, state: v === 6 ? 'warm' : 'idle' }), sound: i === 1 }));
      }); });
      return Promise.all(jobs);
    } }, { on: 'once', run: () => { const six = ctx.data.list.cubes[ctx.data.fs.indexOf(6)]; motion.glow(six); return ICM.scene.after(900, () => motion.pulse(six)); } }] }));
  add(T.tableCollect({ id: '071', src: 71, group: G5, concept: C5, n: 36, phase: 'pairs', row: 'filled', accent: 6, line: 'Here are all the factor pairs of 36.', cue: 'pairs', next: '072' }));
  add(T.tableCollect({ id: '072', src: 72, group: G5, concept: C5, n: 36, phase: 'factors', row: 'filled', accent: 6, line: '6 appears just once among the factors of 36.', cue: 'once', note: '6 × 6 gives one 6.', next: '073', milestone: 'm5' }));

  /* ---------- Factor properties and common factors (073–087) ---------- */
  const G6 = 'flists', C6 = 'Factor properties and common factors';
  const three = [{ head: 'Factors of 6', values: M.factors(6) }, { head: 'Factors of 15', values: M.factors(15) }, { head: 'Factors of 24', values: M.factors(24) }];
  const lay3 = { top: 24, gap: 112 };
  const noteBelow = (ctx, text, y) => { const n = h('div', { class: 'note note--soft', text }); centreAt(n, 595, y || 370, 1160); n.style.visibility = 'hidden'; ctx.root.append(n); return n; };
  const showNote = n => { n.style.visibility = ''; motion.fadeIn(n, 0, 320); };
  add(Ls.listsPage({ id: '073', src: 73, group: G6, concept: C6, rows: three, layout: lay3, line: 'Look at these three lists of factors.', next: '074',
    cues: ctx => [{ on: 'three', run: () => ctx.data.rows.forEach((r, i) => motion.pulse(r.cells, i * 140)) }] }));
  add(Ls.listsPage({ id: '074', src: 74, group: G6, concept: C6, rows: three, layout: lay3, line: '1 is a factor of every positive whole number.', next: '075',
    extraBuild: ctx => { ctx.data.note = noteBelow(ctx, '1 × 6 = 6      1 × 15 = 15      1 × 24 = 24'); },
    cues: ctx => [{ on: '1', run: () => ctx.data.rows.forEach((r, i) => { r.cubes[0].dataset.state = 'warm'; motion.pulse(r.cubes[0], i * 120); }) },
      { on: 'every', run: () => showNote(ctx.data.note) }] }));
  add(Ls.listsPage({ id: '075', src: 75, group: G6, concept: C6, rows: three, layout: lay3, line: 'Every positive whole number is a factor of itself.', next: '076',
    cues: ctx => [{ on: 'itself', run: () => ctx.data.rows.forEach((r, i) => { const c = r.cubes[r.cubes.length - 1]; c.dataset.state = 'warm'; motion.pulse(c, i * 120); r.head.style.color = '#FFDA69'; }) }] }));
  add(Ls.listsPage({ id: '076', src: 76, group: G6, concept: C6, rows: three, layout: lay3, line: 'No factor is greater than the number itself.', next: '077',
    extraBuild: ctx => { ctx.data.note = noteBelow(ctx, 'The partner is at least 1, so a factor is never more than the number.'); },
    cues: ctx => [{ on: 'greater', run: () => ctx.data.rows.forEach((r, i) => r.cubes.forEach((c, j) => motion.glow(c) || ICM.scene.after(i * 200 + j * 70, () => { motion.glow(c, false); if (j === r.cubes.length - 1) { c.dataset.state = 'warm'; motion.pulse(c); } }))) },
      { on: 'itself', run: () => showNote(ctx.data.note) }] }));
  add(Ls.listsPage({ id: '077', src: 77, group: G6, concept: C6, rows: three.map(r => Object.assign({}, r, { count: `${r.values.length} factors` })), layout: lay3,
    line: 'A positive whole number has a limited number of factors.', next: '078',
    extraBuild: ctx => { ctx.data.rows.forEach(r => (r.count.style.visibility = 'hidden')); ctx.data.note = noteBelow(ctx, 'Every factor lies between 1 and the number itself.'); },
    cues: ctx => [{ on: 'limited', run: () => ctx.data.rows.forEach((r, i) => { r.count.style.visibility = ''; motion.enter(r.count, i * 160); }) }, { on: 'factors', run: () => showNote(ctx.data.note) }] }));
  const r2436 = [{ head: 'Factors of 24', values: M.factors(24) }, { head: 'Factors of 36', values: M.factors(36) }];
  add(Ls.listsPage({ id: '078', src: 78, group: G6, concept: C6, rows: r2436, line: 'Here are the factors of 24 and the factors of 36.', next: '079',
    cues: ctx => [{ on: '24', run: () => motion.pulse(ctx.data.rows[0].cells) }, { on: '36', run: () => motion.pulse(ctx.data.rows[1].cells) }] }));
  add(Ls.selectQuestion({ id: '079', src: 79, group: G6, concept: C6, rows: r2436, line: 'Some numbers are in both lists. Tap them.', kind: 'factor', fail: '080', success: '081' }));
  add(Ls.selectFail({ id: '080', src: 80, group: G6, concept: C6, origin: '079', rows: r2436, nums: [24, 36], kind: 'factor', sample: { extra: [8], picked: [1, 2, 8] } }));
  add(Ls.selectSuccess({ id: '081', src: 81, group: G6, concept: C6, rows: r2436, line: "That's right! 1, 2, 3, 4, 6 and 12 are in both lists.", next: '082' }));
  add(Ls.selectSuccess({ id: '082', src: 82, group: G6, concept: C6, rows: r2436, preGreen: true, collect: { head: 'Common factors of 24 and 36', cue: 'common' }, line: 'These are the common factors of 24 and 36.', next: '083' }));
  add(Object.assign(Ls.selectSuccess({ id: '083', src: 83, group: G6, concept: C6, rows: r2436, preGreen: true, collect: { head: 'Common factors of 24 and 36', cue: 'start' }, line: '1 is a common factor of any two numbers.', next: '084',
    extraCues: ctx => [{ on: 'common', run: () => ctx.data.rows.forEach((r, i) => { const c = r.cubes[0]; c.dataset.state = 'warm'; motion.pulse(c, i * 150); }) }] })));
  const r1215 = [{ head: 'Factors of 12', values: M.factors(12) }, { head: 'Factors of 15', values: M.factors(15) }];
  add(Ls.selectQuestion({ id: '084', src: 84, group: G6, concept: C6, rows: r1215, line: 'Here are the factors of 12 and 15. Tap the common factors.', kind: 'factor', fail: '085', success: '086' }));
  add(Ls.selectFail({ id: '085', src: 85, group: G6, concept: C6, origin: '084', rows: r1215, nums: [12, 15], kind: 'factor', sample: { extra: [5], picked: [1, 5] } }));
  add(Ls.selectSuccess({ id: '086', src: 86, group: G6, concept: C6, rows: r1215, collect: { head: 'Common factors of 12 and 15', cue: 'common' }, line: "That's right! 1 and 3 are the common factors of 12 and 15.", next: '087' }));
  const f24 = M.factors(24);
  add(Ls.recap({ id: '087', src: 87, group: 'recapF', concept: C6, line: "Let's recap what we've learned about factors.", row: { head: 'Factors of 24', values: f24 }, next: '088', milestone: 'm6',
    steps: [
      { text: 'Every factor divides the number exactly.', show: ctx => Ls.glowValues(ctx, f24, 'right') },
      { text: '1 is a factor of every positive whole number.', show: ctx => Ls.glowValues(ctx, [1]) },
      { text: 'Every positive whole number is a factor of itself.', show: ctx => Ls.glowValues(ctx, [24]) },
      { text: 'No factor is greater than the number itself.', show: ctx => Ls.glowValues(ctx, [24], 'lilac') },
      { text: 'A positive whole number has a limited number of factors.', show: ctx => { Ls.glowValues(ctx, f24, 'idle'); ctx.data.rows[0].count.textContent = '8 factors'; motion.enter(ctx.data.rows[0].count); } },
      { text: 'Common factors are factors that two numbers share.', show: ctx => Ls.glowValues(ctx, [1, 2, 3, 4, 6, 12], 'right') }] }));

  /* ---------- Build positive multiples of 6 (088–106) ---------- */
  const G7 = 'prod6', C7 = 'Build positive multiples of 6', GM = 'mrow6';
  const PH = '093';
  add(Pr.bridge({ id: '088', src: 88, group: G7, concept: C7, phase: 'recall', line: 'We found numbers that multiply to give 6.', next: '089' }));
  add(Pr.bridge({ id: '089', src: 89, group: G7, concept: C7, phase: 'preview', line: "Now let's multiply 6 by other numbers.", next: '090' }));
  add(Pr.prodPage({ id: '090', src: 90, group: G7, concept: C7, base: 6, upto: 1, phase: 'show', line: '6 multiplied by 1 gives 6.', next: '091' }));
  add(Pr.prodPage({ id: '091', src: 91, group: G7, concept: C7, base: 6, upto: 2, phase: 'show', line: '6 multiplied by 2 gives 12.', next: '092' }));
  add(Pr.prodPage({ id: '092', src: 92, group: G7, concept: C7, base: 6, upto: 3, phase: 'ask', line: 'Complete the next product.', fail: PH, success: '094' }));
  add(Pr.productHint({ id: '093', src: 93, group: G7, concept: C7, origins: ['092', '095', '097'], sample: { base: 6, k: 3, choice: 16 } }));
  add(Pr.prodPage({ id: '094', src: 94, group: G7, concept: C7, base: 6, upto: 3, phase: 'confirm', line: '6 multiplied by 3 gives 18.', next: '095' }));
  add(Pr.prodPage({ id: '095', src: 95, group: G7, concept: C7, base: 6, upto: 4, phase: 'ask', line: 'Find the next product.', fail: PH, success: '096' }));
  add(Pr.prodPage({ id: '096', src: 96, group: G7, concept: C7, base: 6, upto: 4, phase: 'confirm', hop: true, line: '6 multiplied by 4 gives 24.', next: '097' }));
  add(Pr.prodPage({ id: '097', src: 97, group: G7, concept: C7, base: 6, upto: 5, phase: 'ask', line: 'Find one more product.', fail: PH, success: '098' }));
  add(Pr.prodPage({ id: '098', src: 98, group: G7, concept: C7, base: 6, upto: 5, phase: 'confirm', line: '6 multiplied by 5 gives 30.', next: '099' }));
  add(Pr.prodPage({ id: '099', src: 99, group: G7, concept: C7, base: 6, upto: 5, phase: 'products', line: 'Look at the products we got.', next: '100' }));
  add(Pr.multRow({ id: '100', src: 100, group: G7, concept: C7, base: 6, phase: 'collect', cue: 'positive', line: 'These are the positive multiples of 6.', next: '101' }));
  add(Pr.multRow({ id: '101', src: 101, group: G7, concept: C7, base: 6, phase: 'rule', line: 'Multiply by 1, 2, 3, and so on to get positive multiples.', next: '102' }));
  add(Pr.multRow({ id: '102', src: 102, group: G7, concept: C7, base: 6, phase: 'first', line: '6 is the first positive multiple of 6.', next: '103' }));
  add(Pr.multRow({ id: '103', src: 103, group: G7, concept: C7, base: 6, phase: 'itself', line: 'Every positive whole number is a multiple of itself.', next: '104' }));
  add(Pr.multRow({ id: '104', src: 104, group: G7, concept: C7, base: 6, phase: 'lower', line: 'No positive multiple of a number is smaller than the number itself.', next: '105' }));
  add(Pr.multRow({ id: '105', src: 105, group: G7, concept: C7, base: 6, phase: 'extend', line: 'We can keep adding 6 to get more multiples of 6.', next: '106' }));
  add(Pr.multRow({ id: '106', src: 106, group: G7, concept: C7, base: 6, count: 7, phase: 'endless', line: 'Positive multiples never end.', next: '107', milestone: 'm7' }));

  /* ---------- Transfer to 8 (107–116) ---------- */
  const G8 = 'prod8', C8 = 'Transfer to 8', PH8 = '112';
  add(Pr.prodPage({ id: '107', src: 107, group: G8, concept: C8, base: 8, upto: 1, phase: 'ask', line: 'Find the first four positive multiples of 8.', fail: PH8, success: '108' }));
  add(Pr.prodPage({ id: '108', src: 108, group: G8, concept: C8, base: 8, upto: 1, phase: 'confirm', line: '8 multiplied by 1 gives 8.', next: '109' }));
  add(Pr.prodPage({ id: '109', src: 109, group: G8, concept: C8, base: 8, upto: 2, phase: 'ask', line: 'Complete the next product.', fail: PH8, success: '110' }));
  add(Pr.prodPage({ id: '110', src: 110, group: G8, concept: C8, base: 8, upto: 2, phase: 'confirm', hop: true, line: '8 multiplied by 2 gives 16.', next: '111' }));
  add(Pr.prodPage({ id: '111', src: 111, group: G8, concept: C8, base: 8, upto: 3, phase: 'ask', line: 'Complete the next product.', fail: PH8, success: '113' }));
  add(Pr.productHint({ id: '112', src: 112, group: G8, concept: C8, origins: ['107', '109', '111', '114'], sample: { base: 8, k: 3, choice: 20 } }));
  add(Pr.prodPage({ id: '113', src: 113, group: G8, concept: C8, base: 8, upto: 3, phase: 'confirm', hop: true, note: '16 + 8 = 24 and 8 × 3 = 24', line: '8 multiplied by 3 gives 24.', next: '114' }));
  add(Pr.prodPage({ id: '114', src: 114, group: G8, concept: C8, base: 8, upto: 4, phase: 'ask', line: 'Complete the next product.', fail: PH8, success: '115' }));
  add(Pr.prodPage({ id: '115', src: 115, group: G8, concept: C8, base: 8, upto: 4, phase: 'confirm', line: '8 multiplied by 4 gives 32.', next: '116' }));
  add(Pr.multRow({ id: '116', src: 116, group: G8, concept: C8, base: 8, count: 4, phase: 'collect4', cue: 'first', line: 'These are the first four positive multiples of 8.', next: '117', milestone: 'm8' }));

  /* ---------- Common multiples (117–126) ---------- */
  const G9 = 'mlists', C9 = 'Common multiples';
  const lilac = () => 'lilac';
  const r68 = [{ head: 'Positive multiples of 6', values: M.multiples(6, 8), state: lilac }, { head: 'Positive multiples of 8', values: M.multiples(8, 8), state: lilac }];
  add(Ls.listsPage({ id: '117', src: 117, group: G9, concept: C9, rows: r68, line: 'Here are the first eight positive multiples of 6 and of 8.', next: '118',
    cues: ctx => [{ on: '6', run: () => ctx.data.rows[0].cubes.forEach((c, i) => motion.enter(c, i * 60, 300)) }, { on: '8', run: () => ctx.data.rows[1].cubes.forEach((c, i) => motion.enter(c, i * 60, 300)) }] }));
  const r68q = r68.map(r => ({ head: r.head, values: r.values }));
  add(Ls.selectQuestion({ id: '118', src: 118, group: G9, concept: C9, rows: r68q, line: 'Some numbers are in both lists. Tap them.', kind: 'multiple', fail: '119', success: '120' }));
  add(Ls.selectFail({ id: '119', src: 119, group: G9, concept: C9, origin: '118', rows: r68q, nums: [6, 8], kind: 'multiple', sample: { extra: [30], picked: [24, 30] } }));
  add(Ls.selectSuccess({ id: '120', src: 120, group: G9, concept: C9, rows: r68q, line: "That's right! 24 and 48 are in both lists.", next: '121',
    notes: [['24', '6 × 4 = 24 = 8 × 3'], ['48', '6 × 8 = 48 = 8 × 6']], notesY: 250 }));
  add(Ls.selectSuccess({ id: '121', src: 121, group: G9, concept: C9, rows: r68q, preGreen: true, collect: { head: 'Common multiples of 6 and 8', cue: 'common', ellipsis: true }, line: 'These are common multiples of 6 and 8.', next: '122' }));
  add(Ls.selectSuccess({ id: '122', src: 122, group: G9, concept: C9, rows: r68q, preGreen: true, collect: { head: 'Common multiples of 6 and 8', cue: 'start', ellipsis: true },
    line: 'We can keep going: 72, 96, … Common multiples never end.', next: '123', notesY: 352,
    notes: [['72', '72 = 6 × 12 = 8 × 9'], ['96', '96 = 6 × 16 = 8 × 12']],
    extraCues: ctx => {
      const C = ctx.data.rows[2];
      const addVal = v => () => {
        const ell = C.cells.querySelector('.ellipsis'); const fl = ICM.fx.flip(ell);
        const c = ICM.cube(v, { size: 'xs', flat: true, state: 'right' }); C.cells.insertBefore(c, ell); fl.play({ duration: 320 }); motion.enter(c, 0, 360); ICM.sfx.pop();
      };
      return [{ on: '72', run: addVal(72) }, { on: '96', run: addVal(96) }, { on: 'never', run: () => motion.pulse(C.cells.querySelector('.ellipsis')) }];
    } }));
  const r34 = [{ head: 'Positive multiples of 3', values: M.multiples(3, 8) }, { head: 'Positive multiples of 4', values: M.multiples(4, 8) }];
  add(Ls.selectQuestion({ id: '123', src: 123, group: G9, concept: C9, rows: r34, line: 'Here are multiples of 3 and 4. Tap the common multiples.', kind: 'multiple', fail: '124', success: '125' }));
  add(Ls.selectFail({ id: '124', src: 124, group: G9, concept: C9, origin: '123', rows: r34, nums: [3, 4], kind: 'multiple', sample: { extra: [9], picked: [9, 12] } }));
  add(Ls.selectSuccess({ id: '125', src: 125, group: G9, concept: C9, rows: r34, collect: { head: 'Common multiples of 3 and 4', cue: 'common', ellipsis: true },
    line: "That's right! 12 and 24 are common multiples of 3 and 4.", notes: [['end', 'These are the matches shown here. There are more, like 36.']], notesY: 352, next: '126' }));
  const m6 = M.multiples(6, 6);
  add(Ls.recap({ id: '126', src: 126, group: 'recapM', concept: C9, line: "Let's recap what we've learned about multiples.", row: { head: 'Positive multiples of 6', values: m6, ellipsis: true, state: lilac }, next: '127', milestone: 'm9',
    steps: [
      { text: 'We get positive multiples by multiplying a number by 1, 2, 3, and so on.', show: ctx => Ls.glowValues(ctx, m6, 'lilac') },
      { text: 'Every positive whole number is a multiple of itself.', show: ctx => Ls.glowValues(ctx, [6]) },
      { text: 'No positive multiple of a number is smaller than the number itself.', show: ctx => Ls.glowValues(ctx, [6], 'right') },
      { text: 'The list of positive multiples never ends.', show: ctx => motion.pulse(ctx.data.rows[0].cells.querySelector('.ellipsis')) },
      { text: 'Common multiples are multiples that two numbers share.', show: ctx => Ls.glowValues(ctx, [24], 'right') }] }));

  /* ---------- Connect the two roles (127–135) ---------- */
  const G10 = 'roles', C10 = 'Connect the two roles';
  add(R.rolePage({ id: '127', src: 127, group: G10, concept: C10, phase: 'carry', line: "We've explored factors and multiples. Let's see how they're connected.", next: '128' }));
  add(R.rolePage({ id: '128', src: 128, group: G10, concept: C10, phase: 'build', eq: [6, 4, 24], line: 'One multiplication connects factors and multiples.', next: '129' }));
  add(R.rolePage({ id: '129', src: 129, group: G10, concept: C10, phase: 'factors', eq: [6, 4, 24], line: '6 and 4 multiply to give 24. So, both are factors of 24.', next: '130' }));
  add(R.rolePage({ id: '130', src: 130, group: G10, concept: C10, phase: 'multiple', eq: [6, 4, 24], line: '24 is a multiple of both 6 and 4.', next: '131' }));
  add(R.rolePage({ id: '131', src: 131, group: G10, concept: C10, phase: 'both', eq: [6, 4, 24], line: 'The numbers we multiply are factors of the product, and the product is a multiple of both numbers.', next: '132' }));
  add(R.dragLabels({ id: '132', src: 132, group: G10, concept: C10, eq: [5, 3, 15], line: 'Drag the labels to the correct numbers.', next: '133' }));
  add(R.rolePage({ id: '133', src: 133, group: G10, concept: C10, phase: 'transfer', eq: [3, 4, 12], line: 'Factors and multiples are connected.', notes: ['3 and 4 are factors of 12.', '12 is a multiple of both 3 and 4.'], next: '134' }));
  const f12 = M.factors(12), m12 = M.multiples(12, 5);
  add(Ls.recap({ id: '134', src: 134, group: 'recap12', concept: C10, line: "Let's recap factors.", row: { head: 'Factors of 12', values: f12 }, next: '135',
    steps: [
      { text: 'Factors divide exactly.', show: ctx => Ls.glowValues(ctx, f12, 'right') },
      { text: 'Check numbers in order to find factor pairs.', show: ctx => ctx.data.rows[0].cubes.forEach((c, i) => motion.pulse(c, i * 110)) },
      { text: '1 and the number itself are always factors.', show: ctx => Ls.glowValues(ctx, [1, 12]) },
      { text: 'No factor is greater than the number itself.', show: ctx => Ls.glowValues(ctx, [12], 'lilac') },
      { text: 'A positive whole number has a limited number of factors.', show: ctx => { Ls.glowValues(ctx, f12, 'idle'); ctx.data.rows[0].count.textContent = '6 factors'; } },
      { text: 'Common factors are factors that two numbers share.', show: ctx => Ls.glowValues(ctx, [1, 3], 'right') }] }));
  add(Ls.recap({ id: '135', src: 135, group: 'recap12m', concept: C10, line: "Let's recap multiples.", row: { head: 'Positive multiples of 12', values: m12, ellipsis: true, state: lilac }, next: 'END', nextLabel: 'Finish', milestone: 'm10',
    steps: [
      { text: 'Multiply by 1, 2, 3, and so on.', show: ctx => Ls.glowValues(ctx, m12, 'lilac') },
      { text: 'Every positive whole number is a multiple of itself.', show: ctx => Ls.glowValues(ctx, [12]) },
      { text: 'No positive multiple is smaller than the number itself.', show: ctx => Ls.glowValues(ctx, [12], 'right') },
      { text: 'Positive multiples never end.', show: ctx => motion.pulse(ctx.data.rows[0].cells.querySelector('.ellipsis')) },
      { text: 'Common multiples are multiples that two numbers share.', show: ctx => Ls.glowValues(ctx, [12, 24, 36], 'right') }] }));

  add(Object.assign(S.finish({ id: 'END', src: 999, path: 'main', concept: 'Finish', line: "You've finished Factors and Multiples!", heading: 'Well done, cave explorer!', home: '001',
    other: { label: 'Fractions practice', to: 'F00' } }), { noReplay: false }));
})(window.ICM = window.ICM || {});
