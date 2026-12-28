/* Ice Cave Maths • Fractions practice path (F01–F10). Original design extension: the PDF has no fraction syllabus,
   so these IDs are separate, configurable and launched independently with their own completion state. */
(function (ICM) {
  'use strict';
  const add = ICM.addPage;
  const F = ICM.views.frac, S = ICM.views.screens;
  const M = ICM.math, store = ICM.store, motion = ICM.motion, fx = ICM.fx;
  const { h, place, centreAt, slab, local, svgLayer, svgPath } = ICM.v;
  const C = 'Fractions practice';
  const fr = M.frac;
  const ANS_X = 960; // answer / target cubes on the right

  add(S.title({ id: 'F00', src: 1000, path: 'fractions', concept: C, first: 'F01', line: '', heading: 'Fractions practice', /* no caption bubble on a title, as on 001: it only repeated the heading */
    sub: 'Equal parts, the same whole, and where fractions live on a line.', cubes: [fr(1, 2), fr(3, 4), fr(5, 4)], other: { label: 'Factors and Multiples', to: '001' } }));

  /* F01 — which strip shows four equal parts? */
  add(F.fracPage({ id: 'F01', src: 1001, concept: C, line: 'This strip of ice is one whole. Which strip shows four equal parts?', next: 'F02',
    build(ctx) {
      const d = ctx.data;
      slab(ctx.root, 40, -6, 1110, 400);
      const defs = { B: [0.15, 0.37, 0.2, 0.28], A: null, C: null };
      d.strips = ['B', 'A', 'C'].map((k, i) => {
        const s = F.strip(ctx, { y: 20 + i * 120, parts: k === 'C' ? 3 : 4, widths: defs[k], tap: true, label: ['First', 'Second', 'Third'][i] + ' strip' });
        s.k = k;
        s.el.dataset.k = k; // internal id only: options carry no letter prefixes
        s.el.addEventListener('click', () => pick(k), { signal: ICM.scene.signal });
        s.el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(k); } }, { signal: ICM.scene.signal });
        return s;
      });
      d.ans = ICM.cube('', { size: 'md', state: 'socket' }); d.ans.setAttribute('aria-label', 'your choice'); place(d.ans, ANS_X, 140); ctx.root.append(d.ans);
      const lab = h('div', { class: 'ulabel', text: 'Your choice' }); place(lab, ANS_X - 30, 260, 170); ctx.root.append(lab);
      // the answer cube shows a miniature of the chosen strip's parts (no option letters)
      const mini = k => { const ws = defs[k] || Array(k === 'C' ? 3 : 4).fill(1 / (k === 'C' ? 3 : 4)); let x = 0;
        return '<svg viewBox="0 0 100 40" style="width:100%;height:auto" aria-hidden="true">' + ws.map((w, j) => { const r = '<rect x="' + (x * 100 + 2.5).toFixed(1) + '" y="4" width="' + (w * 100 - 5).toFixed(1) + '" height="32" rx="3" fill="' + '#1f63b8' + '"/>'; x += w; return r; }).join('') + '</svg>'; };
      const showAns = k => { d.ans.querySelector('.ice__value').innerHTML = mini(k); d.ans.setAttribute('aria-label', 'your choice: ' + ['First', 'Second', 'Third'][['B', 'A', 'C'].indexOf(k)] + ' strip'); };
      const prev = store.getSelected('F01', null);
      function pick(k) {
        if (!ctx.isReady() || d.solved) return;
        d.choice = k; store.setSelected('F01', k);
        d.strips.forEach(s => s.el.setAttribute('aria-pressed', String(s.k === k)));
        showAns(k); d.ans.dataset.state = 'selected'; ICM.sfx.click(); motion.press(d.ans); ctx.refresh();
      }
      if (prev) { d.choice = prev; d.strips.forEach(s => s.el.setAttribute('aria-pressed', String(s.k === prev))); showAns(prev); d.ans.dataset.state = 'selected'; }
      d.focus = d.strips[0].el;
    },
    cues: ctx => [{ on: 'whole', run: () => ctx.data.strips.forEach((s, i) => motion.enter(s.el, i * 110)) }],
    enabled: ctx => !!ctx.data.choice,
    validate(ctx) {
      const d = ctx.data, k = d.choice;
      if (k === 'A') return { ok: true, value: k };
      return { ok: false, value: k,
        line: k === 'B' ? 'Not quite! These four parts are not equal. Compare their widths from the same edge.' : 'Not quite! This strip has three equal parts. We need four.',
        show: c => {
          const s = c.data.strips.find(x => x.k === k);
          if (k === 'B') { // align the widths from the same starting edge against equal quarters
            const svg = svgLayer(c.root, 3); const r = local(s.el);
            for (let i = 1; i < 4; i++) { const x = r.x + r.w * i / 4; fx.draw(svgPath(svg, `M${x} ${r.y - 10} L${x} ${r.y + r.h + 10}`, '#FFDA69', 4, { 'stroke-dasharray': '8 8' }), { duration: 300, delay: i * 120 }); }
          } else s.cells.forEach((cl, i) => motion.pulse(cl, i * 140));
          return F.breakCopy(c.data.ans, 31);
        } };
    },
    success: { line: "That's right! Four equal parts.", show: (ctx) => { const s = ctx.data.strips.find(x => x.k === 'A'); s.cells.forEach(c => c.classList.add('is-right')); ctx.data.ans.dataset.state = 'right'; } } }));

  /* F02 — one quarter: demonstration, then match the strip to a cube */
  add(F.fracPage({ id: 'F02', src: 1002, concept: C, line: 'Divide one whole into four equal parts. One part is one quarter.', next: 'F03',
    build(ctx) {
      const d = ctx.data;
      slab(ctx.root, 40, -6, 1110, 440);
      const label = h('div', { class: 'note note--soft', text: '1 whole' }); centreAt(label, 520, 0, 400); ctx.root.append(label);
      d.whole = F.strip(ctx, { y: 50, parts: 1 });
      d.parts = F.strip(ctx, { y: 50, parts: 4 }); d.parts.el.style.visibility = 'hidden';
      d.cube = F.fracCube(null, null, { size: 'lg' }); place(d.cube, ANS_X - 10, 20); ctx.root.append(d.cube);
      d.q = h('div', { class: 'note', text: 'Which fraction matches this strip?' }); centreAt(d.q, 595, 190); ctx.root.append(d.q);
      d.ch = F.choices(ctx, [fr(1, 4), fr(1, 3), fr(4, 1)], { y: 250 });
      if (!ctx.instant) { d.q.style.visibility = 'hidden'; d.ch.row.style.visibility = 'hidden'; }
      if (ctx.instant || d.solved) { d.whole.el.style.visibility = 'hidden'; d.parts.el.style.visibility = ''; d.parts.cells[0].classList.add('is-on'); F.setFrac(d.cube, 1, 4); }
    },
    cues: ctx => {
      const d = ctx.data;
      return [
        { on: 'four', run: () => { d.whole.el.style.visibility = 'hidden'; d.parts.el.style.visibility = ''; d.parts.cells.forEach((c, i) => motion.fadeIn(c, i * 90)); F.setFrac(d.cube, null, 4); motion.pulse(d.cube); } },
        { on: 'part', run: () => { d.parts.cells[0].classList.add('is-on'); F.setFrac(d.cube, 1, 4); motion.pulse(d.cube); } },
        { on: 'quarter', run: () => motion.glow(d.cube) },
        { on: 'end', run: () => { d.q.style.visibility = ''; d.ch.row.style.visibility = ''; motion.fadeIn(d.q); d.ch.btns.forEach((b, i) => motion.enter(b, i * 100)); } }];
    },
    enabled: ctx => !!ctx.data.choice,
    validate(ctx) {
      const c = ctx.data.choice, ok = M.sameForm(c, fr(1, 4));
      return { ok, value: c.n + '/' + c.d, line: 'Count all the equal parts first. Then count the part we used.',
        show: x => { x.data.parts.cells.forEach((cl, i) => motion.pulse(cl, i * 150)); const b = x.data.ch.btns.find(b2 => b2.f === c); return F.breakCopy(b.firstChild, 47); } };
    },
    success: { line: "That's right! One part out of four equal parts is one quarter.", show: ctx => { const b = ctx.data.ch.btns.find(x => x.dataset.key === '1/4'); if (b) b.firstChild.dataset.state = 'right'; } } }));

  /* F03 — make three quarters */
  add(F.fracPage({ id: 'F03', src: 1003, concept: C, line: 'Make three quarters. Tap three of the four equal parts.', next: 'F04',
    build(ctx) {
      const d = ctx.data;
      slab(ctx.root, 40, -6, 1110, 400);
      d.fills = (store.getSelected('F03', null) || [false, false, false, false]).slice();
      d.touched = store.getSelected('F03', null) != null;
      d.s = F.strip(ctx, { y: 120, parts: 4, toggle: true, label: 'four equal parts' });
      F.syncCells(d.s, d.fills);
      d.target = F.fracCube(3, 4, { size: 'md', state: 'warm' }); place(d.target, ANS_X, 20); ctx.root.append(d.target);
      const tl = h('div', { class: 'ulabel', text: 'Target' }); place(tl, ANS_X - 30, 136, 170); ctx.root.append(tl);
      d.ans = F.fracCube(d.fills.filter(Boolean).length, 4, { size: 'md' }); place(d.ans, ANS_X, 200); ctx.root.append(d.ans);
      const al = h('div', { class: 'ulabel', text: 'You made' }); place(al, ANS_X - 30, 316, 170); ctx.root.append(al);
      d.s.cells.forEach((c, i) => {
        c.setAttribute('aria-disabled', 'true'); ctx.onReady(() => c.setAttribute('aria-disabled', 'false'));
        c.addEventListener('click', () => {
          if (!ctx.isReady() || d.solved) return;
          d.fills[i] = !d.fills[i]; d.touched = true; store.setSelected('F03', d.fills.slice());
          F.syncCells(d.s, d.fills); F.setFrac(d.ans, d.fills.filter(Boolean).length, 4);
          ICM.sfx.click(); ctx.refresh();
        }, { signal: ICM.scene.signal });
      });
      d.focus = d.s.cells[0];
    },
    cues: ctx => [{ on: 'three', run: () => motion.pulse(ctx.data.target) }, { on: 'four', run: () => ctx.data.s.cells.forEach((c, i) => motion.pulse(c, i * 90)) }],
    enabled: ctx => ctx.data.touched, // no submission ≠ an intentional zero
    validate(ctx) {
      const k = ctx.data.fills.filter(Boolean).length, ok = M.sameForm(fr(k, 4), fr(3, 4));
      return { ok, value: k, line: `You chose ${M.words(k)} ${k === 1 ? 'part' : 'parts'}. We need three.`, show: c => { motion.pulse(c.data.target); return F.breakCopy(c.data.ans, 53); } };
    },
    success: { line: "That's right! Three quarters.", show: ctx => { ctx.data.s.cells.forEach((c, i) => { if (ctx.data.fills[i]) c.classList.add('is-right'); }); ctx.data.ans.dataset.state = 'right'; } } }));

  /* F04 — which fraction shows the blue part? */
  add(F.fracPage({ id: 'F04', src: 1004, concept: C, line: 'Which fraction shows the blue part?', next: 'F05',
    build(ctx) {
      const d = ctx.data;
      slab(ctx.root, 40, -6, 1110, 470);
      d.s = F.strip(ctx, { y: 60, parts: 5, fills: [true, false, true, false, false], label: 'five equal parts, two shaded, not next to each other' });
      d.ch = F.choices(ctx, [fr(5, 2), fr(2, 3), fr(2, 5)], { y: 240 });
      d.top = h('div', { class: 'ulabel', text: '2 blue parts' }); place(d.top, 160, 0, 400); d.top.style.visibility = 'hidden'; ctx.root.append(d.top);
      d.bot = h('div', { class: 'ulabel', text: '5 equal parts in the whole' }); centreAt(d.bot, 520, 160, 700); d.bot.style.visibility = 'hidden'; ctx.root.append(d.bot);
    },
    cues: ctx => [{ on: 'blue', run: () => ctx.data.s.cells.forEach(c => c.classList.contains('is-on') && motion.pulse(c)) }],
    enabled: ctx => !!ctx.data.choice,
    validate(ctx) {
      const c = ctx.data.choice, ok = M.sameForm(c, fr(2, 5));
      const line = 'Not quite! There are five parts altogether.' + (M.sameForm(c, fr(2, 3)) ? ' Three is the number left unshaded.' : '');
      return { ok, value: c.n + '/' + c.d, line, show: x => { x.data.bot.style.visibility = ''; x.data.s.cells.forEach((cl, i) => motion.pulse(cl, i * 100)); return F.breakCopy(x.data.ch.btns.find(b => b.f === c).firstChild, 59); } };
    },
    success: { line: "That's right! Two of the five equal parts are blue: two fifths.", show: ctx => {
      const d = ctx.data; d.top.style.visibility = ''; d.bot.style.visibility = ''; motion.fadeIn(d.top); motion.fadeIn(d.bot, 200);
      const b = d.ch.btns.find(x => x.dataset.key === '2/5'); if (b) b.firstChild.dataset.state = 'right'; } } }));

  /* F05 — place three quarters between 0 and 1 */
  add(F.fracPage({ id: 'F05', src: 1005, concept: C, line: 'Place three quarters between zero and one.', next: 'F06',
    build(ctx) {
      const d = ctx.data;
      slab(ctx.root, 40, -6, 1110, 470);
      d.morph = F.strip(ctx, { y: 260, parts: 4, hgt: 30 });
      d.line = F.numberLine(ctx, { x: 240, y: 330, w: 760, intervals: 4, perWhole: 4, labels: { 0: '0', 4: '1' }, interactive: true, onPick: i => d.pl.set(i) });
      d.pl = F.placer(ctx, d.line, fr(3, 4), { homeX: 60, homeY: 40, y: 330 });
      d.focus = d.pl.cube;
      if (!ctx.instant) { d.line.svg.style.opacity = '0'; } else d.morph.el.style.visibility = 'hidden';
    },
    cues: ctx => [{ on: 'between', run: () => {
      // the strip morphs into a line of four equal intervals with five marks
      const d = ctx.data;
      ICM.anim(d.morph.el, [{ transform: 'none', opacity: 1 }, { transform: 'scaleY(.1) translateY(calc(var(--u)*200))', opacity: 0 }], { duration: 500, fill: 'forwards' });
      d.line.svg.style.opacity = ''; motion.fadeIn(d.line.svg, 250, 400);
    } }],
    enabled: ctx => ctx.data.idx != null,
    validate(ctx) {
      const i = ctx.data.idx, ok = M.tickIndex(fr(3, 4), 4) === i;
      return { ok, value: i, line: `Not quite! That mark is ${M.words(i)} ${i === 1 ? 'quarter' : 'quarters'} from zero. Count spaces, not marks.`,
        show: x => { x.data.line.showSegs(i, '#FFDA69'); return F.breakCopy(x.data.pl.cube, 67); } };
    },
    success: { line: "That's right! Three quarter steps from zero.", show: ctx => { ctx.data.line.showSegs(3, '#56E6A4'); ctx.data.pl.cube.dataset.state = 'right'; } } }));

  /* F06 — the same amount: one half and two quarters */
  add(F.fracPage({ id: 'F06', src: 1006, concept: C, line: 'Can two fractions name the same amount?', next: 'F07',
    build(ctx) {
      const d = ctx.data;
      slab(ctx.root, 40, -6, 1110, 470);
      d.half = F.strip(ctx, { y: 20, parts: 2, fills: [true, false], label: 'halves, one half filled' });
      d.halfCube = F.fracCube(1, 2, { size: 'sm', state: 'warm' }); place(d.halfCube, 900, 20); ctx.root.append(d.halfCube);
      d.quart = F.strip(ctx, { y: 140, parts: 4, label: 'quarters' });
      d.ch = F.choices(ctx, [fr(1, 4), fr(2, 4), fr(3, 4)], { y: 280, onPick: f => F.syncCells(d.quart, [0, 1, 2, 3].map(i => i < f.n)) });
      if (d.choice) F.syncCells(d.quart, [0, 1, 2, 3].map(i => i < d.choice.n));
      d.guide = h('div', { class: 'vguide' }); d.guide.style.visibility = 'hidden'; ctx.root.append(d.guide);
    },
    cues: ctx => [{ on: 'same', run: () => { motion.pulse(ctx.data.half.el); motion.pulse(ctx.data.quart.el, 120); } }],
    enabled: ctx => !!ctx.data.choice,
    validate(ctx) {
      const c = ctx.data.choice, ok = M.equivalent(c, fr(1, 2));
      const early = M.fcmp(c, fr(1, 2)) < 0;
      return { ok, value: c.n + '/' + c.d, line: `Not quite! ${M.fracWords(c.n, c.d).replace(/^./, s => s.toUpperCase())} ends too ${early ? 'early' : 'late'}. Keep the same whole and compare the ends.`,
        show: x => { showGuide(x); return F.breakCopy(x.data.ch.btns.find(b => b.f === c).firstChild, 71); } };
    },
    success: { line: "That's right! One half and two quarters name the same amount.", show: ctx => { showGuide(ctx); const b = ctx.data.ch.btns.find(x => x.dataset.key === '2/4'); if (b) b.firstChild.dataset.state = 'right'; } } }));
  function showGuide(ctx) {
    const d = ctx.data, r = local(d.half.el);
    place(d.guide, r.x + r.w / 2 - 2, r.y - 10, null, 230); d.guide.style.visibility = ''; motion.fadeIn(d.guide);
  }

  /* F07 — one third or one sixth */
  const compare = (id, src, a, b, partsA, partsB, line, wrong, next) => add(F.fracPage({ id, src, concept: C, line, next,
    build(ctx) {
      const d = ctx.data;
      slab(ctx.root, 40, -6, 1110, 470);
      d.sa = F.strip(ctx, { y: 20, parts: partsA, fills: Array.from({ length: partsA }, (_, i) => i < a.n), label: M.fracWords(a.n, a.d) });
      d.sb = F.strip(ctx, { y: 140, parts: partsB, fills: Array.from({ length: partsB }, (_, i) => i < b.n), label: M.fracWords(b.n, b.d) });
      d.ch = F.choices(ctx, [a, b], { y: 280 });
      d.ga = h('div', { class: 'vguide' }); d.gb = h('div', { class: 'vguide', style: 'background:#c9b5ff;box-shadow:0 0 10px #c9b5ff' });
      d.ga.style.visibility = d.gb.style.visibility = 'hidden'; ctx.root.append(d.ga, d.gb);
    },
    cues: ctx => [{ on: 'greater', run: () => { motion.pulse(ctx.data.sa.el); motion.pulse(ctx.data.sb.el, 140); } }],
    enabled: ctx => !!ctx.data.choice,
    validate(ctx) {
      const c = ctx.data.choice, other = M.sameForm(c, a) ? b : a, ok = M.fcmp(c, other) > 0;
      return { ok, value: c.n + '/' + c.d, line: wrong, show: x => { ends(x, a, b); return F.breakCopy(x.data.ch.btns.find(bt => bt.f === c).firstChild, 79); } };
    },
    success: { line: `That's right! ${cap(M.fracWords(big(a, b).n, big(a, b).d))} is greater.`, show: ctx => {
      ends(ctx, a, b); const g = M.fcmp(a, b) > 0 ? a : b; const bt = ctx.data.ch.btns.find(x => x.f === g); if (bt) bt.firstChild.dataset.state = 'right';
      if (ctx.data.extra) ctx.data.extra(); } } }));
  function big(a, b) { return M.fcmp(a, b) > 0 ? a : b; }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function ends(ctx, a, b) {
    // superimpose lengths: guides at each filled end, measured from the shared left edge
    const d = ctx.data, ra = local(d.sa.el), rb = local(d.sb.el);
    place(d.ga, ra.x + ra.w * a.n / a.d - 2, ra.y - 8, null, 240); place(d.gb, rb.x + rb.w * b.n / b.d - 2, ra.y - 8, null, 240);
    d.ga.style.visibility = d.gb.style.visibility = ''; motion.fadeIn(d.ga); motion.fadeIn(d.gb, 150);
  }
  compare('F07', 1007, fr(1, 3), fr(1, 6), 3, 6, 'Which is greater, one third or one sixth?', 'Not quite! When we divide the same whole into more equal pieces, each piece gets smaller.', 'F08');
  compare('F08', 1008, fr(3, 5), fr(4, 5), 5, 5, 'Which is greater, three fifths or four fifths?', 'Not quite! Both use fifths. Count how many fifths each has.', 'F09');
  // F08: after Check slide the extra fifth into view
  ICM.pages.F08.build = (function (orig) { return function (ctx) { orig.call(this, ctx); ctx.data.extra = () => { const c = ctx.data.sb.cells[3]; c.classList.add('is-warm'); motion.nudgeX(c, -40, 420); }; }; })(ICM.pages.F08.build);

  /* F09 — five quarters on a line from 0 to 2 */
  add(F.fracPage({ id: 'F09', src: 1009, concept: C, line: 'Four quarters make one whole. Where would one more quarter land?', next: 'F10',
    build(ctx) {
      const d = ctx.data;
      slab(ctx.root, 40, -6, 1110, 470);
      d.line = F.numberLine(ctx, { x: 200, y: 330, w: 860, intervals: 8, perWhole: 4, labels: { 0: '0', 4: '1', 8: '2' }, interactive: true, onPick: i => d.pl.set(i) });
      d.pl = F.placer(ctx, d.line, fr(5, 4), { homeX: 60, homeY: 40, y: 330 });
      d.whole = h('div', { class: 'note note--warm', text: '4 quarters = 1 whole' }); centreAt(d.whole, 415, 400, 500); d.whole.style.visibility = 'hidden'; ctx.root.append(d.whole);
      d.focus = d.pl.cube;
    },
    cues: ctx => [{ on: 'make', run: () => {
      const d = ctx.data;
      return [0, 1, 2, 3].reduce((p, i) => p.then(al => al !== false && ICM.scene.after(i ? 160 : 0, () => d.line.showSegs(i + 1, '#76DDFF'))), Promise.resolve()).then(() => { d.whole.style.visibility = ''; motion.fadeIn(d.whole); });
    } }],
    enabled: ctx => ctx.data.idx != null,
    validate(ctx) {
      const i = ctx.data.idx, ok = M.tickIndex(fr(5, 4), 4) === i;
      return { ok, value: i, line: 'One whole is four quarters. Start there and take one more quarter step.', show: x => { x.data.line.showSegs(i, '#FFDA69'); return F.breakCopy(x.data.pl.cube, 89); } };
    },
    success: { line: "That's right! Five quarters is one whole and one more quarter.", show: ctx => { ctx.data.line.showSegs(5, '#56E6A4'); ctx.data.pl.cube.dataset.state = 'right'; } } }));

  /* F10 — build one half using sixths, then two learner-paced recap cues */
  add(F.fracPage({ id: 'F10', src: 1010, concept: C, line: 'Build a fraction equal to one half using sixths.', next: 'FEND', nextLabel: 'Finish',
    build(ctx) {
      const d = ctx.data;
      slab(ctx.root, 40, -6, 1110, 470);
      d.fills = (store.getSelected('F10', null) || [false, false, false, false, false, false]).slice();
      d.touched = store.getSelected('F10', null) != null;
      d.s = F.strip(ctx, { y: 60, parts: 6, toggle: true, label: 'six equal parts' });
      F.syncCells(d.s, d.fills);
      d.amount = F.strip(ctx, { y: 200, parts: 6, hgt: 40, label: 'your amount measured from the left' }); d.amount.el.style.visibility = 'hidden';
      d.halfMark = h('div', { class: 'vguide' }); ctx.root.append(d.halfMark); place(d.halfMark, 170 + 350 - 2, 40, null, 230); d.halfMark.style.visibility = 'hidden';
      d.target = F.fracCube(1, 2, { size: 'md', state: 'warm' }); place(d.target, ANS_X, 20); ctx.root.append(d.target);
      d.ans = F.fracCube(d.fills.filter(Boolean).length, 6, { size: 'md' }); place(d.ans, ANS_X, 200); ctx.root.append(d.ans);
      d.s.cells.forEach((c, i) => {
        c.setAttribute('aria-disabled', 'true'); ctx.onReady(() => c.setAttribute('aria-disabled', 'false'));
        c.addEventListener('click', () => {
          if (!ctx.isReady() || d.solved) return;
          d.fills[i] = !d.fills[i]; d.touched = true; store.setSelected('F10', d.fills.slice());
          F.syncCells(d.s, d.fills); F.setFrac(d.ans, d.fills.filter(Boolean).length, 6); ICM.sfx.click(); ctx.refresh();
        }, { signal: ICM.scene.signal });
      });
      d.focus = d.s.cells[0];
    },
    cues: ctx => [{ on: 'half', run: () => motion.pulse(ctx.data.target) }, { on: 'sixths', run: () => ctx.data.s.cells.forEach((c, i) => motion.pulse(c, i * 70)) }],
    enabled: ctx => ctx.data.touched,
    validate(ctx) {
      const k = ctx.data.fills.filter(Boolean).length;
      const ok = M.equivalent(fr(k, 6), fr(1, 2)); // denominator is fixed at sixths, so the representation is required
      return { ok, value: k, line: 'Not quite! Compare where your pieces end with the halfway mark.', show: x => { showAmount(x, k); return F.breakCopy(x.data.ans, 97); } };
    },
    success: { line: "That's right! Three sixths equals one half.", show: ctx => { showAmount(ctx, 3); ctx.data.ans.dataset.state = 'right'; ctx.data.target.dataset.state = 'right'; } },
    steps: [
      { text: 'Fractions need equal parts of the same whole.', show: ctx => ctx.data.s.cells.forEach((c, i) => motion.pulse(c, i * 70)) },
      { text: 'Different fractions can name the same amount.', show: ctx => { motion.pulse(ctx.data.ans); motion.pulse(ctx.data.target, 150); } }] }));
  function showAmount(ctx, k) {
    const d = ctx.data; d.amount.el.style.visibility = ''; F.syncCells(d.amount, [0, 1, 2, 3, 4, 5].map(i => i < k));
    d.halfMark.style.visibility = ''; motion.fadeIn(d.halfMark);
  }

  add(S.finish({ id: 'FEND', src: 1099, path: 'fractions', concept: C, line: "You've finished fractions practice!", heading: 'Equal parts, equal amounts.', home: 'F00',
    other: { label: 'Factors and Multiples', to: '001' } }));
})(window.ICM = window.ICM || {});
