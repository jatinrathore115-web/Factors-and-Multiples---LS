/* Ice Cave Maths • building positive multiples (088–116): product rows, equal groups, +base hops, multiples rows. */
(function (ICM) {
  'use strict';
  const V = ICM.v;
  const { h, place, centreAt, slab, eq, socket, local, svgLayer, svgPath, numRow } = V;
  const M = ICM.math, store = ICM.store, motion = ICM.motion, fx = ICM.fx;
  // three choices each, the correct product exactly once (16 for 6 × 3 and 9 for 8 × 1 kept as the brief's wrong examples)
  const CHOICES = { '6:3': [16, 18, 24], '6:4': [22, 24, 28], '6:5': [25, 30, 36], '8:1': [1, 8, 9], '8:2': [14, 16, 18], '8:3': [22, 24, 32], '8:4': [28, 32, 36] };
  // one screen per concept: product list (left), groups / number line (right), multiples row (bottom)
  const ROW_Y = k => 10 + (k - 1) * 72, MROW_Y = 470;

  /* product rows on the left; returns row objects {el, res} */
  function productRows(ctx, base, upto, o) {
    o = o || {};
    // the list keeps its full height from the first row (5 products of 6, 4 of 8); later rows wait as dashed bars
    const total = Math.max(upto, o.total || (base === 8 ? 4 : 5));
    slab(ctx.root, 20, -6, 540, Math.max(total * 72 + 26, panelH(base)));
    for (let k = upto + 1; k <= total; k++) { const g = h('div', { class: 'prow-slot', 'aria-hidden': 'true' }); place(g, 52, ROW_Y(k) + 3, 476); ctx.root.append(g); }
    const rows = [];
    for (let k = 1; k <= upto; k++) {
      const el = h('div', { class: 'eqtext', style: 'display:flex;align-items:center;gap:calc(var(--u)*14);font-size:calc(var(--u)*52)', role: 'group', 'aria-label': `${base} times ${k}` });
      const b = h('span', { text: String(base) }), lhs = h('span', {}, b, ` × ${k} =`); el.append(lhs);
      let res;
      if (o.ask && k === upto) {
        const sel = store.getSelected(ctx.id, null); ctx.data.choice = sel;
        res = socket(ctx, { size: 'sm', value: sel, options: CHOICES[base + ':' + k] || [base * k], cols: 3, title: `${base} × ${k} =`, label: `${base} times ${k} equals`,
          onPick: v => { store.setSelected(ctx.id, v); ctx.data.choice = v; ctx.refresh(); } });
        res.style.setProperty('--s', 'calc(var(--u)*64)');
      } else if (o.attempt != null && k === upto) {
        res = ICM.cube(o.attempt, { size: 'xs', flat: true, state: 'selected' }); res.style.setProperty('--s', 'calc(var(--u)*64)');
      } else {
        res = ICM.cube(base * k, { size: 'xs', flat: true, state: 'lilac' }); res.style.setProperty('--s', 'calc(var(--u)*64)');
      }
      el.append(res);
      place(el, 60, ROW_Y(k), 490); ctx.root.append(el);
      rows.push({ el, lhs, b, res, k });
    }
    return rows;
  }

  /* equal groups of `base` units on the right */
  // one panel size for groups and hops, so the pages of a concept never resize it; groups fill rows left to right
  const PANEL = { x: 600, y: -6, w: 590, h: 366 }, UNIT = 40, UGAP = 6, GGAP = 14;
  // both panels share one height per base (the product list's full height), so their tops and bottoms align
  const panelH = base => (base === 8 ? 4 : 5) * 72 + 26;
  function groupsPanel(ctx, base, count) {
    const PH = panelH(base);
    slab(ctx.root, PANEL.x, PANEL.y, PANEL.w, PH);
    const cols = base === 8 ? 4 : 3, rows = base / cols;
    const gw = cols * UNIT + (cols - 1) * UGAP + 20, gh = rows * UNIT + (rows - 1) * UGAP + 20;
    const perRow = Math.max(1, Math.floor((PANEL.w - 40 + GGAP) / (gw + GGAP))), lines = Math.ceil((base === 8 ? 4 : 6) / perRow);
    const ww = perRow * gw + (perRow - 1) * GGAP, wh = lines * gh + (lines - 1) * GGAP;
    const wrap = h('div', { class: 'units units--big', role: 'img', 'aria-label': `${count} groups of ${base}` });
    place(wrap, PANEL.x + PANEL.w / 2 - ww / 2, PANEL.y + (PH - wh) / 2, ww + 2);
    const groups = [];
    // the groups still to come are faint dashed slots (structure, never an answer); made groups fill them in order
    const slots = Math.max(count, base === 8 ? 4 : 5);
    const set = (el, on, i) => { el.classList.toggle('is-on', on); el.classList.toggle('is-slot', !on); el.style.display = i < slots ? '' : 'none'; };
    for (let g = 0; g < 6; g++) {
      const el = h('div', { class: 'ugroup', style: `grid-template-columns:repeat(${cols},auto)` });
      for (let i = 0; i < base; i++) el.append(h('div', { class: 'unit' }));
      set(el, g < count, g);
      wrap.append(el); groups.push(el);
    }
    ctx.root.append(wrap);
    return { wrap, groups, show(k) { groups.forEach((g, i) => set(g, i < k, i)); wrap.setAttribute('aria-label', `${k} groups of ${base}`); } };
  }

  /* a number-line hop from `from` by +step, endpoint optionally hidden */
  function hopPanel(ctx, from, step, hideEnd) {
    const PH = panelH(step), dy = (PH - PANEL.h) / 2;
    slab(ctx.root, PANEL.x, PANEL.y, PANEL.w, PH);
    const svg = svgLayer(ctx.root, 3);
    const x0 = 660, x1 = 1110, y = 250 + dy;
    svgPath(svg, `M${x0 - 20} ${y} L${x1 + 20} ${y}`, '#e8fcff', 4);
    svgPath(svg, `M${x0} ${y - 14} L${x0} ${y + 14} M${x1} ${y - 14} L${x1} ${y + 14}`, '#e8fcff', 4);
    const hop = svgPath(svg, `M${x0} ${y - 18} Q${(x0 + x1) / 2} ${y - 190} ${x1} ${y - 18}`, '#FFDA69', 5);
    const lab0 = h('div', { class: 'note', text: String(from) }); centreAt(lab0, x0, y + 24, 140);
    const lab1 = h('div', { class: 'note note--warm', text: hideEnd ? '?' : String(from + step) }); centreAt(lab1, x1, y + 24, 140);
    const plus = h('div', { class: 'note note--warm', text: `+ ${step}` }); centreAt(plus, (x0 + x1) / 2, y - 150, 200);
    const sum = h('div', { class: 'proof', style: 'font-size:calc(var(--u)*44)', text: `${from} + ${step} = ${hideEnd ? '?' : from + step}` }); centreAt(sum, (x0 + x1) / 2, 40 + dy, 560);
    ctx.root.append(lab0, lab1, plus, sum);
    [hop, plus, lab1].forEach(x => (x.style.visibility = 'hidden'));
    return { hop, plus, lab0, lab1, sum, play() { hop.style.visibility = ''; plus.style.visibility = ''; lab1.style.visibility = ''; fx.draw(hop, { duration: 520 }); motion.fadeIn(plus, 260); motion.fadeIn(lab1, 480); ICM.sfx.slide(); return ICM.scene.after(620); } };
  }

  /* where the multiples will collect, under both panels (a dashed tray until 100 / 116 fills it) */
  function multTray(ctx) { const t = h('div', { class: 'collect-slot', 'aria-hidden': 'true' }); place(t, 300, MROW_Y - 7, 760); ctx.root.append(t); return t; }

  /**
   * prodPage: { id, base, upto, phase:'show'|'ask'|'confirm'|'products', line, hop, note }
   */
  function prodPage(o) {
    const isQ = o.phase === 'ask';
    return {
      id: o.id, src: o.src, kind: isQ ? 'question' : 'explain', view: 'products', group: o.group, concept: o.concept, path: 'main', line: o.line, milestone: o.milestone,
      build(ctx) {
        const d = ctx.data;
        d.rows = productRows(ctx, o.base, o.upto, { ask: isQ });
        d.last = d.rows[d.rows.length - 1];
        if (o.phase === 'show' || o.phase === 'confirm') d.last.res.style.visibility = 'hidden';
        if (isQ) { d.last.res.style.visibility = ctx.instant ? '' : 'hidden'; d.focus = d.last.res; }
        if (o.phase === 'products') { d.panel = groupsPanel(ctx, o.base, o.upto); }
        else if (o.hop && o.upto > 1) { d.hopP = hopPanel(ctx, o.base * (o.upto - 1), o.base, false); }
        else { d.panel = groupsPanel(ctx, o.base, isQ ? o.upto - 1 : o.upto); if (o.phase === 'show' || o.phase === 'confirm') d.panel.show(o.upto - 1); }
        multTray(ctx);
        if (o.note) { d.note = h('div', { class: 'note note--warm', text: o.note }); centreAt(d.note, 895, PANEL.y + panelH(o.base) + 18, 600); d.note.style.visibility = 'hidden'; ctx.root.append(d.note); }
      },
      cues(ctx) {
        const d = ctx.data, cues = [];
        const product = String(o.base * o.upto);
        if (isQ) cues.push({ on: 'end', run: () => { d.last.res.style.visibility = ''; ctx.retry ? motion.retry(d.last.res) : motion.enter(d.last.res); } });
        if (o.phase === 'show' || o.phase === 'confirm') {
          if (d.hopP) cues.push({ on: 'start', run: () => { motion.glow(d.rows[d.rows.length - 2].res); return d.hopP.play(); } });
          cues.push({ on: product, run: () => {
            // the product and the new equal group arrive on the same cue
            d.last.res.style.visibility = ''; motion.enter(d.last.res, 0, 320); motion.correct(d.last.res, 100);
            if (d.panel) { d.panel.show(o.upto); motion.enter(d.panel.groups[o.upto - 1], 0, 380); }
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
      next: o.next
    };
  }

  /** 093 / 112 template: hint by adding the base to the previous product (endpoint hidden) */
  function productHint(o) {
    return {
      id: o.id, src: o.src, kind: 'feedback', view: 'products', group: o.group, concept: o.concept, path: 'main',
      line(ctx) { const a = ctx.data.att; return a.k === 1 ? `Not quite! Think of one group of ${a.base}.` : `Not quite! Add ${a.base} to ${a.base * (a.k - 1)}.`; },
      build(ctx) {
        const origin = o.origins.includes(store.s.originQuestionId) ? store.s.originQuestionId : o.origins[0];
        const att = store.s.lastAttempt[origin] || o.sample;
        Object.assign(ctx.data, { origin, att });
        ctx.data.rows = productRows(ctx, att.base, att.k, { attempt: att.choice });
        ctx.data.wrong = ctx.data.rows[ctx.data.rows.length - 1].res;
        if (att.k === 1) ctx.data.panel = groupsPanel(ctx, att.base, 1);
        else ctx.data.hopP = hopPanel(ctx, att.base * (att.k - 1), att.base, true);
        multTray(ctx);
      },
      cues(ctx) {
        const d = ctx.data, a = d.att;
        const cues = [{ on: 'not', run: () => motion.focus(d.wrong) }];
        if (a.k > 1) {
          cues.push({ on: String(a.base * (a.k - 1)), run: () => { motion.glow(d.rows[d.rows.length - 2].res); return d.hopP.play(); } });
        } else cues.push({ on: 'group', run: () => motion.pulse(d.panel.groups[0]) });
        cues.push({ on: 'end', run: () => { motion.focus(d.wrong, false); return ICM.scene.after(420).then(al => al && fx.fracture(d.wrong, { seed: 93 })); } });
        return cues;
      },
      buttons(ctx) { return [{ id: 'retry', label: 'Try again', primary: true, run: () => ICM.engine.go(ctx.data.origin, { replace: true, retry: true }) }]; }
    };
  }

  /* ---------- 088–089: the opening of the multiples screen ----------
     The list and the groups panel are already in place. 088 recalls the two ways we made 6 in the list itself;
     089 lifts a 6 into the first product row: "6 × 1 =", "6 × 2 =" wait for their products (shown from 090). */
  function bridge(o) {
    return {
      id: o.id, src: o.src, kind: 'explain', view: 'products', group: o.group, concept: o.concept, path: 'main', line: o.line,
      build(ctx) {
        const d = ctx.data, base = 6;
        if (o.phase === 'recall') {
          slab(ctx.root, 20, -6, 540, panelH(base));
          d.rows = [[1, 6], [2, 3]].map(([a, b], i) => {
            const el = h('div', { class: 'eqtext', style: 'display:flex;align-items:center;gap:calc(var(--u)*14);font-size:calc(var(--u)*52)', role: 'group', 'aria-label': `${a} times ${b} equals 6` });
            const res = ICM.cube(6, { size: 'xs', flat: true, state: 'warm' }); res.style.setProperty('--s', 'calc(var(--u)*64)');
            el.append(h('span', { text: `${a} × ${b} =` }), res); place(el, 60, ROW_Y(i + 1), 490); ctx.root.append(el);
            return { el, res };
          });
          for (let k = 3; k <= 5; k++) { const g = h('div', { class: 'prow-slot', 'aria-hidden': 'true' }); place(g, 52, ROW_Y(k) + 3, 476); ctx.root.append(g); }
          d.panel = groupsPanel(ctx, base, 0);
        } else {
          d.rows = productRows(ctx, base, 2);
          d.rows.forEach(r => (r.res.style.visibility = 'hidden'));
          slab(ctx.root, PANEL.x, PANEL.y, PANEL.w, panelH(base));
          d.six = ICM.cube(6, { size: 'md', state: 'warm' }); centreAt(d.six, PANEL.x + PANEL.w / 2, PANEL.y + panelH(base) / 2 - 60, 140); ctx.root.append(d.six);
          if (!ctx.instant) d.rows.forEach(r => (r.el.style.visibility = 'hidden'));
          else d.rows[1].el.style.opacity = '.35';
        }
        multTray(ctx);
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

  /* ---------- 100–106 and 116: the multiples row on the same screen ----------
     The finished list stays on the left. 100 / 116 collect its products into the row at the bottom; 101–106 explain
     the row there (rule, first multiple, a multiple of itself, never smaller, + base each time, never ends), each with
     its statement in the right panel and its motion on the row. */
  function multRow(o) {
    // phase: 'collect' | 'rule' | 'first' | 'itself' | 'lower' | 'extend' | 'endless' | 'collect4'
    const collecting = o.phase === 'collect' || o.phase === 'collect4';
    return {
      id: o.id, src: o.src, kind: 'explain', view: 'products', group: o.group, concept: o.concept, path: 'main', line: o.line, milestone: o.milestone,
      build(ctx) {
        const d = ctx.data, base = o.base, full = base === 8 ? 4 : 5;
        const count = o.count || full;
        d.rows = productRows(ctx, base, full);
        const PH = panelH(base), pcx = PANEL.x + PANEL.w / 2, pcy = PANEL.y + PH / 2;
        if (collecting) d.panel = groupsPanel(ctx, base, full);
        else slab(ctx.root, PANEL.x, PANEL.y, PANEL.w, PH);
        const values = M.multiples(base, o.phase === 'extend' ? count + 2 : count);
        d.mrow = numRow({ head: `Positive multiples of ${base}`, values, ellipsis: o.phase !== 'collect4', state: () => 'lilac' });
        place(d.mrow.el, 0, MROW_Y, 1186); ctx.root.append(d.mrow.el);
        d.values = values;
        const ell = d.mrow.cells.querySelector('.ellipsis');
        if (collecting) { d.mrow.cubes.forEach(c => c.classList.add('is-pending')); if (ell) ell.style.visibility = 'hidden'; return; }
        const say = (lines, cls) => { const t = h('div', { class: 'panel-say ' + (cls || '') }); lines.forEach(l => t.append(h('div', { text: l }))); centreAt(t, pcx, pcy - lines.length * 30, PANEL.w - 40); ctx.root.append(t); return t; };
        if (o.phase === 'rule') {
          const t = h('div', { class: 'panel-say' }); d.terms = [1, 2, 3].map(k => h('span', { text: `${base} × ${k}` }));
          d.terms.forEach(s => t.append(h('div', {}, s))); t.append(h('div', { class: 'panel-say__more', text: '…' }));
          centreAt(t, pcx, pcy - 118, PANEL.w - 40); ctx.root.append(t);
        }
        if (o.phase === 'first') d.note = say([`${base} × 1 = ${base}`]);
        if (o.phase === 'itself') d.note = say([`${base} × 1 = ${base}`, '8 × 1 = 8', '15 × 1 = 15']);
        if (o.phase === 'lower') { d.svg = svgLayer(ctx.root, 3); d.note = say([`Smallest: ${base}`]); }
        if (o.phase === 'extend') { d.mrow.cubes.slice(count).forEach(c => (c.style.display = 'none')); d.svg = svgLayer(ctx.root, 3); d.note = say([`+ ${base} each time`]); }
        if (o.phase === 'endless') d.note = say([`There is always`, `another + ${base}.`], 'panel-say--soft');
        if (d.note && !ctx.instant) d.note.style.visibility = 'hidden';
      },
      cues(ctx) {
        const d = ctx.data, base = o.base;
        const showNote = () => { if (d.note) { d.note.style.visibility = ''; motion.enter(d.note, 0, 340); } };
        if (collecting) return [{ on: o.cue || 'positive', run: () => {
          const jobs = d.rows.map((r, i) => fx.transfer(r.res, d.mrow.cubes[i], { duration: 540, delay: 90 * i, sound: i === 0 }));
          return Promise.all(jobs).then(() => { const el = d.mrow.cells.querySelector('.ellipsis'); if (el) { el.style.visibility = ''; motion.enter(el); } ICM.sfx.chime(); });
        } }];
        if (o.phase === 'rule') return [1, 2, 3].map(k => ({ on: String(k), run: () => { d.terms[k - 1].classList.add('t'); motion.pulse(d.rows[k - 1].el); motion.pulse(d.mrow.cubes[k - 1]); d.mrow.cubes[k - 1].dataset.state = 'warm'; } }));
        if (o.phase === 'first') return [{ on: String(base), run: () => { motion.glow(d.mrow.cubes[0]); motion.pulse(d.mrow.cubes[0]); motion.glow(d.rows[0].res); showNote(); } }];
        if (o.phase === 'itself') return [{ on: 'itself', run: () => { motion.glow(d.mrow.cubes[0]); showNote(); } }];
        if (o.phase === 'lower') return [{ on: 'smaller', run: () => {
          // start at the number itself and trace forward only
          const a = local(d.mrow.cubes[0]), b = local(d.mrow.cells.querySelector('.ellipsis'));
          const p = svgPath(d.svg, `M${a.cx} ${a.y - 16} L${b.x + b.w} ${a.y - 16} M${b.x + b.w - 14} ${a.y - 28} L${b.x + b.w} ${a.y - 16} L${b.x + b.w - 14} ${a.y - 4}`, '#FFDA69', 5);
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
            const p = svgPath(d.svg, `M${a.cx} ${a.y - 6} Q${(a.cx + b.cx) / 2} ${a.y - 62} ${b.cx} ${b.y - 6}`, '#FFDA69', 4);
            const lab = h('div', { class: 'ulabel', text: `+${base}` }); centreAt(lab, (a.cx + b.cx) / 2, a.y - 74, 120); ctx.root.append(lab);
            ICM.sfx.slide();
            return fx.draw(p, { duration: 480 }).finished.then(() => { to.style.visibility = ''; motion.enter(to, 0, 300); ICM.sfx.pop(); });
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

  ICM.views = Object.assign(ICM.views || {}, { products: { prodPage, productHint, bridge, multRow, productRows, groupsPanel, hopPanel, CHOICES } });
})(window.ICM = window.ICM || {});
