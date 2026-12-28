/* Ice Cave Maths • pair builder: find two numbers that multiply to a pinned target.
   Pages 002–016 and 021–031. Selections live in the store; every page rebuilds from data. */
(function (ICM) {
  'use strict';
  const { h, place, centreAt, slab, eq, chip, eqText, socket, wait, U, local, svgLayer, svgPath } = ICM.v;
  const M = ICM.math, store = ICM.store, motion = ICM.motion, fx = ICM.fx;
  const range = n => Array.from({ length: n }, (_, i) => i + 1);
  /* The pair screens follow the reference mockup (Cornflower cave factor puzzle): one wide faceted ice panel holds the
     equation and, under a divider, the Pairs found row (label | rule | pairs and the landing slot); the number tray sits
     centred under the panel and the actions centred under the tray (layout 'stack', styles/stage.css). The panel is the
     supplied artwork at its own proportions (.slab--hero): its box is the artwork's crop, so the pointed ends and the glow
     are part of the box, and its top is 29 units above the work area (the work area is not zoomed: fit false).
     Work units; x centre 595 (the stage centre). The shelf sits one section gap under whatever is above it (the equation,
     the wrong-answer line, or the two stacked orders) and the panel grows with it. */
  const SP = { xs: 8, sm: 16, md: 24, lg: 32, xl: 40 };
  const CUBE = 'hero';                                   // the reference's cubes (180 units)
  const PANEL = { x: 595 - 1235 / 2, y: -29, w: 1235 };  // the artwork crop at .86 units per artwork pixel
  const TOP = 59, GAP = 23, BOTTOM = 30;                 // panel box top → maths; maths → divider; row → box bottom
  // measured heights of the blocks a panel stacks (work units)
  const EQ_H = 180, EQ_MD_H = 104, PROOF_H = 68, NOTE_H = 42, SHELF_H = 100;
  const EQ_TOP = PANEL.y + TOP;
  const PROOF_TOP = EQ_TOP + EQ_H + SP.sm;                // the wrong-answer line, one related gap under the equation
  const ORDERS = { r1: EQ_TOP, r2: EQ_TOP + EQ_MD_H + SP.sm };
  ORDERS.note = ORDERS.r2 + EQ_MD_H + SP.sm;
  // the Pairs found divider always sits one gap under the last block above it
  const SHELF = {
    eq: EQ_TOP + EQ_H + GAP,                             // question, success, swap, same product
    proof: PROOF_TOP + PROOF_H + GAP,                    // retry
    orders: ORDERS.note + NOTE_H + GAP                   // two stacked orders and their note (006)
  };
  const SHELF_X = 140, SHELF_W = 910;                    // the divider's run, as in the reference
  const PAD = SP.lg;                                     // the summary panel's padding (its own, smaller panel)
  const panelH = shelfY => shelfY + SHELF_H + BOTTOM - PANEL.y;
  const pairText = (a, b) => `${a} × ${b}`;

  /* panel and shelf glide from where the previous pair screen had them, instead of jumping (same concept only) */
  function prevPair(ctx) { const p = ctx.fromId && ICM.pages[ctx.fromId]; return !ctx.instant && p && p !== ctx.page && p.view === 'pair' && p.group === ctx.page.group ? p : null; }

  function shelf(ctx, pairs, o) {
    o = o || {};
    const y = o.y != null ? o.y : SHELF.eq;
    const el = h('div', { class: 'shelf shelf--panel', role: 'list', 'aria-label': 'Pairs found' });
    place(el, SHELF_X, y, SHELF_W, SHELF_H);
    const prev = prevPair(ctx);
    if (prev && prev.shelfY != null && prev.shelfY !== y) ICM.anim(el, [{ transform: `translateY(calc(var(--u) * ${prev.shelfY - y}))` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,0,.2,1)' });
    ctx.page.shelfY = y;
    el.append(h('div', { class: 'shelf__label', text: o.label || 'Pairs found' }));
    const row = h('div', { class: 'shelf__chips' }); el.append(row);
    const chips = pairs.map(p => { const c = chip(pairText(p.a, p.b), { key: p.key, state: o.state || 'right' }); c.setAttribute('role', 'listitem'); row.append(c); return c; });
    // where the next pair will land (a dashed slot), while there are pairs still to find
    let slotEl = null;
    if (o.slot) { slotEl = h('div', { class: 'chip chip--slot', 'aria-hidden': 'true', text: '+' }); row.append(slotEl); }
    if (!pairs.length && !o.slot) el.classList.add('is-empty');
    ctx.root.append(el);
    return { el, chips, add(p, pending) {
      el.classList.remove('is-empty');
      const c = chip(pairText(p.a, p.b), { key: p.key, state: o.state || 'right' }); c.setAttribute('role', 'listitem');
      if (pending) c.classList.add('is-pending');
      if (slotEl) row.insertBefore(c, slotEl); else row.append(c);
      return c; } };
  }

  function stageSlab(ctx, shelfY) {
    const hh = panelH(shelfY != null ? shelfY : SHELF.eq);
    const sl = slab(ctx.root, PANEL.x, PANEL.y, PANEL.w, hh); sl.classList.add('slab--hero');
    const prev = prevPair(ctx);
    if (prev && prev.slabH && Math.abs(prev.slabH - hh) > 2) ICM.anim(sl, [{ height: `calc(var(--u)*${prev.slabH})` }, { height: `calc(var(--u)*${hh})` }], { duration: 420, easing: 'cubic-bezier(.3,0,.2,1)' });
    ctx.page.slabH = hh;
    return sl;
  }

  /** a correct pair to show after a second wrong try: one not found yet, using one of the learner's numbers if it can */
  function answerPair(t, origin, att) {
    const found = new Set(store.pairsBefore(t, origin).map(p => p.key));
    const open = M.pairs(t).filter(([a, b]) => !found.has(M.key(a, b)));
    const pool = open.length ? open : M.pairs(t);
    const mine = att && pool.find(([a, b]) => a === att.a || b === att.a || a === att.b || b === att.b);
    let [a, b] = mine || pool[0];
    // keep the learner's numbers in the boxes they used
    if (att && (a === att.a || b === att.a)) { if (b === att.a) [a, b] = [b, a]; }
    else if (att && a === att.b) [a, b] = [b, a];
    return { a, b, key: M.key(a, b) };
  }

  function targetCube(t, state) { const c = ICM.cube(t, { size: CUBE, state: state || 'warm' }); c.setAttribute('aria-label', 'target ' + t); c.dataset.carry = 'n' + t; return c; }

  /* ---------------- question: choose a pair ---------------- */
  /**
   * One tray for both boxes (review, screens 2, 13, 21 and the 23 Dec debrief): the target's factors plus near misses,
   * so the learner can start from any factor, including 6 × 1, and the brief's wrong examples stay possible
   * (2 × 2 for 6, 3 × 4 for 15, 3 × 6 for 24). Fixed sets: the same on retry and on Back.
   */
  const PAIR_TRAY = { 6: [1, 2, 3, 4, 5, 6], 15: [1, 2, 3, 4, 5, 15], 24: [1, 2, 3, 4, 5, 6, 8, 12, 24] };
  function pairOptions(t) {
    const set = PAIR_TRAY[t] || [...new Set([...M.factors(t), 2, 3, 4, 5])].sort((x, y) => x - y);
    return [set, set];
  }

  function question(o) {
    // o: { id, src, target, line, fail, success(count)→id, firstEncounter, explore (24: Add pair + Done) }
    return {
      id: o.id, src: o.src, kind: 'question', view: 'pair', layout: 'stack', fit: false, group: o.group, concept: o.concept, path: 'main',
      line: o.line,
      build(ctx) {
        const t = o.target;
        stageSlab(ctx);
        const sel = (store.getSelected(o.id, [null, null]) || [null, null]).slice();
        ctx.data.sel = sel;
        const opts = pairOptions(t);
        const mk = (i, label) => socket(ctx, {
          size: CUBE, value: sel[i], options: opts[i], title: label, label: label, trayLabel: i ? 'Tap a number for the second box' : 'Tap a number for the first box',
          onPick: v => { sel[i] = v; store.setSelected(o.id, sel.slice()); ctx.restore(); ctx.refresh(); }
        });
        const A = mk(0, 'First number'), B = mk(1, 'Second number');
        const T = targetCube(t);
        const row = eq([A, '×', B, '=', T], { label: `blank times blank equals ${t}` });
        centreAt(row.el, 595, EQ_TOP); ctx.root.append(row.el);
        ctx.data.A = A; ctx.data.B = B; ctx.data.T = T;
        const saved = store.pairsBefore(t, o.id);
        ctx.data.shelf = shelf(ctx, saved, { slot: saved.length < M.pairs(t).length });
        if (!ctx.instant) { A.style.visibility = 'hidden'; B.style.visibility = 'hidden'; }
        // (the first-encounter hint lived on the ice; the tray's own label now says what to do: "Tap a number for the first box")
        ctx.data.focus = A;
      },
      cues(ctx) {
        return [
          { on: 'start', run: () => { motion.enter(ctx.data.T, 0, 360); } },
          { on: 'end', run: () => {
              // reveal the two sockets on the last word of the question
              [ctx.data.A, ctx.data.B].forEach((s, i) => { s.style.visibility = ''; ctx.retry ? motion.retry(s, i * 90) : motion.enter(s, i * 90); });
              ICM.sfx.pop(); // the answer boxes pop in: your turn
          } }
        ];
      },
      /** after a second wrong try (or a skip with Next): record a correct pair as found here; returns the success state.
          Skipped without a pair, it records the first pair of the target not found yet. */
      solve(p) {
        const t = o.target;
        if (!p) { const have = new Set(store.pairsFor(t).map(x => x.key)), ps = M.pairs(t); const [a, b] = ps.find(([x, y]) => !have.has(M.key(x, y))) || ps[0]; p = { a, b }; }
        store.addPair(t, p.a, p.b, o.id);
        store.setSelected(o.id, [p.a, p.b]);
        const count = store.pairsFor(t).length;
        return typeof o.success === 'function' ? o.success(count) : o.success;
      },
      buttons(ctx) {
        const sel = ctx.data.sel || [null, null];
        const full = sel[0] != null && sel[1] != null;
        const submit = () => submitPair(ctx, o);
        if (o.explore) return [
          { id: 'done', label: 'Done', run: () => doneExplore(ctx, o) },
          { id: 'add', label: 'Add pair', primary: true, enabled: full, run: submit }];
        return [{ id: 'check', label: 'Check', primary: true, enabled: full, run: submit }];
      }
    };
  }

  function submitPair(ctx, o) {
    const [a, b] = ctx.data.sel; const t = o.target;
    if (a == null || b == null) return;
    const r = M.checkPair(a, b, t);
    store.recordAttempt(o.id, [a, b], r.ok);
    if (!r.ok) {
      store.s.lastAttempt[o.id] = { a, b, product: r.product, target: t };
      store.s.originQuestionId = o.id; store.save();
      ICM.engine.go(o.fail);
      return;
    }
    const res = store.addPair(t, a, b, o.id);
    if (res === 'duplicate') {
      const c = ctx.data.shelf.chips.find(c => c.dataset.key === r.key);
      if (c) { c.classList.remove('is-pulse'); void c.offsetWidth; c.classList.add('is-pulse'); }
      // the two cubes lean towards the chip they repeat, then settle back: "this one is already on the shelf"
      if (c && !ICM.config.reducedMotion) [ctx.data.A, ctx.data.B].forEach((s, i) => { const r0 = s.getBoundingClientRect(), r1 = c.getBoundingClientRect();
        ICM.anim(s, [{ transform: 'none' }, { transform: `translate(${((r1.left - r0.left) * .18).toFixed(1)}px, ${((r1.top - r0.top) * .18).toFixed(1)}px) scale(.92)`, offset: .45 }, { transform: 'none' }], { duration: 560, delay: i * 70 }); });
      ctx.say('You found that pair already. Try a different pair.');
      return;
    }
    store.clearSelected(o.id); // a found pair leaves the working sockets
    store.setSelected(o.id, [a, b]); // keep for idempotent Back
    const count = store.pairsFor(t).length;
    ICM.engine.go(typeof o.success === 'function' ? o.success(count) : o.success);
  }

  function doneExplore(ctx, o) {
    const n = store.pairsFor(o.target).length;
    if (n === 0) {
      ctx.data.offer = true;
      ctx.say("Try one pair, or let's find one together.");
      // a guided choice is offered alongside the sockets; honest wording, no discovery credit
      const extra = ctx.page.buttons;
      ctx.page.buttons = c => [
        { id: 'together', label: 'Find one together', run: () => { store.s.guided24 = true; store.save(); ctx.page.buttons = extra; ICM.engine.go('032'); } },
        ...extra(c).filter(b => b.id !== 'done')];
      ctx.refresh();
      ICM.scene.signal.addEventListener('abort', () => { ctx.page.buttons = extra; }, { once: true });
      return;
    }
    ICM.engine.go(n >= 4 ? '031' : '030');
  }

  /* ---------------- success: the submitted pair ---------------- */
  function success(o) {
    // o: { id, from, target, line, next, toShelf }
    return {
      id: o.id, src: o.src, kind: 'confirm', view: 'pair', layout: 'stack', fit: false, group: o.group, concept: o.concept, path: 'main', line: o.line,
      build(ctx) {
        const t = o.target;
        const p = store.pairDiscoveredAt(t, o.from) || store.pairsFor(t)[0] || { a: 1, b: t, key: M.key(1, t) };
        ctx.data.p = p;
        stageSlab(ctx);
        const row = eq([p.a, '×', p.b, '=', t], { size: CUBE, label: `${p.a} times ${p.b} equals ${t}` });
        row.cubes[0].dataset.state = 'selected'; row.cubes[1].dataset.state = 'selected'; row.cubes[2].dataset.state = 'warm';
        centreAt(row.el, 595, EQ_TOP); ctx.root.append(row.el);
        ctx.data.row = row;
        // the landing slot shows while pairs remain to be found (including the one this screen is about to shelve)
        const before = store.pairsBefore(t, o.from).length;
        ctx.data.shelf = shelf(ctx, store.pairsBefore(t, o.from), { slot: before + (o.toShelf ? 1 : 0) < M.pairs(t).length || !o.toShelf });
      },
      cues(ctx) {
        const c = ctx.data.row.cubes;
        const cues = [{ on: 'start', run: () => {
          // green runs through the operands and stops at the product
          motion.correct(c[0], 0); motion.correct(c[1], 140); motion.pulse(c[2], 300);
          ICM.sfx.bell(); ctx.cheer();
          return ICM.scene.after(520);
        } }];
        if (o.toShelf) cues.push({ on: 'end', run: () => {
          const dst = ctx.data.shelf.add(ctx.data.p, true);
          // the pair slides down onto its shelf and lands with a soft pop
          return fx.transfer(ctx.data.row.el, dst, { duration: 560, sound: true, ghost: chip(pairText(ctx.data.p.a, ctx.data.p.b), { state: 'right' }) }).then(r => { ICM.sfx.pop(); return r; });
        } });
        return cues;
      },
      next: o.next
    };
  }

  /* ---------------- retry: show the true product, break the attempt ---------------- */
  function retry(o) {
    // o: { id, origins:[ids], target, prefix }
    return {
      id: o.id, src: o.src, kind: 'feedback', view: 'pair', layout: 'stack', fit: false, group: o.group, concept: o.concept, path: 'main',
      // feedback lives in the bubble only (review, screen 8): the storyboard's note joins the line on a first wrong try
      line(ctx) { const a = ctx.data.att; return `${o.prefix} ${a.a} × ${a.b} gives ${a.product}.` + (o.note && !ctx.data.reveal ? ' ' + o.note : ''); },
      build(ctx) {
        const origin = o.origins.includes(store.s.originQuestionId) ? store.s.originQuestionId : o.origins[0];
        ctx.data.origin = origin;
        const t = store.s.lastAttempt[origin] ? store.s.lastAttempt[origin].target : o.target;
        const att = store.s.lastAttempt[origin] || Object.assign({ target: t }, o.sample);
        ctx.data.att = att; ctx.data.t = t;
        // two-tries rule: the second wrong try at this question shows a correct pair, then Next
        ctx.data.reveal = store.wrongCount(origin) >= 2;
        if (ctx.data.reveal) ctx.data.answer = answerPair(t, origin, att);
        stageSlab(ctx, SHELF.proof);
        // the attempt, in the same place the learner built it
        const A = ICM.cube(att.a, { size: CUBE, state: 'selected' }), B = ICM.cube(att.b, { size: CUBE, state: 'selected' });
        const T = targetCube(t);
        const row = eq([A, '×', B, '=', T], { label: `attempt ${att.a} times ${att.b}, target ${t}` });
        centreAt(row.el, 595, EQ_TOP); ctx.root.append(row.el);
        // the proof: a true line that survives the fracture and stays through the retry
        const proof = h('div', { class: 'proof', role: 'img', 'aria-label': `${att.a} times ${att.b} equals ${att.product}, which does not equal ${t}` });
        const pA = h('span', { text: `${att.a} × ${att.b} = ` }), pP = h('span', { class: 't', text: String(att.product) }), pN = h('span', { class: 'ne', text: '≠' }), pT = h('span', { class: 't', text: String(t) });
        proof.append(pA, pP, ' ', pN, ' ', pT);
        centreAt(proof, 595, PROOF_TOP); ctx.root.append(proof);
        pP.style.visibility = 'hidden'; pN.style.visibility = 'hidden'; pT.style.visibility = 'hidden';
        Object.assign(ctx.data, { A, B, T, row, pP, pN, pT, proof });
        ctx.data.shelf = shelf(ctx, store.pairsBefore(t, origin), { y: SHELF.proof, slot: store.pairsBefore(t, origin).length < M.pairs(t).length });
      },
      cues(ctx) {
        const d = ctx.data;
        return [
          { on: String(d.att.a), run: () => { motion.focus(d.A); motion.focus(d.B); } },
          { on: String(d.att.product), run: () => { d.pP.style.visibility = ''; motion.enter(d.pP, 0, 320); } },
          { on: String(d.att.product), after: 'word', run: () => {
              d.pN.style.visibility = ''; d.pT.style.visibility = ''; motion.fadeIn(d.pN, 0, 200); motion.pulse(d.T, 80);
              motion.focus(d.A, false); motion.focus(d.B, false);
              // fracture only after the contrast is legible; the two-number attempt breaks together
              return ICM.scene.after(520).then(alive => alive && Promise.all([fx.fracture(d.A, { seed: 11 }), ICM.scene.after(60).then(a => a && fx.fracture(d.B, { seed: 29 }))]));
          } }
        ];
      },
      ready(ctx) { if (ctx.data.reveal && !ctx.data.revealed) showPair(ctx); },
      buttons(ctx) {
        if (ctx.data.reveal) return [{ id: 'next', label: 'Next', primary: true, enabled: !!ctx.data.revealed, run: () => ICM.engine.solve(ctx.data.origin, ctx.data.answer) }];
        // Try again clears the slots: the learner chooses again rather than resubmitting the same pair
        return [{ id: 'retry', label: 'Try again', primary: true, run: () => { store.clearSelected(ctx.data.origin); ICM.engine.go(ctx.data.origin, { replace: true, retry: true }); } }];
      }
    };
  }
  /** second wrong try: fresh cubes carry a correct pair into the equation, which now holds as a true statement */
  function showPair(ctx) {
    const d = ctx.data, p = d.answer, t = d.t;
    const line = `Here is a pair that works: ${p.a} × ${p.b} = ${t}.`;
    ctx.say(line, [
      { on: 'pair', run: () => {
          const nA = ICM.cube(p.a, { size: CUBE, state: 'selected' }), nB = ICM.cube(p.b, { size: CUBE, state: 'selected' });
          d.row.el.replaceChild(nA, d.A); d.row.el.replaceChild(nB, d.B); d.A = nA; d.B = nB;
          d.row.el.setAttribute('aria-label', `${p.a} times ${p.b} equals ${t}`);
          motion.enter(nA, 0, 380); motion.enter(nB, 120, 380);
          // the wrong attempt's proof line has done its job; the equation itself now carries the answer
          ICM.anim(d.proof, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
      } },
      { on: String(t), run: () => { motion.correct(d.A, 0); motion.correct(d.B, 140); motion.pulse(d.T, 280); ICM.sfx.bell(); ctx.cheer(); } }
    ]).then(() => { d.revealed = true; ctx.refresh(); });
  }

  /* ---------------- 004 swap → 005 ---------------- */
  function swapPage(o) {
    return {
      id: o.id, src: o.src, kind: 'explain', view: 'pair', layout: 'stack', fit: false, group: o.group, concept: o.concept, path: 'main', line: o.line, skipOnBack: true, frameOf: o.from,
      build(ctx) {
        const p = store.pairDiscoveredAt(o.target, o.from) || { a: 2, b: 3 };
        stageSlab(ctx);
        const row = eq([p.a, '×', p.b, '=', o.target], { size: CUBE, state: 'right' });
        row.cubes[2].dataset.state = 'warm';
        centreAt(row.el, 595, EQ_TOP); ctx.root.append(row.el);
        ctx.data.row = row;
        shelf(ctx, store.pairsBefore(o.target, o.from), { slot: true });
      },
      cues(ctx) {
        const [A, B] = ctx.data.row.cubes;
        return [{ on: 'swap', run: () => fx.swap(A, B, { duration: 820 }) }];
      },
      buttons: () => [],
      ready(ctx) { if (!ctx.instant) ICM.scene.after(120, () => ICM.engine.go(o.next)); },
      next: o.next
    };
  }
  function productSame(o) {
    return {
      id: o.id, src: o.src, kind: 'explain', view: 'pair', layout: 'stack', fit: false, group: o.group, concept: o.concept, path: 'main', line: o.line,
      build(ctx) {
        const p = store.pairDiscoveredAt(o.target, o.from) || { a: 2, b: 3 };
        stageSlab(ctx);
        const row = eq([p.b, '×', p.a, '=', o.target], { size: CUBE, state: 'right' });
        row.cubes[2].dataset.state = 'warm';
        centreAt(row.el, 595, EQ_TOP); ctx.root.append(row.el);
        ctx.data.row = row;
        shelf(ctx, store.pairsBefore(o.target, o.from), { slot: true });
      },
      cues(ctx) { const T = ctx.data.row.cubes[2]; return [{ on: 'product', run: () => motion.glow(T) }, { on: 'same', run: () => { motion.pulse(T); ICM.sfx.chime(); } }]; },
      next: o.next
    };
  }
  function bothOrders(o) {
    return {
      id: o.id, src: o.src, kind: 'explain', view: 'pair', layout: 'stack', fit: false, group: o.group, concept: o.concept, path: 'main', line: o.line,
      build(ctx) {
        const p = store.pairDiscoveredAt(o.target, o.from) || { a: 2, b: 3, key: '2x3' };
        ctx.data.p = p;
        // both orders stacked, from the pair the learner found (review, screen 6); the note sits inside the panel
        stageSlab(ctx, SHELF.orders);
        const r1 = eq([p.a, '×', p.b, '=', o.target], { size: 'md', state: 'right', label: `${p.a} times ${p.b} equals ${o.target}` });
        const r2 = eq([p.b, '×', p.a, '=', o.target], { size: 'md', state: 'right', label: `${p.b} times ${p.a} equals ${o.target}` });
        r1.cubes[2].dataset.state = 'warm'; r2.cubes[2].dataset.state = 'warm';
        centreAt(r1.el, 595, ORDERS.r1); centreAt(r2.el, 595, ORDERS.r2);
        ctx.root.append(r1.el, r2.el);
        const note = h('div', { class: 'note note--warm', text: 'Count this pair only once.' });
        centreAt(note, 595, ORDERS.note); note.style.visibility = 'hidden'; ctx.root.append(note);
        // a bracket on the right joins the two orders into one pair (drawn on "same")
        const svg = svgLayer(ctx.root, 3);
        const brace = svgPath(svg, 'M0 0', '#FFDA69', 5, { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
        brace.style.visibility = 'hidden';
        Object.assign(ctx.data, { r1, r2, note, brace });
        ctx.data.shelf = shelf(ctx, [], { y: SHELF.orders, slot: true });
      },
      cues(ctx) {
        const d = ctx.data;
        return [
          { on: 'both', run: () => { motion.pulse(d.r1.el); motion.pulse(d.r2.el, 120); } },
          { on: 'same', run: () => {
              // two orders, one pair: both equations stay true and visible; a bracket joins them, and ONE chip leaves it for the shelf
              const a = local(d.r1.cubes[2]), b = local(d.r2.cubes[2]), x = Math.max(a.x + a.w, b.x + b.w) + 26;
              d.brace.setAttribute('d', `M${x - 14} ${a.cy} L${x} ${a.cy} L${x} ${b.cy} L${x - 14} ${b.cy} M${x} ${(a.cy + b.cy) / 2} L${x + 18} ${(a.cy + b.cy) / 2}`);
              d.brace.style.visibility = ''; fx.draw(d.brace, { duration: 380 });
              motion.glow(d.r1.cubes[2]); motion.glow(d.r2.cubes[2]);
              d.note.style.visibility = ''; motion.fadeIn(d.note, 320);
              return ICM.scene.after(420).then(alive => {
                if (!alive) return;
                const dst = d.shelf.add(d.p, true);
                return fx.transfer(d.brace, dst, { duration: 560, ghost: chip(pairText(d.p.a, d.p.b), { state: 'right' }) });
              });
          } }
        ];
      },
      next: o.next
    };
  }

  /* ---------------- summaries (010, 016, 030, 031) ---------------- */
  function summary(o) {
    return {
      id: o.id, src: o.src, kind: 'summary', view: 'pair', layout: 'stack', group: o.group, concept: o.concept, path: 'main', milestone: o.milestone,
      line: o.line,
      build(ctx) {
        const t = o.target;
        let ps = store.pairsFor(t).map(p => ({ a: Math.min(p.a, p.b), b: Math.max(p.a, p.b) }));
        if (o.all) ps = M.pairs(t).map(([a, b]) => ({ a, b }));
        ps.sort((x, y) => x.a - y.a);
        ctx.data.ps = ps;
        const n = ps.length, small = n > 2;
        // same grid as the pair panel: padding, then rows one gap apart, then the "2 pairs" count, then padding
        const rowH = small ? 80 : EQ_MD_H, gap = small ? SP.sm : SP.md;
        const height = k => { const s = k > 2, rows = k * (s ? 80 : EQ_MD_H) + (k - 1) * (s ? SP.sm : SP.md); return PAD + rows + (o.count ? SP.md + NOTE_H : 0) + PAD; };
        // however many pairs the learner found, the panel is centred on the place the fullest summary takes,
        // so this screen sits centred in the stage like every other (one frame serves every count)
        const y0 = Math.round((height(Math.max(n, M.pairs(t).length)) - height(n)) / 2);
        const top = y0 + PAD;
        const rowsEnd = top + n * rowH + (n - 1) * gap;
        const countTop = rowsEnd + SP.md;
        slab(ctx.root, 250, y0, 690, height(n));
        ctx.data.rows = ps.map((p, i) => {
          const r = eq([p.a, '×', p.b, '=', t], { size: small ? 'sm' : 'md', state: 'right', opSize: small ? 'sm' : null });
          r.cubes[2].dataset.state = 'warm';
          centreAt(r.el, 595, top + i * (rowH + gap)); ctx.root.append(r.el); return r;
        });
        if (o.count) { const c = h('div', { class: 'note note--warm', text: n === 1 ? '1 pair' : `${n} pairs` }); centreAt(c, 595, countTop); ctx.root.append(c); }
      },
      cues(ctx) {
        return [{ on: o.cueWord || 'start', run: () => { ctx.data.rows.forEach((r, i) => motion.pulse(r.el, i * 160)); ICM.sfx.chime(); } }];
      },
      next: o.next
    };
  }

  ICM.views = Object.assign(ICM.views || {}, { pair: { question, success, retry, swapPage, productSame, bothOrders, summary, shelf, pairText } });
})(window.ICM = window.ICM || {});
