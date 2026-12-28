/* Ice Cave Maths • check by division (032–035) and the Division | Factor pair table for 24 and 36 (036–072). */
(function (ICM) {
  'use strict';
  const V = ICM.v;
  const { h, place, centreAt, slab, eq, chip, socket, local, svgLayer, svgPath, numRow } = V;
  const M = ICM.math, store = ICM.store, motion = ICM.motion, fx = ICM.fx;
  const L = () => ICM.views.lists;

  /* ---------- unit grids ---------- */
  function unitGroups(n, size, o) {
    o = o || {};
    const wrap = h('div', { class: 'units', role: 'img', 'aria-label': o.label || `${n} units` });
    const groups = [];
    let left = n;
    while (left > 0) {
      const k = Math.min(size, left); left -= k;
      const g = h('div', { class: 'ugroup', style: `grid-template-columns: repeat(${o.cols || size}, auto)` });
      for (let i = 0; i < k; i++) g.append(h('div', { class: 'unit' }));
      g.dataset.k = k; groups.push(g); wrap.append(g);
    }
    return { wrap, groups };
  }

  /* ---------- 032–035 worked example ----------
     One spacing grid for the equation panel: the rows sit on a fixed pitch and the panel hugs them with equal padding on
     every side, so the equations are centred in both directions and land in the same place as the panel grows (032 → 034). */
  const EQ = { cube: 104, w: 528, padX: 72, padY: 48, gap: 40, top: 4 };
  EQ.row = k => EQ.top + EQ.padY + k * (EQ.cube + EQ.gap);          // top of row k (0, 1)
  EQ.h = rows => EQ.padY * 2 + rows * EQ.cube + (rows - 1) * EQ.gap; // panel height for n rows
  function divIntro(o) {
    // phase: 'model' | 'transform' | 'array' | 'define'
    return {
      id: o.id, src: o.src, kind: 'explain', view: 'divide', group: o.group, concept: o.concept, path: 'main', line: o.line,
      build(ctx) {
        const d = ctx.data;
        // 034: the equations move left and the cube rows sit in their own panel beside them (review Mockup 3), so nothing is on the ice
        const split = o.phase === 'array', ex = split ? 330 : 595;
        if (o.phase === 'define') slab(ctx.root, 60, 4, 1070, 320);
        else if (split) { slab(ctx.root, 30, EQ.top, 600, 410); }
        else { const w = EQ.w + EQ.padX * 2; slab(ctx.root, 595 - w / 2, EQ.top, w, EQ.h(o.phase === 'model' ? 1 : 2)); }
        if (o.phase !== 'define') {
          d.mul = eq([2, '×', 12, '=', 24], { size: 'md', state: 'right' }); d.mul.cubes[2].dataset.state = 'warm';
          centreAt(d.mul.el, ex, EQ.row(0)); ctx.root.append(d.mul.el); d.mul.el.dataset.carry = 'div-mul';
        }
        if (o.phase !== 'model') {
          d.div = eq([24, '÷', 2, '=', 12], { size: 'md' });
          d.div.cubes[0].dataset.state = 'warm'; d.div.cubes[2].dataset.state = 'right';
          centreAt(d.div.el, ex, o.phase === 'define' ? 40 : EQ.row(1)); ctx.root.append(d.div.el); d.div.el.dataset.carry = 'div-div';
          if (o.phase === 'transform') { d.div.cubes.forEach(c => c.classList.add('is-pending')); d.div.ops.forEach(x => (x.style.visibility = 'hidden')); }
        }
        if (split) {
          const side = slab(ctx.root, 650, 4, 510, 236); // hugs the cube rows and the leftover box
          if (!ctx.instant) ICM.anim(side, [{ opacity: 0, transform: 'translateX(30px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 120 });
          const g = unitGroups(24, 12, { label: '24 cubes in two equal rows of 12' });
          const col = h('div', { class: 'side', style: 'position:absolute' }); place(col, 666, 30, 478);
          col.append(h('div', { class: 'ulabel side__head', text: '24 cubes in rows of 12' }));
          g.wrap.style.position = 'relative'; g.wrap.style.flexDirection = 'column'; g.wrap.style.gap = 'calc(var(--u)*8)';
          g.wrap.style.visibility = 'hidden'; d.arr = g; col.append(g.wrap);
          d.left = h('div', { class: 'ugroup', style: 'width:calc(var(--u)*120);height:calc(var(--u)*56);border-style:dashed;border-color:#ffda69aa', 'aria-hidden': 'true' });
          d.leftLabel = h('div', { class: 'ulabel', text: '0 left over' });
          d.left.style.visibility = 'hidden'; d.leftLabel.style.visibility = 'hidden';
          col.append(h('div', { style: 'display:flex;align-items:center;gap:calc(var(--u)*16)' }, d.left, d.leftLabel));
          ctx.root.append(col);
          d.note = h('div', { class: 'note note--warm', text: '2 and 12 are factors of 24.' }); centreAt(d.note, ex, 330, 560); d.note.style.visibility = 'hidden'; ctx.root.append(d.note);
        }
        if (o.phase === 'define') {
          d.nr = h('div', { class: 'note note--warm', text: 'No remainder' }); centreAt(d.nr, 595, 170); ctx.root.append(d.nr);
          d.def = h('div', { class: 'note', text: 'A factor of a positive whole number divides it with no remainder.' }); centreAt(d.def, 595, 250, 1100);
          d.def.style.visibility = 'hidden'; ctx.root.append(d.def);
        }
      },
      cues(ctx) {
        const d = ctx.data;
        // the product is highlighted in yellow (review rule 4: yellow = highlight), the row gives one soft pulse
        if (o.phase === 'model') return [{ on: 'division', run: () => { motion.focus(d.mul.cubes[2]); motion.pulse(d.mul.el); } }];
        if (o.phase === 'transform') return [
          { on: '24', run: () => fx.transfer(d.mul.cubes[2], d.div.cubes[0], { duration: 520 }) },
          { on: 'divided', run: () => { d.div.ops[0].style.visibility = ''; motion.fadeIn(d.div.ops[0]); } },
          { on: '2', run: () => fx.transfer(d.mul.cubes[0], d.div.cubes[1], { duration: 520 }) },
          { on: '12', run: () => { d.div.ops[1].style.visibility = ''; motion.fadeIn(d.div.ops[1]); return fx.transfer(d.mul.cubes[1], d.div.cubes[2], { duration: 520 }); } }];
        if (o.phase === 'array') return [
          { on: 'no', run: () => { d.arr.wrap.style.visibility = ''; d.arr.groups.forEach((g, i) => { g.classList.add('is-on'); motion.enter(g, i * 160, 380); }); } },
          { on: 'remainder', run: () => {
              d.left.style.visibility = ''; d.leftLabel.style.visibility = '';
              // sweep the empty leftover area once
              ICM.anim(d.left, [{ background: '#ffda6900' }, { background: '#ffda6944', offset: .5 }, { background: '#ffda6900' }], { duration: 700 });
              motion.fadeIn(d.leftLabel, 200);
          } },
          { on: 'end', run: () => { d.note.style.visibility = ''; motion.enter(d.note, 100, 360); } }];
        if (o.phase === 'define') return [{ on: 'exactly', run: () => { d.def.style.visibility = ''; motion.enter(d.def, 0, 360); motion.pulse(d.nr, 100); } }];
        return [];
      },
      next: o.next
    };
  }

  /* ---------- the table ---------- */
  // three choices each: the answer, a near miss and a likely error (10 kept for 24 ÷ 2, the brief's wrong example).
  // The answer's position changes from item to item (review fix-first #5: it was the middle one in 12 of 13 pickers);
  // fixed orders, so a retry or Back shows the same tray.
  const CHOICES = {
    '24:1': [24, 25, 1], '24:2': [10, 14, 12], '24:3': [6, 9, 8], '24:4': [6, 8, 5], '24:6': [5, 4, 6],
    '36:1': [1, 36, 37], '36:2': [18, 16, 19], '36:3': [11, 9, 12], '36:4': [8, 9, 12], '36:6': [5, 7, 6] };

  function done(n, d) { const { q, r } = M.divmod(n, d); return r === 0 ? { d, q, right: 'pair' } : { d, q, r, right: 'nf' }; }
  /** rows shown on a page: earlier rows complete, the current row in its phase */
  function spec(n, upto, phase) {
    const rows = [];
    for (let d = 1; d <= upto; d++) {
      if (d < upto || phase === 'done') { rows.push(done(n, d)); continue; }
      const { q, r } = M.divmod(n, d);
      const base = { d, active: true };
      if (phase === 'ask') rows.push(Object.assign(base, { ask: true, right: 'pending' }));
      else if (phase === 'predict') rows.push(Object.assign(base, { predict: true, right: 'pending' }));
      else if (phase === 'q') rows.push(Object.assign(base, { q, right: 'pending', reveal: 'q' }));
      else if (phase === 'pair') rows.push(Object.assign(base, { q, right: 'pair', reveal: 'pair' }));
      else if (phase === 'qpair') rows.push(Object.assign(base, { q, right: 'pair', reveal: 'qpair' }));
      else if (phase === 'conf') rows.push(Object.assign(base, { q, right: 'pair', reveal: 'conf' }));
      else if (phase === 'rem') rows.push(Object.assign(base, { q, r, right: 'pending', reveal: 'rem' }));
      else if (phase === 'nf') rows.push(Object.assign(base, { q, r, right: 'nf', reveal: 'nf' }));
    }
    return rows;
  }

  /** rows on show for a table page: its own divisors, or the one row the first screen points at (upto 0) */
  const shownRows = upto => Math.max(1, upto || 0);
  const tableH = k => 66 + k * 66 + 12; // heading, k rows on a 66-unit pitch, bottom padding
  /* Placement (stage units, layout 'table'): the table and the cube panel side by side at one height, the number tray
     right under them, the three centred as one block between the caption and the foot of the stage. The panels never
     drop below MIN_H (a short table keeps the proportions of a full card, so the cube grid has room), and grow by a row
     at a time from there; the block re-centres as it grows (a 33-unit glide per row). */
  const STACK = { top: 166, bottom: 880, minH: 336, gap: 32, tray: 181 };
  const panelH = rows => Math.max(STACK.minH, tableH(rows));
  const panelTop = rows => STACK.top + (STACK.bottom - STACK.top - (panelH(rows) + STACK.gap + STACK.tray)) / 2;
  const SLAB_Y = -8; // the panels' top edge in work units
  const placing = rowsOf => ({ layout: 'table', frameTop: () => panelTop(rowsOf()) - SLAB_Y, trayTop: () => panelTop(rowsOf()) + panelH(rowsOf()) + STACK.gap });
  function buildTable(ctx, n, rows, o) {
    o = o || {};
    const d = ctx.data;
    // step by step: the table holds only the divisions checked so far and the one being checked; nothing waits ahead
    // of the learner. Arriving from the table's previous screen, the panel grows by the new row and the row slides in.
    const shown = Math.max(1, rows.length);
    const sl = slab(ctx.root, 0, SLAB_Y, o.slabW || 868, panelH(shown));
    d.tableSlab = sl; d.panelH = panelH(shown);
    const pp = ctx.fromId && ICM.pages[ctx.fromId];
    const before = pp && pp.view === 'table' && pp.n === n && pp.upto != null ? shownRows(pp.upto) : null;
    const grow = !ctx.instant && before != null && before < shown;
    if (grow && panelH(before) < panelH(shown)) ICM.anim(sl, [{ height: `calc(var(--u)*${panelH(before)})` }, { height: `calc(var(--u)*${panelH(shown)})` }], { duration: 380, easing: 'cubic-bezier(.2,.8,.25,1)' });
    const t = h('div', { class: 'dtable', role: 'table', 'aria-label': `Checking divisors of ${n}` });
    place(t, 24, 4);
    t.append(h('div', { class: 'dtable__h', role: 'columnheader', text: 'Division' }), h('div', { class: 'dtable__h', role: 'columnheader', text: 'Factor pair' }));
    d.rowEls = rows.map(r => {
      const left = h('div', { class: 'drow' + (r.active ? ' is-active' : ''), role: 'cell' });
      left.append(h('span', { class: 't-n', text: String(n) }), ' ÷ ', h('span', { class: 't-n', text: String(r.d) }), ' ');
      const eqs = h('span', { class: 'eqsign', text: '=' }); left.append(eqs, ' ');
      const qwrap = h('span', { class: 'q' }); left.append(qwrap);
      let qEl = null;
      if (r.ask) {
        const sel = store.getSelected(ctx.id, null);
        eqs.classList.add('op', 'op--xs'); eqs.style.width = 'auto';
        qEl = socket(ctx, { slot: true, value: sel, options: CHOICES[n + ':' + r.d] || [r.d, M.divmod(n, r.d).q], title: `${n} ÷ ${r.d} =`, label: `${n} divided by ${r.d} equals`, trayLabel: 'Pick the quotient',
          onPick: v => { store.setSelected(ctx.id, v); ctx.data.choice = v; ctx.refresh(); } });
        ctx.data.choice = sel;
        qwrap.append(qEl);
      } else if (r.predict) {
        qEl = h('span', { class: 'slot is-static', 'aria-label': 'not yet known' }, h('span', { class: 'slot__v', text: '?' })); qwrap.append(qEl);
      } else if (r.r) {
        qEl = h('span', { class: 'rem', text: `${r.q} r ${r.r}`, 'aria-label': `${r.q} remainder ${r.r}` }); qwrap.append(qEl);
      } else {
        // plain numbers inside the table (review rule 3): chips only where something is tapped
        qEl = h('span', { class: 'qv', 'data-state': r.attempt ? 'wrong' : r.active ? 'right' : 'idle', text: String(r.q) }); qwrap.append(qEl);
      }
      const right = h('div', { class: 'drow' + (r.active ? ' is-active' : ''), role: 'cell' });
      let pairEl = null, partner = null, pendEl = null, nfEl = null;
      if (r.right === 'pair' || r.right === 'pending') {
        pendEl = h('span', { class: 'pend', text: `${r.d} × ? = ${n}` });
        pairEl = h('span', { class: 'pair' }); const a = h('span', { class: 'opa', text: String(r.d) }); partner = h('span', { class: 'opb', text: String(r.q) });
        pairEl.append(a, ' × ', partner); pairEl.opA = a;
        if (r.right === 'pair') right.append(pairEl); else right.append(pendEl);
        if (r.right === 'pair' && (r.reveal === 'pair' || r.reveal === 'qpair' || r.reveal === 'conf')) { right.innerHTML = ''; right.append(pendEl, pairEl); pairEl.style.display = 'none'; }
      }
      if (r.right === 'nf') { nfEl = h('span', { class: 'nf', text: 'Not a factor' }); right.append(nfEl); if (r.reveal === 'nf') { right.prepend(pendEl = h('span', { class: 'pend', text: `${r.d} × ? = ${n}` })); nfEl.style.display = 'none'; } }
      t.append(left, right);
      if (r.reveal === 'q' || r.reveal === 'qpair') qEl.style.visibility = 'hidden';
      if (r.reveal === 'rem' || r.reveal === 'nf') { if (r.reveal === 'rem') qEl.style.visibility = 'hidden'; }
      return { r, left, right, qEl, pairEl, partner, pendEl, nfEl };
    });
    // the new row slides in as the panel opens for it (rows already checked stay still)
    if (grow) d.rowEls.slice(before).forEach((r, i) => { motion.enter(r.left, 140 + i * 60, 340); motion.enter(r.right, 200 + i * 60, 340); });
    if (grow) ICM.sfx.pop();
    ctx.root.append(t);
    d.table = t;
    return t;
  }

  /** settle quotient, then (optionally) carry a copy of it to the partner socket */
  function revealQ(row) { row.qEl.style.visibility = ''; row.qEl.dataset.state = 'right'; motion.enter(row.qEl, 0, 320); motion.pulse(row.qEl, 200); ICM.sfx.chime(); return ICM.scene.after(420); }
  function revealPair(row) {
    row.pendEl && (row.pendEl.style.display = 'none');
    row.pairEl.style.display = '';
    const ghost = h('span', { class: 'qv qv--ghost', 'data-state': 'right', text: String(row.r.q) });
    return fx.transfer(row.qEl, row.partner, { duration: 540, ghost }).then(() => { row.right.classList.add('is-link'); ICM.sfx.bell(); });
  }

  /* ---------- the cube model beside the table (review Mockup 3) ----------
     n cubes in rows of d for the row being checked; a remainder shows as coral cubes in a dashed row. The panel hugs
     the model. When the divisor changes, the cubes regroup (rows rise in one after another). */
  const SIDE = { x: 884, y: -8, w: 306 };
  function sideModel(ctx, n, d, o) {
    o = o || {};
    const block = !d;
    const { q, r } = block ? { q: 1, r: 0 } : M.divmod(n, d);
    const g = unitGroups(n, block ? n : d, { cols: block ? 6 : d, label: block ? `${n} cubes` : r ? `${n} cubes: ${q} rows of ${d} and ${r} left over` : `${n} cubes in ${q} rows of ${d}` });
    g.wrap.style.position = 'relative'; g.wrap.style.gap = `calc(var(--u)*${d >= 4 ? 8 : 6})`; g.wrap.style.justifyContent = 'center';
    g.wrap.classList.add('units--side');
    if (d === 1) g.wrap.classList.add('units--ones'); // rows of 1: a tidy block six across, not a ragged wrap
    const head = h('div', { class: 'ulabel side__head', text: block ? `${n} cubes` : `${n} cubes in rows of ${d}` });
    const lab = h('div', { class: 'ulabel side__eq', text: r ? `${n} = ${d} × ${q} + ${r}` : '' });
    const panel = h('div', { class: 'side', style: 'position:absolute' }, head, g.wrap, lab);
    place(panel, SIDE.x + 12, SIDE.y + 18, SIDE.w - 24);
    ctx.root.append(panel);
    const full = g.groups.filter(x => +x.dataset.k === (block ? n : d)), last = block ? null : g.groups.find(x => +x.dataset.k < d);
    // beside a table the two panels share one height: the table's, or the model's if that needs more (both then grow)
    const sl = slab(ctx.root, SIDE.x, SIDE.y, SIDE.w, 200); ctx.root.insertBefore(sl, panel);
    const fit = () => {
      const H = Math.max(Math.ceil(local(panel).h + 36), ctx.data.panelH || 0);
      sl.style.height = `calc(var(--u)*${H})`;
      if (ctx.data.tableSlab && H > ctx.data.panelH) ctx.data.tableSlab.style.height = `calc(var(--u)*${H})`;
    };
    fit(); requestAnimationFrame(fit);
    full.forEach(x => x.classList.add('is-on'));
    const showLeft = () => { if (last) { last.classList.add('is-left'); last.querySelectorAll('.unit').forEach(u => u.classList.add('is-rem')); } };
    if (o.rem === 'show') showLeft();
    if (o.rem === 'later') lab.style.visibility = 'hidden';
    if (!r) lab.remove();
    // regroup when the divisor is new to this screen: rows rise in one after another
    if (o.animate && !ctx.instant) g.groups.forEach((x, i) => motion.enter(x, 60 + i * 45, 300));
    return { panel, g, full, last, lab, showLeft, slab: sl };
  }
  /** the factor list's own panel strip under the table (review, screen 70: the list never sits on the ice) */
  function listSlab(ctx) {
    const sl = slab(ctx.root, 0, 470, 1190, 100);
    const prev = ctx.fromId && ICM.pages[ctx.fromId];
    if (!ctx.instant && !(prev && prev.withList && prev.group === ctx.page.group)) ICM.anim(sl, [{ opacity: 0, transform: 'translateY(-16px) scaleY(.6)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.25,1)' });
    return sl;
  }
  function remPanel(ctx, n, d, show) {
    const m = sideModel(ctx, n, d, { rem: show ? 'show' : 'later' });
    return m;
  }

  /**
   * tablePage({ id, n, upto, phase, line, extra }) — phase per spec(); extra(ctx) adds panels/notes; cues derived from phase.
   */
  function tablePage(o) {
    const isQ = o.phase === 'ask';
    return {
      id: o.id, src: o.src, kind: isQ ? 'question' : 'explain', view: 'table', frame: 'concept', group: o.group, concept: o.concept, path: 'main', line: o.line, milestone: o.milestone, n: o.n, upto: o.upto, withList: !!o.withList,
      ...placing(() => shownRows(o.upto)),
      build(ctx) {
        buildTable(ctx, o.n, spec(o.n, o.upto, o.phase), o);
        const last = ctx.data.rowEls[ctx.data.rowEls.length - 1];
        ctx.data.last = last;
        if (isQ) { last.qEl.style.visibility = ctx.instant ? '' : 'hidden'; ctx.data.focus = last.qEl; if (ctx.retry) motion.retry(last.qEl); }
        // the cube model for the row being checked (Mockup 3); it regroups only when the divisor changes
        const prev = ctx.fromId && ICM.pages[ctx.fromId];
        const newD = !prev || prev.view !== 'table' || prev.n !== o.n || prev.upto !== o.upto;
        if (o.phase === 'rem') ctx.data.rem = sideModel(ctx, o.n, o.upto, { rem: 'later', animate: newD });
        else if (o.phase === 'nf') ctx.data.rem = sideModel(ctx, o.n, o.upto, { rem: 'show' });
        else if (o.side !== false && o.upto && ['ask', 'q', 'pair', 'qpair', 'conf'].includes(o.phase)) ctx.data.model = sideModel(ctx, o.n, o.upto, { animate: newD });
        else if (o.side !== false && (o.phase === 'predict' || (o.phase === 'done' && !o.upto))) ctx.data.model = sideModel(ctx, o.n, 0, { animate: newD });
        if (o.extra) o.extra(ctx);
      },
      cues(ctx) {
        const d = ctx.data, row = d.last;
        const cues = [];
        if (isQ) cues.push({ on: 'end', run: () => { row.qEl.style.visibility = ''; ctx.retry ? motion.retry(row.qEl) : motion.enter(row.qEl); } });
        if (o.phase === 'q') cues.push({ on: String(row.r.q), run: () => revealQ(row) });
        if (o.phase === 'pair') cues.push({ on: String(row.r.q), run: () => revealPair(row) });
        if (o.phase === 'qpair') {
          const toks = ICM.math.tokenize(o.line);
          // quotient on the last spoken number, partner as the line completes
          cues.push({ on: toks.length - 1, run: () => revealQ(row) });
          cues.push({ on: 'end', run: () => revealPair(row) });
        }
        if (o.phase === 'conf') {
          // the learner's own answer turns green, then the pair grows out of it
          cues.push({ on: 'start', run: () => { row.qEl.dataset.state = 'right'; motion.pulse(row.qEl); ICM.sfx.bell(); ctx.cheer(); } });
          cues.push({ on: 'factor', run: () => revealPair(row) });
        }
        if (o.phase === 'predict') cues.push({ on: String(o.upto), run: () => motion.enter(row.qEl) });
        if (o.phase === 'rem') {
          const R = d.rem;
          cues.push({ on: 'start', run: () => motion.fadeIn(R.g.wrap, 0, 300) });
          cues.push({ on: String(o.upto), run: () => R.full.forEach((g, i) => { g.classList.add('is-on'); motion.pulse(g, i * 110); }) });
          cues.push({ on: 'remainder', run: () => { if (R.last) { R.showLeft(); motion.pulse(R.last); ICM.anim(R.last, [{ transform: 'none' }, { transform: 'translateX(-4px)', offset: .25 }, { transform: 'translateX(4px)', offset: .6 }, { transform: 'none' }], { duration: 420, delay: 380 }); } } });
          cues.push({ on: 'end', run: () => { row.qEl.style.visibility = ''; motion.enter(row.qEl); R.lab.style.visibility = ''; motion.fadeIn(R.lab, 120); } });
        }
        if (o.phase === 'nf') cues.push({ on: 'not', run: () => { row.pendEl && (row.pendEl.style.display = 'none'); row.nfEl.style.display = ''; motion.enter(row.nfEl, 0, 320); if (d.rem.last) motion.pulse(d.rem.last, 200); } });
        if (o.cues) cues.push(...o.cues(ctx));
        return cues;
      },
      buttons: isQ ? (ctx) => [{ id: 'check', label: 'Check', primary: true, enabled: ctx.data.choice != null, run: () => {
        const c = ctx.data.choice, n = o.n, dv = o.upto;
        const ok = c * dv === n;
        store.recordAttempt(o.id, c, ok);
        if (!ok) { store.s.lastAttempt[o.id] = { d: dv, choice: c, n }; store.s.originQuestionId = o.id; store.save(); ICM.engine.go(o.fail); return; }
        store.complete(o.id); ICM.engine.go(o.success);
      } }] : undefined,
      solve: isQ ? () => { store.setSelected(o.id, o.n / o.upto); store.complete(o.id); return o.success; } : undefined,
      next: o.next
    };
  }

  /** 041 template: a bad quotient. Never renders n ÷ d = wrong as a fact. */
  function quotientFail(o) {
    return {
      id: o.id, src: o.src, kind: 'feedback', view: 'table', frame: 'concept', group: o.group, concept: o.concept, path: 'main',
      // placed like the question it answers (its rows are that question's rows)
      ...placing(() => { const origin = o.origins.includes(store.s.originQuestionId) ? store.s.originQuestionId : o.origins[0]; return shownRows((store.s.lastAttempt[origin] || o.sample).d); }),
      line(ctx) { const a = ctx.data.att; return `Not quite! ${a.d} × ${a.choice} gives ${a.d * a.choice}.`; },
      build(ctx) {
        const origin = o.origins.includes(store.s.originQuestionId) ? store.s.originQuestionId : o.origins[0];
        const att = store.s.lastAttempt[origin] || o.sample;
        ctx.data.origin = origin; ctx.data.att = att;
        // two-tries rule: a second wrong try shows the quotient, then Next
        ctx.data.reveal = store.wrongCount(origin) >= 2;
        const rows = spec(att.n, att.d, 'ask');
        const last = rows[rows.length - 1]; delete last.ask; last.attempt = true;
        buildTable(ctx, att.n, rows.map(r => (r.attempt ? Object.assign({}, r, { q: att.choice }) : r)));
        ctx.data.model = sideModel(ctx, att.n, att.d, {});
        const row = ctx.data.rowEls[ctx.data.rowEls.length - 1];
        const eqs = row.left.querySelector('.eqsign'); eqs.classList.add('op', 'op--xs'); eqs.style.width = 'auto';
        // the proof on the right: d × choice = product ≠ n
        row.right.innerHTML = '';
        const proof = h('span', { 'aria-label': `${att.d} times ${att.choice} equals ${att.d * att.choice}, which does not equal ${att.n}` });
        const p1 = h('span', { text: `${att.d} × ${att.choice} = ` }), pp = h('span', { class: 'rem', text: String(att.d * att.choice) }), pn = h('span', { class: 'nf', text: ' ≠ ' }), pt = h('span', { class: 'rem', text: String(att.n) });
        proof.append(p1, pp, pn, pt); row.right.append(proof);
        [pp, pn, pt].forEach(x => (x.style.visibility = 'hidden'));
        Object.assign(ctx.data, { row, pp, pn, pt });
      },
      cues(ctx) {
        const d = ctx.data;
        return [
          { on: String(d.att.d), run: () => motion.focus(d.row.qEl) },
          { on: String(d.att.d * d.att.choice), run: () => { d.pp.style.visibility = ''; motion.enter(d.pp, 0, 300); } },
          { on: 'end', run: () => { d.pn.style.visibility = ''; d.pt.style.visibility = ''; motion.fadeIn(d.pn); motion.focus(d.row.qEl, false);
              return ICM.scene.after(480).then(alive => alive && fx.fracture(d.row.qEl, { seed: 41 })); } }];
      },
      ready(ctx) { if (ctx.data.reveal && !ctx.data.revealed) showQuotient(ctx); },
      buttons(ctx) {
        if (ctx.data.reveal) return [{ id: 'next', label: 'Next', primary: true, enabled: !!ctx.data.revealed, run: () => ICM.engine.solve(ctx.data.origin) }];
        // Try again clears the slot: the learner chooses again rather than resubmitting the same number
        return [{ id: 'retry', label: 'Try again', primary: true, run: () => { store.clearSelected(ctx.data.origin); ICM.engine.go(ctx.data.origin, { replace: true, retry: true }); } }];
      }
    };
  }
  /** second wrong try: the true quotient takes the slot and the pair is checked by multiplication */
  function showQuotient(ctx) {
    const d = ctx.data, { n, d: dv } = d.att, q = n / dv;
    ctx.say(`${n} divided by ${dv} equals ${q}, because ${dv} × ${q} = ${n}.`, [
      { on: String(q), run: () => {
          const nq = h('span', { class: 'qv', 'data-state': 'right', text: String(q) });
          d.row.qEl.replaceWith(nq); d.row.qEl = nq; motion.enter(nq, 0, 360);
      } },
      { on: 'because', run: () => {
          d.row.right.innerHTML = '';
          const pr = h('span', { class: 'pair', 'aria-label': `${dv} times ${q} equals ${n}`, text: `${dv} × ${q} = ${n}` });
          d.row.right.append(pr); d.row.right.classList.add('is-link'); motion.enter(pr, 0, 360); ICM.sfx.bell(); ctx.cheer();
      } }
    ]).then(() => { d.revealed = true; ctx.refresh(); });
  }

  /* ---------- the table's last steps (057–059, 071–072): one concept, one screen ----------
     The finished table stays. Its factor-pair rows light up (repeats and non-factors dim), each number of each pair flies
     into the factor row under the table, and a side card counts pairs and factors.
     row: 'tray' (where the factors will land) | 'pending' (collected on the cue) | 'filled' */
  function tableCollect(o) {
    const n = o.n, ps = M.pairs(n), fs = M.factors(n);
    return tablePage({ id: o.id, src: o.src, group: o.group, concept: o.concept, n, upto: o.upto || 6, phase: 'done', line: o.line, next: o.next, milestone: o.milestone, withList: true,
      extra(ctx) {
        const d = ctx.data;
        d.pairRows = d.rowEls.filter(r => r.pairEl && r.r.d <= r.r.q);
        d.otherRows = d.rowEls.filter(r => !d.pairRows.includes(r));
        const lit = o.phase !== 'pairs' || ctx.instant;
        if (lit) { d.pairRows.forEach(r => r.right.classList.add('is-link')); d.otherRows.forEach(r => { r.left.classList.add('is-dim'); r.right.classList.add('is-dim'); }); }
        // one colour for factor lists everywhere (review rule 4): green; a square's twin factor keeps a gold highlight
        listSlab(ctx);
        d.row = numRow({ head: `Factors of ${n}`, values: fs, count: `${fs.length} factors`, state: v => (o.accent === v ? 'warm' : 'right') });
        place(d.row.el, 0, 481, 1158); ctx.root.append(d.row.el); d.fs = fs; // the count keeps clear of the strip's edge
        d.row.count.style.visibility = o.phase === 'factors' && ctx.instant ? '' : 'hidden';
        if (o.row === 'tray') {
          d.row.cubes.forEach(c => (c.style.visibility = 'hidden'));
          const tray = h('div', { class: 'collect-slot', 'aria-hidden': 'true' }); ctx.root.insertBefore(tray, d.row.el);
          requestAnimationFrame(() => { const r = local(d.row.cells); place(tray, r.x - 12, r.y - 7, r.w + 24); }); // once the row has laid out
        }
        if (o.row === 'pending') d.row.cubes.forEach(c => c.classList.add('is-pending'));
        if (o.phase === 'factors') {
          // the count, on a card beside the table
          slab(ctx.root, 884, -8, 306, 474);
          const card = h('div', { class: 'sumcard', role: 'note' });
          card.append(h('div', { class: 'sumcard__big', text: `${ps.length} pairs` }), h('div', { class: 'sumcard__arrow', 'aria-hidden': 'true', text: '↓' }), h('div', { class: 'sumcard__big sumcard__big--warm', text: `${fs.length} factors` }));
          if (o.note) card.append(h('div', { class: 'sumcard__note', text: o.note }));
          place(card, 896, 40, 282); ctx.root.append(card); d.card = card;
          if (!ctx.instant) card.style.visibility = 'hidden';
        }
      },
      cues: ctx => {
        const d = ctx.data;
        if (o.phase === 'pairs') return [{ on: o.cue, run: () => {
          d.otherRows.forEach(r => { r.left.classList.add('is-dim'); r.right.classList.add('is-dim'); });
          d.pairRows.forEach((r, i) => ICM.scene.after(140 * i, () => { r.right.classList.add('is-link'); motion.pulse(r.right); }));
          return ICM.scene.after(140 * d.pairRows.length + 200);
        } }];
        if (o.phase === 'collect') return [{ on: o.cue, run: () => {
          // both numbers of every pair fly into the row; a square's twin numbers land on one cube
          const jobs = []; let i = 0;
          d.pairRows.forEach(r => [r.pairEl.opA, r.partner].forEach(sp => {
            const v = +sp.textContent, dst = d.row.cubes[d.fs.indexOf(v)];
            jobs.push(fx.transfer(sp, dst, { duration: 540, delay: 90 * i++, ghost: ICM.cube(v, { size: 'xs', flat: true, decorative: true }), sound: i === 1, settle: true }));
          }));
          return Promise.all(jobs).then(() => ICM.sfx.chime());
        } }];
        if (o.phase === 'factors') return [{ on: o.cue, run: () => {
          d.row.cubes.forEach((c, i) => motion.pulse(c, i * 70));
          d.row.count.style.visibility = ''; motion.enter(d.row.count, d.row.cubes.length * 70, 340);
          d.card.style.visibility = ''; motion.enter(d.card, 200, 380);
          if (o.accent) motion.glow(d.row.cubes[d.fs.indexOf(o.accent)]);
        } }];
        return [];
      } });
  }

  /* ---------- pairs summary and collection (057–059, 071–072) ---------- */
  function pairsSummary(o) {
    // phase: 'pairs' | 'collect' | 'factors'
    return {
      id: o.id, src: o.src, kind: 'explain', view: 'collect', frame: 'concept', group: o.group, concept: o.concept, path: 'main', line: o.line, milestone: o.milestone,
      build(ctx) {
        const d = ctx.data, n = o.n;
        const ps = M.pairs(n), fs = M.factors(n);
        slab(ctx.root, 10, 0, 1176, o.phase === 'pairs' ? 230 : 400);
        if (o.phase !== 'factors') {
          const head = h('div', { class: 'note', text: `Factor pairs of ${n}`, style: 'font-size:calc(var(--u)*34)' }); centreAt(head, 595, 18); ctx.root.append(head);
          const rowEl = h('div', { class: 'eq', style: 'gap:calc(var(--u)*20)' });
          d.chips = ps.map(([a, b]) => { const c = chip('', { label: `${a} times ${b}`, state: 'right' }); c.innerHTML = `<span class="opn" data-v="${a}">${a}</span><span aria-hidden="true">×</span><span class="opn" data-v="${b}">${b}</span>`; rowEl.append(c); return c; });
          centreAt(rowEl, 595, 90, 1100); ctx.root.append(rowEl);
        }
        if (o.phase !== 'pairs') {
          const top = o.phase === 'factors' ? 60 : 230;
          d.row = numRow({ head: `Factors of ${n}`, values: fs, count: o.phase === 'factors' ? `${fs.length} factors` : '', state: v => (o.accent === v ? 'warm' : 'idle') });
          place(d.row.el, 20, top, 1150); ctx.root.append(d.row.el);
          d.fs = fs;
          if (o.phase === 'collect') d.row.cubes.forEach(c => c.classList.add('is-pending'));
          if (o.phase === 'factors') { d.row.count.style.visibility = 'hidden'; if (o.note) { d.note = h('div', { class: 'note note--soft', text: o.note }); centreAt(d.note, 595, 200, 1100); d.note.style.visibility = 'hidden'; ctx.root.append(d.note); } }
        }
      },
      cues(ctx) {
        const d = ctx.data;
        if (o.phase === 'pairs') return [{ on: o.cue || 'pairs', run: () => d.chips.forEach((c, i) => motion.pulse(c, i * 140)) }];
        if (o.phase === 'collect') return [{ on: o.cue || 'collect', run: () => {
          // keep the source pairs until the last landing; repeated values land on one socket
          const jobs = []; let i = 0;
          d.chips.forEach(c => c.querySelectorAll('.opn').forEach(sp => {
            const v = +sp.dataset.v, dst = d.row.cubes[d.fs.indexOf(v)];
            jobs.push(fx.transfer(sp, dst, { duration: 540, delay: 90 * i++, ghost: ICM.cube(v, { size: 'xs', flat: true, decorative: true }), sound: i === 1, settle: true }));
          }));
          return Promise.all(jobs).then(() => ICM.sfx.chime());
        } }];
        if (o.phase === 'factors') return [{ on: o.cue || 'factors', run: () => {
          d.row.cubes.forEach((c, i) => motion.pulse(c, i * 70));
          d.row.count.style.visibility = ''; motion.enter(d.row.count, d.row.cubes.length * 70, 340);
          if (d.note) { d.note.style.visibility = ''; motion.fadeIn(d.note, 300); }
          if (o.accent) { const six = d.row.cubes[d.fs.indexOf(o.accent)]; motion.glow(six); }
        } }];
        return [];
      },
      next: o.next
    };
  }

  ICM.views = Object.assign(ICM.views || {}, { table: { tableCollect, divIntro, tablePage, quotientFail, pairsSummary, spec, unitGroups, remPanel, sideModel, listSlab, revealPair, CHOICES } });
})(window.ICM = window.ICM || {});
