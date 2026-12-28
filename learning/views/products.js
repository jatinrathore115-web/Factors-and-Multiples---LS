/* Ice Cave Maths • building positive multiples (088–116): one panel (review Mockup 5).
   Each product row keeps its own equal groups beside it ("6 × 3 =" next to three groups of 6), earlier rows stay visible
   above the active one, a side column on the right holds the number line, the statements and the guide's 6, and the
   list of multiples grows inside the same panel under a divider. Products are purple throughout; yellow only marks the
   newest one (review rule 4). */
(function (ICM) {
  'use strict';
  const V = ICM.v;
  const { h, place, centreAt, slab, socket, local, svgLayer, svgPath, numRow } = V;
  const M = ICM.math, store = ICM.store, motion = ICM.motion, fx = ICM.fx;
  // the answer's position changes from item to item (review fix-first #5); fixed orders, stable on retry and Back
  const CHOICES = { '6:3': [16, 24, 18], '6:4': [24, 28, 22], '6:5': [36, 30, 25], '8:1': [8, 9, 1], '8:2': [18, 16, 14], '8:3': [32, 22, 24], '8:4': [32, 36, 28] };

  /* ---------- geometry (work units) ---------- */
  const ROWH = 76, ROW_Y = k => 12 + (k - 1) * ROWH;
  const TOTAL = base => (base === 8 ? 4 : 5);
  const LIST_Y = base => ROW_Y(TOTAL(base) + 1) + 10;          // under the finished rows and a divider
  const TILE_X = 352;                                           // equal groups start here, beside the equation
  const SIDE = { x: 918, w: 250 };                              // the side column: number line, statements, the 6
  const sideCx = SIDE.x + SIDE.w / 2;
  const PANEL_TOP = -6;

  /**
   * The panel hugs what is on it (review rule 2, screens 90–99 and 107–115): the rows shown so far, the side column's
   * number line or note when there is one (o.side: the lowest point it reaches), and the list once it forms (o.list).
   * It grows smoothly from the previous screen of the same run, so each new row arrives in a panel that makes room.
   */
  function panel(ctx, base, n, o) {
    o = o || {};
    const rowsBottom = ROW_Y(n) + 70 + 18;
    // with the list: room under it for the "+ 6" hops that 105 draws there (the list of 8 has no hops)
    const bottom = o.list ? LIST_Y(base) + (base === 6 ? 158 : 112) : Math.max(rowsBottom, o.side || 0);
    const hh = bottom - PANEL_TOP;
    const sl = slab(ctx.root, 0, PANEL_TOP, 1190, hh);
    const prev = ctx.fromId && ICM.pages[ctx.fromId];
    if (!ctx.instant && prev && prev !== ctx.page && prev.view === 'products' && prev.slabH && Math.abs(prev.slabH - hh) > 2)
      ICM.anim(sl, [{ height: `calc(var(--u)*${prev.slabH})` }, { height: `calc(var(--u)*${hh})` }], { duration: 480, easing: 'cubic-bezier(.3,0,.2,1)' });
    ctx.page.slabH = hh;
    if (o.list) { const dv = h('div', { class: 'pdivider', 'aria-hidden': 'true' }); place(dv, 24, LIST_Y(base) - 14, 1142); ctx.root.append(dv); }
    return sl;
  }
  // the side column's lowest point for a number line level with row k (with its sum or a two-line note under it)
  const hopBottom = k => Math.max(96, ROW_Y(k) + 46) + 140;

  /* k equal groups of `base` tiles, beside row k */
  function tiles(base, k, o) {
    o = o || {};
    const cols = base === 8 ? 4 : 3;
    const wrap = h('div', { class: 'ptiles', role: 'img', 'aria-label': `${k} ${k === 1 ? 'group' : 'groups'} of ${base}` });
    const groups = [];
    for (let g = 0; g < k; g++) {
      const el = h('div', { class: 'pgroup', style: `grid-template-columns:repeat(${cols},auto)` });
      for (let i = 0; i < base; i++) el.append(h('span', { class: 'ptile' }));
      wrap.append(el); groups.push(el);
    }
    return { wrap, groups };
  }

  /* product rows; returns row objects { el, lhs, b, res, k, tiles, hl } */
  function productRows(ctx, base, upto, o) {
    o = o || {};
    panel(ctx, base, upto, { list: o.list, side: o.side });
    const rows = [];
    for (let k = 1; k <= upto; k++) {
      const newest = k === upto && o.highlight !== false;
      let hl = null;
      if (newest) { hl = h('div', { class: 'prow-hl' + (o.ask ? ' is-ask' : ''), 'aria-hidden': 'true' }); place(hl, 18, ROW_Y(k) - 1, 884, 70); ctx.root.append(hl); }
      const el = h('div', { class: 'eqtext prow', role: 'group', 'aria-label': `${base} times ${k}` });
      const b = h('span', { text: String(base) }), lhs = h('span', {}, b, ` × ${k} =`); el.append(lhs);
      let res;
      if (o.ask && k === upto) {
        const sel = store.getSelected(ctx.id, null); ctx.data.choice = sel;
        res = socket(ctx, { size: 'sm', value: sel, options: CHOICES[base + ':' + k] || [base * k], title: `${base} × ${k} =`, label: `${base} times ${k} equals`, trayLabel: 'Pick the product',
          onPick: v => { store.setSelected(ctx.id, v); ctx.data.choice = v; ctx.refresh(); } });
        res.style.setProperty('--s', 'calc(var(--u)*68)');
      } else if (o.attempt != null && k === upto) {
        res = ICM.cube(o.attempt, { size: 'xs', flat: true, state: 'attempt' }); res.style.setProperty('--s', 'calc(var(--u)*68)');
      } else {
        res = ICM.cube(base * k, { size: 'xs', flat: true, state: 'lilac' }); res.style.setProperty('--s', 'calc(var(--u)*68)');
      }
      el.append(res);
      place(el, 40, ROW_Y(k), 300); ctx.root.append(el);
      const t = tiles(base, o.tilesFor ? o.tilesFor(k) : k);
      place(t.wrap, TILE_X, ROW_Y(k) + 3); ctx.root.append(t.wrap);
      rows.push({ el, lhs, b, res, k, tiles: t, hl });
    }
    return rows;
  }

  /* the multiples list inside the panel, under the finished rows (100 / 116 collect it; the panel grows to hold it) */
  function listRow(ctx, base, values, o) {
    o = o || {};
    const r = numRow({ head: `Positive multiples of ${base}`, values, ellipsis: o.ellipsis !== false, state: () => 'lilac' });
    r.el.classList.add('nrow--above');
    place(r.el, 0, LIST_Y(base) - 4, 1186); ctx.root.append(r.el);
    return r;
  }

  /* a number-line hop in the side column, level with row k: from `from` by +step (endpoint hidden for a hint) */
  function hopPanel(ctx, from, step, k, hideEnd) {
    const svg = svgLayer(ctx.root, 3);
    const x0 = SIDE.x + 22, x1 = SIDE.x + SIDE.w - 22, y = Math.max(96, ROW_Y(k) + 46);
    svgPath(svg, `M${x0 - 14} ${y} L${x1 + 14} ${y}`, '#e8fcff', 4);
    svgPath(svg, `M${x0} ${y - 12} L${x0} ${y + 12} M${x1} ${y - 12} L${x1} ${y + 12}`, '#e8fcff', 4);
    const hop = svgPath(svg, `M${x0} ${y - 14} Q${(x0 + x1) / 2} ${y - 96} ${x1} ${y - 14}`, '#FFDA69', 5);
    const lab0 = h('div', { class: 'note hoplab', text: String(from) }); centreAt(lab0, x0, y + 16, 110);
    const lab1 = h('div', { class: 'note note--warm hoplab', text: hideEnd ? '?' : String(from + step) }); centreAt(lab1, x1, y + 16, 110);
    const plus = h('div', { class: 'note note--warm hoplab', text: `+ ${step}` }); centreAt(plus, (x0 + x1) / 2, y - 100, 140);
    const sum = h('div', { class: 'note hopsum', text: `${from} + ${step} = ${hideEnd ? '?' : from + step}` }); centreAt(sum, sideCx, y + 62, SIDE.w);
    ctx.root.append(lab0, lab1, plus, sum);
    [hop, plus, lab1, sum].forEach(x => (x.style.visibility = 'hidden'));
    return { hop, plus, lab0, lab1, sum, y, play() {
      hop.style.visibility = ''; plus.style.visibility = ''; lab1.style.visibility = ''; sum.style.visibility = '';
      fx.draw(hop, { duration: 520 }); motion.fadeIn(plus, 260); motion.enter(lab1, 480, 300); motion.fadeIn(sum, 600); ICM.sfx.slide(); return ICM.scene.after(640); } };
  }

  /* the newest product: purple, with a yellow highlight (never green: green means factor or correct) */
  function markNewest(res) { res.dataset.state = 'lilac'; motion.glow(res); motion.pulse(res, 60); }

  /** groups of the newest row arrive: copies of the row above slide down, then one more group pops in ("add 6 more") */
  function growTiles(ctx, rows, k) {
    const cur = rows[k - 1], above = rows[k - 2];
    cur.tiles.groups.forEach(g => (g.style.visibility = 'hidden'));
    const jobs = [];
    if (above) above.tiles.groups.forEach((g, i) => { const dst = cur.tiles.groups[i]; jobs.push(fx.transfer(g, dst, { duration: 460, delay: i * 70, lift: .15, sound: i === 0 }).then(() => { dst.style.visibility = ''; })); });
    const last = cur.tiles.groups[k - 1];
    return Promise.all(jobs).then(() => ICM.scene.after(60)).then(alive => {
      if (!alive) return;
      last.style.visibility = ''; motion.enter(last, 0, 380); last.classList.add('is-new'); ICM.sfx.pop();
    });
  }

  /**
   * prodPage: { id, base, upto, phase:'show'|'ask'|'confirm'|'products', line, hop, note }
   */
  function prodPage(o) {
    const isQ = o.phase === 'ask';
    return {
      id: o.id, src: o.src, kind: isQ ? 'question' : 'explain', view: 'products', frame: 'concept', group: o.group, concept: o.concept, path: 'main', line: o.line, milestone: o.milestone,
      build(ctx) {
        const d = ctx.data;
        const hasHop = !!(o.hop && o.upto > 1);
        d.rows = productRows(ctx, o.base, o.upto, { ask: isQ, highlight: o.phase !== 'products', side: hasHop ? hopBottom(o.upto) : (o.note ? 140 : 0) });
        d.last = d.rows[d.rows.length - 1];
        if (o.phase === 'show') { d.last.res.style.visibility = 'hidden'; if (!ctx.instant) d.last.tiles.groups.forEach(g => (g.style.visibility = 'hidden')); }
        if (o.phase === 'confirm') { if (!ctx.instant) d.last.res.style.visibility = 'hidden'; }
        if (isQ) { d.last.res.style.visibility = ctx.instant ? '' : 'hidden'; d.focus = d.last.res; }
        if (hasHop) d.hopP = hopPanel(ctx, o.base * (o.upto - 1), o.base, o.upto, false);
        if (o.note) {
          // the storyboard note replaces the hop's own sum (no repeat): "16 + 8 = 24" over "and 8 × 3 = 24"
          if (d.hopP) d.hopP.sum.classList.add('is-gone');
          d.note = h('div', { class: 'note note--warm sidenote', text: o.note.replace(' and ', '\nand ') });
          centreAt(d.note, sideCx, (d.hopP ? d.hopP.y + 58 : 40), SIDE.w); d.note.style.visibility = 'hidden'; ctx.root.append(d.note);
        }
      },
      cues(ctx) {
        const d = ctx.data, cues = [];
        const product = String(o.base * o.upto);
        if (isQ) cues.push({ on: 'end', run: () => { d.last.res.style.visibility = ''; ctx.retry ? motion.retry(d.last.res) : motion.enter(d.last.res); } });
        if (o.phase === 'show') cues.push({ on: 'multiplied', run: () => growTiles(ctx, d.rows, o.upto) });
        if (o.phase === 'show' || o.phase === 'confirm') {
          if (d.hopP) cues.push({ on: 'start', run: () => { motion.glow(d.rows[d.rows.length - 2].res); return d.hopP.play(); } });
          cues.push({ on: product, run: () => {
            d.last.res.style.visibility = ''; motion.enter(d.last.res, 0, 320); markNewest(d.last.res);
            d.last.tiles.groups.forEach((g, i) => { g.style.visibility = ''; motion.pulse(g, 120 + i * 70); });
            ICM.sfx.chime();
          } });
          if (d.note) cues.push({ on: 'end', run: () => { d.note.style.visibility = ''; motion.enter(d.note, 0, 340); } });
        }
        if (o.phase === 'products') cues.push({ on: 'products', run: () => d.rows.forEach((r, i) => { motion.glow(r.res); motion.pulse(r.res, i * 120); }) });
        return cues;
      },
      buttons: isQ ? (ctx) => [{ id: 'check', label: 'Check', primary: true, enabled: ctx.data.choice != null, run: () => {
        const c = ctx.data.choice, ok = c === o.base * o.upto;
        store.recordAttempt(o.id, c, ok);
        if (!ok) { store.s.lastAttempt[o.id] = { base: o.base, k: o.upto, choice: c }; store.s.originQuestionId = o.id; store.save(); ICM.engine.go(o.fail); return; }
        store.complete(o.id); ICM.engine.go(o.success);
      } }] : undefined,
      solve: isQ ? () => { store.setSelected(o.id, o.base * o.upto); store.complete(o.id); return o.success; } : undefined,
      next: o.next
    };
  }

  /** 093 / 112 template: hint by adding the base to the previous product (endpoint hidden) */
  function productHint(o) {
    return {
      id: o.id, src: o.src, kind: 'feedback', view: 'products', frame: 'concept', group: o.group, concept: o.concept, path: 'main',
      line(ctx) { const a = ctx.data.att; return a.k === 1 ? `Not quite! Think of one group of ${a.base}.` : `Not quite! Add ${a.base} to ${a.base * (a.k - 1)}.`; },
      build(ctx) {
        const origin = o.origins.includes(store.s.originQuestionId) ? store.s.originQuestionId : o.origins[0];
        const att = store.s.lastAttempt[origin] || o.sample;
        Object.assign(ctx.data, { origin, att, reveal: store.wrongCount(origin) >= 2 });
        ctx.data.rows = productRows(ctx, att.base, att.k, { attempt: att.choice, side: att.k > 1 ? hopBottom(att.k) : 0 });
        ctx.data.wrong = ctx.data.rows[ctx.data.rows.length - 1].res;
        if (att.k > 1) ctx.data.hopP = hopPanel(ctx, att.base * (att.k - 1), att.base, att.k, true);
      },
      cues(ctx) {
        const d = ctx.data, a = d.att;
        const cues = [{ on: 'not', run: () => motion.focus(d.wrong) }];
        const row = d.rows[d.rows.length - 1];
        if (a.k > 1) cues.push({ on: String(a.base * (a.k - 1)), run: () => { motion.glow(d.rows[d.rows.length - 2].res); return d.hopP.play(); } });
        else cues.push({ on: 'group', run: () => motion.pulse(row.tiles.groups[0]) });
        cues.push({ on: 'end', run: () => { motion.focus(d.wrong, false); return ICM.scene.after(420).then(al => al && fx.fracture(d.wrong, { seed: 93 })); } });
        return cues;
      },
      ready(ctx) { if (ctx.data.reveal && !ctx.data.revealed) showProduct(ctx); },
      buttons(ctx) {
        if (ctx.data.reveal) return [{ id: 'next', label: 'Next', primary: true, enabled: !!ctx.data.revealed, run: () => ICM.engine.solve(ctx.data.origin) }];
        // Try again clears the slot (review, screen 109): the learner chooses again rather than resubmitting
        return [{ id: 'retry', label: 'Try again', primary: true, run: () => { store.clearSelected(ctx.data.origin); ICM.engine.go(ctx.data.origin, { replace: true, retry: true }); } }];
      }
    };
  }
  /** second wrong try: the hop lands, the product takes the slot */
  function showProduct(ctx) {
    const d = ctx.data, a = d.att, p = a.base * a.k, prev = a.base * (a.k - 1);
    const line = a.k === 1 ? `One group of ${a.base} is ${p}. So ${a.base} × 1 = ${p}.` : `${prev} + ${a.base} = ${p}. So ${a.base} × ${a.k} = ${p}.`;
    ctx.say(line, [
      { on: String(p), run: () => {
          if (d.hopP) { d.hopP.lab1.textContent = String(p); d.hopP.sum.textContent = `${prev} + ${a.base} = ${p}`; motion.pulse(d.hopP.lab1); motion.enter(d.hopP.sum, 0, 320); }
          const nc = ICM.cube(p, { size: 'xs', flat: true, state: 'lilac' }); nc.style.setProperty('--s', 'calc(var(--u)*68)');
          d.wrong.replaceWith(nc); d.wrong = nc; motion.enter(nc, 120, 360); motion.glow(nc);
          d.rows[d.rows.length - 1].tiles.groups.forEach((g, i) => motion.pulse(g, 200 + i * 70));
          ICM.sfx.bell(); ctx.cheer();
      } }
    ]).then(() => { d.revealed = true; ctx.refresh(); });
  }

  /* ---------- 088–089: the opening of the multiples screen ----------
     The panel is already in place. 088 recalls the two ways we made 6 in the rows themselves; 089 lifts a 6 from the
     side column into the first product row: "6 × 1 =", "6 × 2 =" wait for their products (shown from 090). */
  function bridge(o) {
    return {
      id: o.id, src: o.src, kind: 'explain', view: 'products', frame: 'concept', group: o.group, concept: o.concept, path: 'main', line: o.line,
      build(ctx) {
        const d = ctx.data, base = 6;
        if (o.phase === 'recall') {
          panel(ctx, base, 2);
          d.rows = [[1, 6], [2, 3]].map(([a, b], i) => {
            const el = h('div', { class: 'eqtext prow', role: 'group', 'aria-label': `${a} times ${b} equals 6` });
            const res = ICM.cube(6, { size: 'xs', flat: true, state: 'warm' }); res.style.setProperty('--s', 'calc(var(--u)*68)');
            el.append(h('span', { text: `${a} × ${b} =` }), res); place(el, 40, ROW_Y(i + 1), 300); ctx.root.append(el);
            return { el, res };
          });
        } else {
          d.rows = productRows(ctx, base, 2, { highlight: false, tilesFor: () => 0, side: 200 });
          d.rows.forEach(r => (r.res.style.visibility = 'hidden'));
          d.six = ICM.cube(6, { size: 'md', state: 'warm' }); centreAt(d.six, sideCx, 120, 140); ctx.root.append(d.six);
          if (!ctx.instant) d.rows.forEach(r => (r.el.style.visibility = 'hidden'));
          else d.rows[1].el.style.opacity = '.35';
        }
      },
      cues(ctx) {
        const d = ctx.data;
        if (o.phase === 'recall') return [{ on: '6', run: () => d.rows.forEach((r, i) => { motion.glow(r.res); motion.pulse(r.res, i * 140); }) }];
        return [
          { on: 'multiply', run: () => { d.rows[0].el.style.visibility = ''; motion.pulse(d.six); return fx.transfer(d.six, d.rows[0].b, { duration: 560, ghost: ICM.cube(6, { size: 'xs', flat: true, decorative: true, state: 'warm' }) }); } },
          { on: 'other', run: () => { d.rows[1].el.style.visibility = ''; motion.enter(d.rows[1].el); } },
          { on: 'end', run: () => { ICM.anim(d.rows[1].el, [{ opacity: 1 }, { opacity: .35 }], { duration: 300, fill: 'forwards' }); motion.glow(d.rows[0].el); } }];
      },
      next: o.next
    };
  }

  /* ---------- 100–106 and 116: the multiples list, in the same panel ----------
     The finished rows stay. 100 / 116 collect their products into the list under the divider; 101–106 explain the list
     (rule, first multiple, a multiple of itself, never smaller, + base each time, never ends): the statement sits in the
     side column, the motion plays on the list, and the tiles step back so the list is in focus. */
  function multRow(o) {
    // phase: 'collect' | 'rule' | 'first' | 'itself' | 'lower' | 'extend' | 'endless' | 'collect4'
    const collecting = o.phase === 'collect' || o.phase === 'collect4';
    return {
      id: o.id, src: o.src, kind: 'explain', view: 'products', frame: 'concept', group: o.group, concept: o.concept, path: 'main', line: o.line, milestone: o.milestone,
      build(ctx) {
        const d = ctx.data, base = o.base, full = TOTAL(base);
        const count = o.count || full;
        d.rows = productRows(ctx, base, full, { highlight: false, list: true });
        if (!collecting) d.rows.forEach(r => r.tiles.wrap.classList.add('is-back'));
        const values = M.multiples(base, o.phase === 'extend' ? count + 2 : count);
        d.mrow = listRow(ctx, base, values, { ellipsis: o.phase !== 'collect4' });
        d.values = values;
        const ell = d.mrow.cells.querySelector('.ellipsis');
        if (collecting) {
          d.mrow.cubes.forEach(c => c.classList.add('is-pending')); if (ell) ell.style.visibility = 'hidden';
          if (!ctx.instant) { d.mrow.head.style.visibility = 'hidden'; }
          return;
        }
        const say = (lines, cls) => { const t = h('div', { class: 'panel-say panel-say--side ' + (cls || '') }); lines.forEach(l => t.append(h('div', { text: l }))); centreAt(t, sideCx, 28, SIDE.w); ctx.root.append(t); return t; };
        if (o.phase === 'rule') {
          const t = h('div', { class: 'panel-say panel-say--side' }); d.terms = [1, 2, 3].map(k => h('span', { text: `${base} × ${k}` }));
          d.terms.forEach(s => t.append(h('div', {}, s))); t.append(h('div', { class: 'panel-say__more', text: '…' }));
          centreAt(t, sideCx, 28, SIDE.w); ctx.root.append(t);
        }
        if (o.phase === 'first') d.note = say([`${base} × 1 = ${base}`]);
        if (o.phase === 'itself') d.note = say([`${base} × 1 = ${base}`, '8 × 1 = 8', '15 × 1 = 15']);
        if (o.phase === 'lower') { d.svg = svgLayer(ctx.root, 3); d.note = say([`Smallest:`, `${base}`]); }
        if (o.phase === 'extend') { d.mrow.cubes.slice(count).forEach(c => (c.style.display = 'none')); d.svg = svgLayer(ctx.root, 3); d.note = say([`+ ${base}`, 'each time']); }
        if (o.phase === 'endless') d.note = say(['There is always', `another + ${base}.`]);
        if (d.note && !ctx.instant) d.note.style.visibility = 'hidden';
      },
      cues(ctx) {
        const d = ctx.data, base = o.base;
        const showNote = () => { if (d.note) { d.note.style.visibility = ''; motion.enter(d.note, 0, 340); } };
        if (collecting) return [{ on: o.cue || 'positive', run: () => {
          d.mrow.head.style.visibility = ''; motion.fadeIn(d.mrow.head, 0, 300);
          const jobs = d.rows.map((r, i) => fx.transfer(r.res, d.mrow.cubes[i], { duration: 540, delay: 110 * i, sound: i === 0 }));
          return Promise.all(jobs).then(() => { const el = d.mrow.cells.querySelector('.ellipsis'); if (el) { el.style.visibility = ''; motion.enter(el); } ICM.sfx.chime(); });
        } }];
        if (o.phase === 'rule') return [1, 2, 3].map(k => ({ on: String(k), run: () => { d.terms[k - 1].classList.add('t'); motion.pulse(d.rows[k - 1].el); motion.pulse(d.mrow.cubes[k - 1]); motion.glow(d.mrow.cubes[k - 1]); } }));
        if (o.phase === 'first') return [{ on: String(base), run: () => { motion.glow(d.mrow.cubes[0]); motion.pulse(d.mrow.cubes[0]); motion.glow(d.rows[0].res); showNote(); } }];
        if (o.phase === 'itself') return [{ on: 'itself', run: () => { motion.glow(d.mrow.cubes[0]); showNote(); } }];
        if (o.phase === 'lower') return [{ on: 'smaller', run: () => {
          // start at the number itself and trace forward only
          const a = local(d.mrow.cubes[0]), b = local(d.mrow.cells.querySelector('.ellipsis'));
          const y = a.y + a.h + 12;
          const p = svgPath(d.svg, `M${a.cx} ${y} L${b.x + b.w} ${y} M${b.x + b.w - 14} ${y - 12} L${b.x + b.w} ${y} L${b.x + b.w - 14} ${y + 12}`, '#FFDA69', 5);
          motion.glow(d.mrow.cubes[0]); showNote(); return fx.draw(p, { duration: 900 }).finished;
        } }];
        if (o.phase === 'extend') {
          const n = o.count || 5;
          const hop = (i) => () => {
            const from = d.mrow.cubes[i - 1], to = d.mrow.cubes[i];
            const ell = d.mrow.cells.querySelector('.ellipsis');
            const fl = fx.flip(ell);
            to.style.display = ''; to.style.visibility = 'hidden'; fl.play({ duration: 360 });
            const a = local(from), b = local(to);
            // the +6 hops arc under the list, inside the panel
            const y0 = a.y + a.h + 4;
            const p = svgPath(d.svg, `M${a.cx} ${y0} Q${(a.cx + b.cx) / 2} ${y0 + 24} ${b.cx} ${y0}`, '#FFDA69', 4);
            const lab = h('div', { class: 'ulabel hoplab--sm', text: `+${base}` }); centreAt(lab, (a.cx + b.cx) / 2, y0 + 8, 120); ctx.root.append(lab);
            ICM.sfx.slide();
            return fx.draw(p, { duration: 480 }).finished.then(() => { to.style.visibility = ''; motion.enter(to, 0, 300); markNewest(to); ICM.sfx.pop(); });
          };
          return [{ on: 'adding', run: () => { showNote(); return hop(n)(); } }, { on: 'more', run: hop(n + 1) }];
        }
        if (o.phase === 'endless') return [{ on: 'never', run: () => {
          const el = d.mrow.cells.querySelector('.ellipsis');
          ICM.anim(el, [{ transform: 'none', textShadow: '0 0 0 #ffda69' }, { transform: 'scale(1.3)', textShadow: '0 0 24px #ffda69', offset: .4 }, { transform: 'none', textShadow: '0 0 0 #ffda6900' }], { duration: 900 });
          showNote();
        } }];
        return [];
      },
      next: o.next
    };
  }

  ICM.views = Object.assign(ICM.views || {}, { products: { prodPage, productHint, bridge, multRow, productRows, hopPanel, tiles, CHOICES } });
})(window.ICM = window.ICM || {});
