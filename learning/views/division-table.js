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

  /* ---------- 032–035 worked example ---------- */
  function divIntro(o) {
    // phase: 'model' | 'transform' | 'array' | 'define'
    return {
      id: o.id, src: o.src, kind: 'explain', view: 'divide', group: o.group, concept: o.concept, path: 'main', line: o.line,
      build(ctx) {
        const d = ctx.data;
        if (o.phase === 'define') slab(ctx.root, 60, 4, 1070, 320); else slab(ctx.root, 230, 4, 730, o.phase === 'model' ? 200 : 340);
        if (o.phase !== 'define') {
          d.mul = eq([2, '×', 12, '=', 24], { size: 'md', state: 'right' }); d.mul.cubes[2].dataset.state = 'warm';
          centreAt(d.mul.el, 595, 40); ctx.root.append(d.mul.el);
        }
        if (o.phase !== 'model') {
          d.div = eq([24, '÷', 2, '=', 12], { size: 'md' });
          d.div.cubes[0].dataset.state = 'warm'; d.div.cubes[2].dataset.state = 'right';
          centreAt(d.div.el, 595, o.phase === 'define' ? 40 : 190); ctx.root.append(d.div.el);
          if (o.phase === 'transform') { d.div.cubes.forEach(c => c.classList.add('is-pending')); d.div.ops.forEach(x => (x.style.visibility = 'hidden')); }
        }
        if (o.phase === 'array') {
          const g = unitGroups(24, 12, { label: '24 units in two equal rows of 12' });
          // the two rows and the empty leftover box sit together, centred under the equations
          const rowWrap = h('div', { class: 'is-centred', style: 'position:absolute;display:flex;align-items:flex-start;justify-content:center;gap:calc(var(--u)*40)' });
          centreAt(rowWrap, 595, 362, 1000);
          g.wrap.style.position = 'relative'; g.wrap.style.flexDirection = 'column'; g.wrap.style.gap = 'calc(var(--u)*8)';
          g.wrap.style.visibility = 'hidden'; d.arr = g;
          const leftCol = h('div', { style: 'display:grid;justify-items:center;gap:calc(var(--u)*8)' });
          d.left = h('div', { class: 'ugroup', style: 'width:calc(var(--u)*120);height:calc(var(--u)*72);border-style:dashed;border-color:#ffda69aa', 'aria-hidden': 'true' });
          d.leftLabel = h('div', { class: 'ulabel', text: '0 left over' });
          d.left.style.visibility = 'hidden'; d.leftLabel.style.visibility = 'hidden';
          leftCol.append(d.left, d.leftLabel); rowWrap.append(g.wrap, leftCol); ctx.root.append(rowWrap);
          d.note = h('div', { class: 'note note--warm', text: '2 and 12 are factors of 24.' }); centreAt(d.note, 595, 486); d.note.style.visibility = 'hidden'; ctx.root.append(d.note);
        }
        if (o.phase === 'define') {
          d.nr = h('div', { class: 'note note--warm', text: 'No remainder' }); centreAt(d.nr, 595, 170); ctx.root.append(d.nr);
          d.def = h('div', { class: 'note', text: 'A factor of a positive whole number divides it with no remainder.' }); centreAt(d.def, 595, 250, 1100);
          d.def.style.visibility = 'hidden'; ctx.root.append(d.def);
        }
      },
      cues(ctx) {
        const d = ctx.data;
        if (o.phase === 'model') return [{ on: 'division', run: () => { motion.glow(d.mul.cubes[2]); motion.pulse(d.mul.el); } }];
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
  // three choices each, the correct quotient exactly once (10 kept for 24 ÷ 2, the brief's wrong example)
  const CHOICES = { '24:1': [1, 24, 25], '24:2': [10, 12, 14], '24:3': [6, 8, 9], '24:4': [5, 6, 8], '24:6': [4, 5, 6], '36:6': [5, 6, 7] };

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
      else if (phase === 'rem') rows.push(Object.assign(base, { q, r, right: 'pending', reveal: 'rem' }));
      else if (phase === 'nf') rows.push(Object.assign(base, { q, r, right: 'nf', reveal: 'nf' }));
    }
    return rows;
  }

  function buildTable(ctx, n, rows, o) {
    o = o || {};
    const d = ctx.data;
    // the table keeps its full height from the first row: divisors still to check wait as faint dashed rows
    const total = Math.max(rows.length, o.total || 6);
    slab(ctx.root, 0, -8, o.slabW || 868, Math.max(140, 66 + total * 66 + 12));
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
        eqs.classList.add('op', 'op--xs', 'is-claim'); eqs.style.width = 'auto';
        qEl = socket(ctx, { size: 'sm', value: sel, options: CHOICES[n + ':' + r.d] || [r.d, M.divmod(n, r.d).q], cols: 3, title: `${n} ÷ ${r.d} =`, label: `${n} divided by ${r.d} equals`,
          onPick: v => { store.setSelected(ctx.id, v); ctx.data.choice = v; ctx.refresh(); } });
        ctx.data.choice = sel;
        qwrap.append(qEl);
      } else if (r.predict) {
        qEl = ICM.cube('?', { size: 'sm', flat: true, state: 'socket' }); qEl.setAttribute('aria-label', 'not yet known'); qwrap.append(qEl);
      } else if (r.r) {
        qEl = h('span', { class: 'rem', text: `${r.q} r ${r.r}`, 'aria-label': `${r.q} remainder ${r.r}` }); qwrap.append(qEl);
      } else {
        qEl = ICM.cube(r.q, { size: 'sm', flat: true, state: r.active ? 'right' : 'idle' }); qwrap.append(qEl);
      }
      const right = h('div', { class: 'drow' + (r.active ? ' is-active' : ''), role: 'cell' });
      let pairEl = null, partner = null, pendEl = null, nfEl = null;
      if (r.right === 'pair' || r.right === 'pending') {
        pendEl = h('span', { class: 'pend', text: `${r.d} × ? = ${n}` });
        pairEl = h('span', { class: 'pair' }); const a = h('span', { class: 'opa', text: String(r.d) }); partner = h('span', { class: 'opb', text: String(r.q) });
        pairEl.append(a, ' × ', partner); pairEl.opA = a;
        if (r.right === 'pair') right.append(pairEl); else right.append(pendEl);
        if (r.right === 'pair' && (r.reveal === 'pair' || r.reveal === 'qpair')) { right.innerHTML = ''; right.append(pendEl, pairEl); pairEl.style.display = 'none'; }
      }
      if (r.right === 'nf') { nfEl = h('span', { class: 'nf', text: 'Not a factor' }); right.append(nfEl); if (r.reveal === 'nf') { right.prepend(pendEl = h('span', { class: 'pend', text: `${r.d} × ? = ${n}` })); nfEl.style.display = 'none'; } }
      t.append(left, right);
      if (r.reveal === 'q' || r.reveal === 'qpair') qEl.style.visibility = 'hidden';
      if (r.reveal === 'rem' || r.reveal === 'nf') { if (r.reveal === 'rem') qEl.style.visibility = 'hidden'; }
      return { r, left, right, qEl, pairEl, partner, pendEl, nfEl };
    });
    for (let k = rows.length; k < total; k++) t.append(h('div', { class: 'drow is-slot', 'aria-hidden': 'true' }), h('div', { class: 'drow is-slot', 'aria-hidden': 'true' }));
    ctx.root.append(t);
    d.table = t;
    return t;
  }

  /** settle quotient, then (optionally) carry a copy of it to the partner socket */
  function revealQ(row) { row.qEl.style.visibility = ''; motion.enter(row.qEl, 0, 320); motion.correct(row.qEl, 120); ICM.sfx.chime(); return ICM.scene.after(420); }
  function revealPair(row) {
    row.pendEl && (row.pendEl.style.display = 'none');
    row.pairEl.style.display = '';
    const ghost = ICM.cube(row.r.q, { size: 'xs', flat: true, state: 'right', decorative: true });
    return fx.transfer(row.qEl, row.partner, { duration: 540, ghost }).then(() => { row.right.classList.add('is-link'); ICM.sfx.bell(); });
  }

  function remPanel(ctx, n, d, show) {
    const { q, r } = M.divmod(n, d);
    const panel = h('div', { style: 'position:absolute' }); place(panel, 896, 14, 282, 440);
    slab(ctx.root, 884, -8, 306, 474);
    const g = unitGroups(n, d, { label: `${n} units: ${q} groups of ${d} and ${r} left over` });
    g.wrap.style.position = 'relative'; g.wrap.style.gap = 'calc(var(--u)*10)';
    panel.append(g.wrap);
    const lab = h('div', { class: 'ulabel', text: `${n} = ${d} × ${q} + ${r}` }); lab.style.marginTop = 'calc(var(--u)*16)';
    panel.append(lab);
    ctx.root.append(panel);
    const full = g.groups.filter(x => +x.dataset.k === d), last = g.groups.find(x => +x.dataset.k < d);
    if (show) { full.forEach(x => x.classList.add('is-on')); if (last) { last.classList.add('is-left'); last.querySelectorAll('.unit').forEach(u => u.classList.add('is-warm')); } }
    else lab.style.visibility = 'hidden';
    return { panel, g, full, last, lab };
  }

  /**
   * tablePage({ id, n, upto, phase, line, extra }) — phase per spec(); extra(ctx) adds panels/notes; cues derived from phase.
   */
  function tablePage(o) {
    const isQ = o.phase === 'ask';
    return {
      id: o.id, src: o.src, kind: isQ ? 'question' : 'explain', view: 'table', group: o.group, concept: o.concept, path: 'main', line: o.line, milestone: o.milestone,
      build(ctx) {
        buildTable(ctx, o.n, spec(o.n, o.upto, o.phase), o);
        const last = ctx.data.rowEls[ctx.data.rowEls.length - 1];
        ctx.data.last = last;
        if (isQ) { last.qEl.style.visibility = ctx.instant ? '' : 'hidden'; ctx.data.focus = last.qEl; if (ctx.retry) motion.retry(last.qEl); }
        if (o.phase === 'rem') ctx.data.rem = remPanel(ctx, o.n, o.upto, false);
        if (o.phase === 'nf') ctx.data.rem = remPanel(ctx, o.n, o.upto, true);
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
        if (o.phase === 'predict') cues.push({ on: String(o.upto), run: () => motion.enter(row.qEl) });
        if (o.phase === 'rem') {
          const R = d.rem;
          cues.push({ on: 'start', run: () => motion.fadeIn(R.g.wrap, 0, 300) });
          cues.push({ on: String(o.upto), run: () => R.full.forEach((g, i) => { g.classList.add('is-on'); motion.pulse(g, i * 110); }) });
          cues.push({ on: 'remainder', run: () => { if (R.last) { R.last.classList.add('is-left'); R.last.querySelectorAll('.unit').forEach(u => u.classList.add('is-warm')); motion.pulse(R.last); } } });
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
      next: o.next
    };
  }

  /** 041 template: a bad quotient. Never renders n ÷ d = wrong as a fact. */
  function quotientFail(o) {
    return {
      id: o.id, src: o.src, kind: 'feedback', view: 'table', group: o.group, concept: o.concept, path: 'main',
      line(ctx) { const a = ctx.data.att; return `Not quite! ${a.d} × ${a.choice} gives ${a.d * a.choice}.`; },
      build(ctx) {
        const origin = o.origins.includes(store.s.originQuestionId) ? store.s.originQuestionId : o.origins[0];
        const att = store.s.lastAttempt[origin] || o.sample;
        ctx.data.origin = origin; ctx.data.att = att;
        const rows = spec(att.n, att.d, 'ask');
        const last = rows[rows.length - 1]; delete last.ask; last.attempt = true;
        buildTable(ctx, att.n, rows.map(r => (r.attempt ? Object.assign({}, r, { q: att.choice }) : r)));
        const row = ctx.data.rowEls[ctx.data.rowEls.length - 1];
        row.qEl.dataset.state = 'selected';
        const eqs = row.left.querySelector('.eqsign'); eqs.classList.add('op', 'op--xs', 'is-claim'); eqs.style.width = 'auto';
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
      buttons(ctx) { return [{ id: 'retry', label: 'Try again', primary: true, run: () => ICM.engine.go(ctx.data.origin, { replace: true, retry: true }) }]; }
    };
  }

  /* ---------- the table's last steps (057–059, 071–072): one concept, one screen ----------
     The finished table stays. Its factor-pair rows light up (repeats and non-factors dim), each number of each pair flies
     into the factor row under the table, and a side card counts pairs and factors.
     row: 'tray' (where the factors will land) | 'pending' (collected on the cue) | 'filled' */
  function tableCollect(o) {
    const n = o.n, ps = M.pairs(n), fs = M.factors(n);
    return tablePage({ id: o.id, src: o.src, group: o.group, concept: o.concept, n, upto: o.upto || 6, phase: 'done', line: o.line, next: o.next, milestone: o.milestone,
      extra(ctx) {
        const d = ctx.data;
        d.pairRows = d.rowEls.filter(r => r.pairEl && r.r.d <= r.r.q);
        d.otherRows = d.rowEls.filter(r => !d.pairRows.includes(r));
        const lit = o.phase !== 'pairs' || ctx.instant;
        if (lit) { d.pairRows.forEach(r => r.right.classList.add('is-link')); d.otherRows.forEach(r => { r.left.classList.add('is-dim'); r.right.classList.add('is-dim'); }); }
        d.row = numRow({ head: `Factors of ${n}`, values: fs, count: `${fs.length} factors`, state: v => (o.accent === v ? 'warm' : 'idle') });
        place(d.row.el, 0, 478, 1186); ctx.root.append(d.row.el); d.fs = fs;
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
      id: o.id, src: o.src, kind: 'explain', view: 'collect', group: o.group, concept: o.concept, path: 'main', line: o.line, milestone: o.milestone,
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

  ICM.views = Object.assign(ICM.views || {}, { table: { tableCollect, divIntro, tablePage, quotientFail, pairsSummary, spec, unitGroups, remPanel, revealPair, CHOICES } });
})(window.ICM = window.ICM || {});
