/* Ice Cave Maths • pair builder: find two numbers that multiply to a pinned target.
   Pages 002–016 and 021–031. Selections live in the store; every page rebuilds from data. */
(function (ICM) {
  'use strict';
  const { h, place, centreAt, slab, eq, chip, eqText, socket, wait, U, local, svgLayer, svgPath } = ICM.v;
  const M = ICM.math, store = ICM.store, motion = ICM.motion, fx = ICM.fx;
  const range = n => Array.from({ length: n }, (_, i) => i + 1);
  const EQ_TOP = 150;            // keeps room above for a picker of 24 values
  const pairText = (a, b) => `${a} × ${b}`;

  function shelf(ctx, pairs, o) {
    o = o || {};
    const el = h('div', { class: 'shelf', role: 'list', 'aria-label': 'Pairs found' });
    if (pairs.length || o.always) el.append(h('div', { class: 'shelf__label', text: o.label || 'Pairs found' }));
    const chips = pairs.map(p => { const c = chip(pairText(p.a, p.b), { key: p.key, state: o.state || 'right' }); c.setAttribute('role', 'listitem'); el.append(c); return c; });
    ctx.root.append(el);
    return { el, chips, add(p, pending) { const c = chip(pairText(p.a, p.b), { key: p.key, state: o.state || 'right' }); c.setAttribute('role', 'listitem'); if (!el.querySelector('.shelf__label')) el.prepend(h('div', { class: 'shelf__label', text: o.label || 'Pairs found' })); if (pending) c.classList.add('is-pending'); el.append(c); return c; } };
  }

  function stageSlab(ctx) { slab(ctx.root, 160, EQ_TOP - 46, 870, 236); }

  function targetCube(t, state) { const c = ICM.cube(t, { size: 'lg', state: state || 'warm' }); c.setAttribute('aria-label', 'target ' + t); c.dataset.carry = 'n' + t; return c; }

  /* ---------------- question: choose a pair ---------------- */
  /**
   * Three choices per cube (never more). Each set leaves at least one valid pair open and keeps the brief's
   * wrong examples possible (2 × 2 for 6, 3 × 4 for 15, 3 × 6 for 24). Sets depend only on pairs found
   * before this state, so they stay the same on retry and on Back.
   */
  function pairOptions(t, id) {
    if (t === 6) return [[1, 2, 3], [2, 3, 6]];     // 1 × 6, 2 × 3 (2 and 3 in either order); 2 × 2 misses
    if (t === 15) return [[1, 3, 5], [4, 5, 15]];   // 1 × 15, 3 × 5; 3 × 4 misses
    const all = M.pairs(t).sort((p, q) => (p[0] === 1 ? 1e9 : p[0]) - (q[0] === 1 ? 1e9 : q[0])); // the PDF sample order: 2 × 12, 3 × 8, 4 × 6, then 1 × 24
    const found = new Set(store.pairsBefore(t, id).map(p => p.key));
    const take = all.filter(p => !found.has(M.key(p[0], p[1]))).slice(0, 2);
    for (const p of all) { if (take.length >= 2) break; if (!take.includes(p)) take.push(p); } // a found pair gets the usual 'already found' reply
    const firsts = take.map(p => p[0]), seconds = take.map(p => p[1]);
    const d1 = [5, 7, 9, 10, 11].find(x => t % x !== 0 && !firsts.includes(x));
    const d2 = [6, 9, 10, 18].find(x => !seconds.includes(x));
    const sort = a => [...new Set(a)].sort((x, y) => x - y);
    return [sort([...firsts, d1]), sort([...seconds, d2])];
  }

  function question(o) {
    // o: { id, src, target, line, fail, success(count)→id, firstEncounter, explore (24: Add pair + Done) }
    return {
      id: o.id, src: o.src, kind: 'question', view: 'pair', group: o.group, concept: o.concept, path: 'main',
      line: o.line,
      build(ctx) {
        const t = o.target;
        stageSlab(ctx);
        const sel = (store.getSelected(o.id, [null, null]) || [null, null]).slice();
        ctx.data.sel = sel;
        const opts = pairOptions(t, o.id); // at most three choices per cube
        const mk = (i, label) => socket(ctx, {
          value: sel[i], options: opts[i], cols: 3, title: label, label: label,
          onPick: v => { sel[i] = v; store.setSelected(o.id, sel.slice()); ctx.refresh(); }
        });
        const A = mk(0, 'First number'), B = mk(1, 'Second number');
        const T = targetCube(t);
        const row = eq([A, '×', B, '=', T], { label: `blank times blank equals ${t}` });
        row.ops[1].classList.add('is-claim');            // an untested claim never reads as a true equality
        centreAt(row.el, 595, EQ_TOP); ctx.root.append(row.el);
        ctx.data.A = A; ctx.data.B = B; ctx.data.T = T;
        const saved = store.pairsBefore(t, o.id);
        ctx.data.shelf = shelf(ctx, saved);
        if (!ctx.instant) { A.style.visibility = 'hidden'; B.style.visibility = 'hidden'; }
        if (o.firstEncounter) {
          const hint = h('div', { class: 'note note--soft', text: 'Tap each cube to choose a number.' });
          centreAt(hint, 595, EQ_TOP + 190); hint.style.visibility = 'hidden'; ctx.root.append(hint); ctx.data.hint = hint;
        }
        ctx.data.focus = A;
      },
      cues(ctx) {
        return [
          { on: 'start', run: () => { motion.enter(ctx.data.T, 0, 360); } },
          { on: 'end', run: () => {
              // reveal the two sockets on the last word of the question
              [ctx.data.A, ctx.data.B].forEach((s, i) => { s.style.visibility = ''; ctx.retry ? motion.retry(s, i * 90) : motion.enter(s, i * 90); });
              if (ctx.data.hint) { ctx.data.hint.style.visibility = ''; motion.fadeIn(ctx.data.hint, 260); }
              ctx.bird('look');
          } }
        ];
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
      id: o.id, src: o.src, kind: 'confirm', view: 'pair', group: o.group, concept: o.concept, path: 'main', line: o.line,
      build(ctx) {
        const t = o.target;
        const p = store.pairDiscoveredAt(t, o.from) || store.pairsFor(t)[0] || { a: 1, b: t, key: M.key(1, t) };
        ctx.data.p = p;
        stageSlab(ctx);
        const row = eq([p.a, '×', p.b, '=', t], { label: `${p.a} times ${p.b} equals ${t}` });
        row.cubes[0].dataset.state = 'selected'; row.cubes[1].dataset.state = 'selected'; row.cubes[2].dataset.state = 'warm';
        centreAt(row.el, 595, EQ_TOP); ctx.root.append(row.el);
        ctx.data.row = row;
        ctx.data.shelf = shelf(ctx, store.pairsBefore(t, o.from));
      },
      cues(ctx) {
        const c = ctx.data.row.cubes;
        const cues = [{ on: 'start', run: () => {
          // green runs through the operands and stops at the product
          motion.correct(c[0], 0); motion.correct(c[1], 140); motion.pulse(c[2], 300);
          ICM.sfx.bell(); ctx.bird('hop');
          return ICM.scene.after(520);
        } }];
        if (o.toShelf) cues.push({ on: 'end', run: () => {
          const dst = ctx.data.shelf.add(ctx.data.p, true);
          return fx.transfer(ctx.data.row.el, dst, { duration: 560, ghost: chip(pairText(ctx.data.p.a, ctx.data.p.b), { state: 'right' }) });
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
      id: o.id, src: o.src, kind: 'feedback', view: 'pair', group: o.group, concept: o.concept, path: 'main',
      line(ctx) { const a = ctx.data.att; return `${o.prefix} ${a.a} × ${a.b} gives ${a.product}.`; },
      build(ctx) {
        const origin = o.origins.includes(store.s.originQuestionId) ? store.s.originQuestionId : o.origins[0];
        ctx.data.origin = origin;
        const t = store.s.lastAttempt[origin] ? store.s.lastAttempt[origin].target : o.target;
        const att = store.s.lastAttempt[origin] || Object.assign({ target: t }, o.sample);
        ctx.data.att = att;
        stageSlab(ctx);
        // the attempt, in the same place the learner built it
        const A = ICM.cube(att.a, { size: 'lg', state: 'selected' }), B = ICM.cube(att.b, { size: 'lg', state: 'selected' });
        const T = targetCube(t);
        const row = eq([A, '×', B, '=', T], { label: `attempt ${att.a} times ${att.b}, target ${t}` });
        row.ops[1].classList.add('is-claim');
        centreAt(row.el, 595, EQ_TOP); ctx.root.append(row.el);
        // the proof: a true line that survives the fracture and stays through the retry
        const proof = h('div', { class: 'proof', role: 'img', 'aria-label': `${att.a} times ${att.b} equals ${att.product}, which does not equal ${t}` });
        const pA = h('span', { text: `${att.a} × ${att.b} = ` }), pP = h('span', { class: 't', text: String(att.product) }), pN = h('span', { class: 'ne', text: '≠' }), pT = h('span', { class: 't', text: String(t) });
        proof.append(pA, pP, ' ', pN, ' ', pT);
        centreAt(proof, 595, EQ_TOP + 176); ctx.root.append(proof);
        pP.style.visibility = 'hidden'; pN.style.visibility = 'hidden'; pT.style.visibility = 'hidden';
        Object.assign(ctx.data, { A, B, T, row, pP, pN, pT, proof });
        ctx.data.shelf = shelf(ctx, store.pairsFor(t));
        if (o.note) { const n = h('div', { class: 'note note--soft', text: o.note }); centreAt(n, 595, EQ_TOP + 244); ctx.root.append(n); ctx.data.note = n; n.style.visibility = 'hidden'; }
      },
      cues(ctx) {
        const d = ctx.data;
        return [
          { on: String(d.att.a), run: () => { motion.focus(d.A); motion.focus(d.B); } },
          { on: String(d.att.product), run: () => { d.pP.style.visibility = ''; motion.enter(d.pP, 0, 320); } },
          { on: 'end', run: () => {
              d.pN.style.visibility = ''; d.pT.style.visibility = ''; motion.fadeIn(d.pN, 0, 200); motion.pulse(d.T, 80);
              motion.focus(d.A, false); motion.focus(d.B, false);
              if (d.note) { d.note.style.visibility = ''; motion.fadeIn(d.note, 200); }
              // fracture only after the contrast is legible; the two-number attempt breaks together
              return ICM.scene.after(520).then(alive => alive && Promise.all([fx.fracture(d.A, { seed: 11 }), ICM.scene.after(60).then(a => a && fx.fracture(d.B, { seed: 29 }))]));
          } }
        ];
      },
      buttons(ctx) { return [{ id: 'retry', label: 'Try again', primary: true, run: () => ICM.engine.go(ctx.data.origin, { replace: true, retry: true }) }]; }
    };
  }

  /* ---------------- 004 swap → 005 ---------------- */
  function swapPage(o) {
    return {
      id: o.id, src: o.src, kind: 'explain', view: 'pair', group: o.group, concept: o.concept, path: 'main', line: o.line, skipOnBack: true,
      build(ctx) {
        const p = store.pairDiscoveredAt(o.target, o.from) || { a: 2, b: 3 };
        stageSlab(ctx);
        const row = eq([p.a, '×', p.b, '=', o.target], { state: 'right' });
        row.cubes[2].dataset.state = 'warm';
        centreAt(row.el, 595, EQ_TOP); ctx.root.append(row.el);
        ctx.data.row = row;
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
      id: o.id, src: o.src, kind: 'explain', view: 'pair', group: o.group, concept: o.concept, path: 'main', line: o.line,
      build(ctx) {
        const p = store.pairDiscoveredAt(o.target, o.from) || { a: 2, b: 3 };
        stageSlab(ctx);
        const row = eq([p.b, '×', p.a, '=', o.target], { state: 'right' });
        row.cubes[2].dataset.state = 'warm';
        centreAt(row.el, 595, EQ_TOP); ctx.root.append(row.el);
        ctx.data.row = row;
      },
      cues(ctx) { const T = ctx.data.row.cubes[2]; return [{ on: 'product', run: () => motion.glow(T) }, { on: 'same', run: () => { motion.pulse(T); ICM.sfx.chime(); } }]; },
      next: o.next
    };
  }
  function bothOrders(o) {
    return {
      id: o.id, src: o.src, kind: 'explain', view: 'pair', group: o.group, concept: o.concept, path: 'main', line: o.line,
      build(ctx) {
        const p = store.pairDiscoveredAt(o.target, o.from) || { a: 2, b: 3, key: '2x3' };
        ctx.data.p = p;
        slab(ctx.root, 230, 24, 730, 330);
        const r1 = eq([p.a, '×', p.b, '=', o.target], { size: 'md', state: 'right' });
        const r2 = eq([p.b, '×', p.a, '=', o.target], { size: 'md', state: 'right' });
        r1.cubes[2].dataset.state = 'warm'; r2.cubes[2].dataset.state = 'warm';
        centreAt(r1.el, 595, 50); centreAt(r2.el, 595, 200);
        ctx.root.append(r1.el, r2.el);
        const note = h('div', { class: 'note note--warm', text: 'Count this pair only once.' });
        centreAt(note, 595, 368); note.style.visibility = 'hidden'; ctx.root.append(note);
        // a bracket on the right joins the two orders into one pair (drawn on "same")
        const svg = svgLayer(ctx.root, 3);
        const brace = svgPath(svg, 'M0 0', '#FFDA69', 5, { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
        brace.style.visibility = 'hidden';
        Object.assign(ctx.data, { r1, r2, note, brace });
        ctx.data.shelf = shelf(ctx, []);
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
      id: o.id, src: o.src, kind: 'summary', view: 'pair', group: o.group, concept: o.concept, path: 'main', milestone: o.milestone,
      line: o.line,
      build(ctx) {
        const t = o.target;
        let ps = store.pairsFor(t).map(p => ({ a: Math.min(p.a, p.b), b: Math.max(p.a, p.b) }));
        if (o.all) ps = M.pairs(t).map(([a, b]) => ({ a, b }));
        ps.sort((x, y) => x.a - y.a);
        ctx.data.ps = ps;
        const n = ps.length;
        const rowH = n > 2 ? 92 : 130, top = n > 2 ? 18 : 56;
        slab(ctx.root, 250, top - 22, 690, rowH * n + 40);
        ctx.data.rows = ps.map((p, i) => {
          const r = eq([p.a, '×', p.b, '=', t], { size: n > 2 ? 'sm' : 'md', state: 'right', opSize: n > 2 ? 'sm' : null });
          r.cubes[2].dataset.state = 'warm';
          centreAt(r.el, 595, top + i * rowH); ctx.root.append(r.el); return r;
        });
        if (o.count) { const c = h('div', { class: 'note note--warm', text: n === 1 ? '1 pair' : `${n} pairs` }); centreAt(c, 595, top + rowH * n + 34); ctx.root.append(c); }
      },
      cues(ctx) {
        return [{ on: o.cueWord || 'start', run: () => { ctx.data.rows.forEach((r, i) => motion.pulse(r.el, i * 160)); ICM.sfx.chime(); } }];
      },
      next: o.next
    };
  }

  ICM.views = Object.assign(ICM.views || {}, { pair: { question, success, retry, swapPage, productSame, bothOrders, summary, shelf, pairText } });
})(window.ICM = window.ICM || {});
