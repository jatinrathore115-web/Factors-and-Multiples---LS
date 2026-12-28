/* Ice Cave Maths • connecting the two roles (127–133): brackets, role labels, drag-to-label. */
(function (ICM) {
  'use strict';
  const V = ICM.v;
  const { h, place, centreAt, slab, eq, local, svgLayer, svgPath, bracketPath } = V;
  const store = ICM.store, motion = ICM.motion, fx = ICM.fx;
  /* Layout grid (work units, the lesson's 8-unit scale): every roles panel starts at the top of its frame with PAD of
     padding, the diagram sits as low as its top labels need, and the panel ends PAD under its last block. The engine
     centres each screen in the band, so the panel's own padding is what must be even. */
  const PAD = 32, CUBE = 132, LAB_H = 45, NOTE_H = 42;
  const HEAD = { labels: 110, drops: 176 };              // room above the cube row: role labels (127–131, 133) or drop zones (132)
  const eqTop = targets => PAD + (targets ? HEAD.drops : HEAD.labels);
  const labelsEnd = y => y + CUBE + 58 + LAB_H;          // the "Multiple of …" label under the product
  const TRAY_GAP = 48, TRAY_H = 76;
  // 132's panel: with the label tray, and hugging the diagram once both labels are placed
  const SLAB_FULL = eqTop(true) + CUBE + TRAY_GAP + TRAY_H + PAD, SLAB_DONE = eqTop(true) + CUBE + PAD;

  /** live diagram: a × b = p with an optional factors bracket and a multiple stem */
  function diagram(ctx, a, b, p, o) {
    o = o || {};
    const d = {};
    // the panel hugs the diagram (review rule 2); it stretches between screens when notes or the label tray join it
    const y = d.eqY = eqTop(!!o.targets);
    const sl = slab(ctx.root, 100, 0, 990, o.slabH || labelsEnd(y) + PAD); sl.dataset.carry = 'roles-slab'; sl.dataset.carryBox = '1';
    d.slab = sl;
    d.row = eq([a, '×', b, '=', p], { size: 'lg', label: `${a} times ${b} equals ${p}` });
    d.row.cubes[0].dataset.state = 'idle'; d.row.cubes[1].dataset.state = 'idle'; d.row.cubes[2].dataset.state = 'lilac';
    centreAt(d.row.el, 595, y); ctx.root.append(d.row.el);
    d.svg = svgLayer(ctx.root, 2);
    // geometry from the live layout, in logical units
    const A = local(d.row.cubes[0]), B = local(d.row.cubes[1]), P = local(d.row.cubes[2]);
    d.geo = { A, B, P };
    const by = A.y - 26;
    // on the drag check the brackets stay neutral white until Check (review, screen 132): it tests the idea, not colour matching
    d.fBr = svgPath(d.svg, bracketPath(A.cx, B.cx, by, 18, o.targets ? by - 46 : by - 34), o.targets ? '#e8fcff' : '#56E6A4', 5);
    d.mStem = o.targets ? svgPath(d.svg, `M${P.cx} ${P.y - 8} L${P.cx} ${by - 46}`, '#e8fcff', 5) : svgPath(d.svg, `M${P.cx} ${P.y + P.h + 8} L${P.cx} ${P.y + P.h + 52}`, '#c9b5ff', 5);
    if (o.targets) d.row.cubes[2].dataset.state = 'idle'; // the product is not purple yet either: colour would give the answer away
    d.colour = () => { d.fBr.setAttribute('stroke', '#56E6A4'); d.mStem.setAttribute('stroke', '#c9b5ff'); d.row.cubes[2].dataset.state = 'lilac'; fx.draw(d.fBr, { duration: 420 }); fx.draw(d.mStem, { duration: 360, delay: 120 }); };
    if (!o.targets) {
      d.fLab = h('div', { class: 'rolelabel rolelabel--f', text: `Factors of ${p}` }); place(d.fLab, (A.cx + B.cx) / 2, by - 84); d.fLab.style.transform = 'translateX(-50%)';
      d.mLab = h('div', { class: 'rolelabel rolelabel--m', text: `Multiple of ${a} and ${b}` }); place(d.mLab, P.cx, P.y + P.h + 58); d.mLab.style.transform = 'translateX(-50%)';
      ctx.root.append(d.fLab, d.mLab);
    }
    const hideF = () => { d.fBr.style.visibility = 'hidden'; if (d.fLab) d.fLab.style.visibility = 'hidden'; };
    const hideM = () => { d.mStem.style.visibility = 'hidden'; if (d.mLab) d.mLab.style.visibility = 'hidden'; };
    if (!o.showF) hideF();
    if (!o.showM) hideM();
    d.showF = () => { d.fBr.style.visibility = ''; fx.draw(d.fBr, { duration: 420 }); if (d.fLab) { d.fLab.style.visibility = ''; motion.fadeIn(d.fLab, 220, 300); } ICM.sfx.pop(); };
    d.showM = () => { d.mStem.style.visibility = ''; fx.draw(d.mStem, { duration: 360 }); if (d.mLab) { d.mLab.style.visibility = ''; motion.fadeIn(d.mLab, 200, 300); } ICM.sfx.pop(); };
    return d;
  }

  function rolePage(o) {
    // phase: 'carry' | 'build' | 'factors' | 'multiple' | 'both' | 'transfer'
    return {
      id: o.id, src: o.src, kind: 'explain', view: 'roles', group: o.group, concept: o.concept, path: 'main', line: o.line, milestone: o.milestone,
      build(ctx) {
        const d = ctx.data;
        if (o.phase === 'carry') {
          const sl = slab(ctx.root, 420, 80, 350, 260); sl.dataset.carry = 'roles-slab'; sl.dataset.carryBox = '1'; // the panel opens out into 128's
          d.six = ICM.cube(6, { size: 'xl', state: 'idle' }); d.six.dataset.carry = 'n6'; place(d.six, 517, 130); ctx.root.append(d.six);
          return;
        }
        const [a, b, p] = o.eq;
        // 133's two notes stack under the diagram, one gap below the label and a small gap apart, inside the panel
        const notesTop = labelsEnd(eqTop(false)) + 24, noteStep = NOTE_H + 8;
        const slabH = o.notes ? notesTop + o.notes.length * noteStep - 8 + PAD : null;
        Object.assign(d, diagram(ctx, a, b, p, { showF: ['both', 'transfer', 'multiple'].includes(o.phase), showM: ['both', 'transfer'].includes(o.phase), slabH }));
        if (d.row && d.row.cubes) d.row.cubes[0].dataset.carry = 'n' + a; // 127's 6 flies into the equation
        if (o.phase === 'build') { d.row.cubes.slice(1).forEach(c => (c.style.visibility = 'hidden')); d.row.ops.forEach(x => (x.style.visibility = 'hidden')); }
        if (o.phase === 'multiple') { d.fBr.style.opacity = '.45'; if (d.fLab) d.fLab.style.opacity = '.45'; }
        if (o.notes) d.notes = o.notes.map((t, i) => { const n = h('div', { class: 'note', text: t }); centreAt(n, 595, notesTop + i * noteStep, 1100); ctx.root.append(n); n.style.visibility = 'hidden'; return n; });
      },
      cues(ctx) {
        const d = ctx.data;
        if (o.phase === 'carry') return [{ on: 'connected', run: () => motion.pulse(d.six) }];
        const [A, B, P] = d.row.cubes;
        if (o.phase === 'build') return [{ on: 'connects', run: () => {
          d.row.ops[0].style.visibility = ''; B.style.visibility = ''; motion.enter(B, 0);
          return ICM.scene.after(380, () => { d.row.ops[1].style.visibility = ''; P.style.visibility = ''; motion.enter(P, 0); });
        } }];
        if (o.phase === 'factors') return [
          { on: String(o.eq[0]), run: () => motion.focus(A) },
          { on: String(o.eq[1]), run: () => motion.focus(B) },
          { on: 'factors', run: () => { motion.focus(A, false); motion.focus(B, false); A.dataset.state = 'right'; B.dataset.state = 'right'; d.showF(); } }];
        if (o.phase === 'multiple') return [{ on: String(o.eq[2]), run: () => { motion.focus(P); } }, { on: 'multiple', run: () => { motion.focus(P, false); d.showM(); motion.pulse(P, 200); } }];
        if (o.phase === 'both' || o.phase === 'transfer') {
          A.dataset.state = 'right'; B.dataset.state = 'right';
          const cues = [
            { on: 'factors', run: () => { if (d.fLab) motion.pulse(d.fLab); motion.pulse(A); motion.pulse(B, 80); } },
            { on: 'multiple', run: () => { if (d.mLab) motion.pulse(d.mLab); motion.pulse(P); } }];
          if (o.phase === 'both') cues.push({ on: 'both', run: () => { [A, B, P].forEach((c, i) => motion.pulse(c, i * 90)); } });
          if (d.notes) cues.push({ on: 'end', run: () => d.notes.forEach((n, i) => { n.style.visibility = ''; motion.enter(n, i * 500, 360); }) });
          return cues;
        }
        return [];
      },
      next: o.next, nextLabel: o.nextLabel
    };
  }

  /* ---------------- 132 drag the labels ---------------- */
  function dragLabels(o) {
    const [a, b, p] = o.eq;
    return {
      id: o.id, src: o.src, kind: 'question', view: 'roles', group: o.group, concept: o.concept, path: 'main', line: o.line,
      build(ctx) {
        const d = ctx.data;
        Object.assign(d, diagram(ctx, a, b, p, { showF: true, showM: true, targets: true, slabH: SLAB_FULL }));
        const { A, B, P } = d.geo;
        const by = A.y - 26;
        // larger drop zones (review, screen 132): a drag lands on the first attempt
        const mkDrop = (role, cx, w, label) => {
          const el = h('button', { class: 'drop', type: 'button', 'aria-label': label + ', empty' });
          place(el, cx, by - 46 - 104, w, 100); el.style.transform = 'translateX(-50%)';
          el.dataset.role = role; ctx.root.append(el); return el;
        };
        d.drops = { f: mkDrop('f', (A.cx + B.cx) / 2, 340, `Label for ${a} and ${b}`), m: mkDrop('m', P.cx, 260, `Label for ${p}`) };
        d.tray = h('div', { class: 'tray-labels', role: 'group', 'aria-label': 'Labels' }); centreAt(d.tray, 595, d.eqY + CUBE + TRAY_GAP, 700); d.tray.style.display = 'flex'; d.tray.style.justifyContent = 'center';
        ctx.root.append(d.tray);
        d.labels = {};
        ['multiple', 'factors'].forEach(k => {
          const el = h('button', { class: 'label-tag', type: 'button', 'aria-pressed': 'false', text: k === 'factors' ? 'Factors' : 'Multiple' });
          el.dataset.k = k; d.labels[k] = el; d.tray.append(el);
        });
        // restore placement from data (idempotent rebuild)
        d.place = Object.assign({ f: null, m: null }, store.getSelected(o.id, {}));
        if (store.s.completedChecks[o.id]) d.place = { f: 'factors', m: 'multiple' };
        d.done = !!store.s.completedChecks[o.id];
        render(ctx);
        if (d.done) hug(ctx, false);
        wire(ctx);
        d.focus = d.labels.multiple;
      },
      cues(ctx) { return [{ on: 'labels', run: () => Object.values(ctx.data.labels).forEach((l, i) => motion.enter(l, i * 120)) }]; },
      buttons(ctx) {
        const d = ctx.data;
        if (d.done) return [{ id: 'next', label: 'Next', primary: true, run: () => ICM.engine.go(o.next) }];
        return [{ id: 'check', label: 'Check', primary: true, enabled: !!(d.place.f && d.place.m), run: () => check(ctx) }];
      }
    };

    function render(ctx) {
      const d = ctx.data;
      for (const k of ['factors', 'multiple']) {
        const el = d.labels[k];
        const at = d.place.f === k ? 'f' : d.place.m === k ? 'm' : null;
        const home = at ? d.drops[at] : d.tray;
        if (el.parentElement !== home) home.append(el);
        el.setAttribute('aria-label', (k === 'factors' ? 'Factors' : 'Multiple') + (at ? (at === 'f' ? `, placed over ${a} and ${b}` : `, placed over ${p}`) : ', in the tray'));
      }
      for (const [r, el] of Object.entries(d.drops)) {
        el.classList.toggle('is-ok', d.done);
        el.setAttribute('aria-label', (r === 'f' ? `Label for ${a} and ${b}` : `Label for ${p}`) + (d.place[r] ? `: ${d.place[r]}` : ', empty'));
      }
      if (d.done) { d.labels.factors.classList.add('is-placed-ok'); d.labels.multiple.classList.add('is-placed-ok'); }
      store.setSelected(o.id, Object.assign({}, d.place));
      ctx.refresh();
    }

    function put(ctx, k, role) {
      const d = ctx.data;
      if (d.done) return;
      ctx.restore(); // the "Not quite" line was about the last answer: back to the instruction as soon as a label moves
      const from = d.place.f === k ? 'f' : d.place.m === k ? 'm' : null;
      if (role) {
        const occupant = d.place[role];
        if (from) d.place[from] = null;
        if (occupant && occupant !== k) { if (from) d.place[from] = occupant; } // swap
        d.place[role] = k;
      } else if (from) d.place[from] = null; // undo: back to tray
      clearSel(ctx);
      const el = d.labels[k]; const fl = fx.flip(el);
      render(ctx); fl.play({ duration: 320 });
      ICM.sfx.click();
    }
    /* once both labels sit on the diagram the label tray is empty: it folds away and the panel hugs the diagram (rule 2) */
    function hug(ctx, animate) {
      const d = ctx.data;
      d.tray.style.display = 'none';
      d.slab.style.height = `calc(var(--u)*${SLAB_DONE})`;
      if (animate) ICM.anim(d.slab, [{ height: `calc(var(--u)*${SLAB_FULL})` }, { height: `calc(var(--u)*${SLAB_DONE})` }], { duration: 520, delay: 160, easing: 'cubic-bezier(.3,0,.2,1)' });
    }
    function clearSel(ctx) { ctx.data.sel = null; Object.values(ctx.data.labels).forEach(l => l.setAttribute('aria-pressed', 'false')); Object.values(ctx.data.drops).forEach(x => x.classList.remove('is-hot')); }

    function wire(ctx) {
      const d = ctx.data, sig = ICM.scene.signal;
      for (const [k, el] of Object.entries(d.labels)) {
        let start = null, ghost = null, moved = false, pid = null;
        el.addEventListener('pointerdown', e => {
          if (!ctx.isReady() || d.done || e.button > 0) return;
          start = { x: e.clientX, y: e.clientY }; moved = false; pid = e.pointerId;
          try { el.setPointerCapture(pid); } catch (er) { /* ignore */ }
        }, { signal: sig });
        el.addEventListener('pointermove', e => {
          if (!start || e.pointerId !== pid) return;
          if (!moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 8) return;
          if (!moved) {
            moved = true;
            ghost = el.cloneNode(true); ghost.classList.add('label-ghost'); ghost.setAttribute('aria-hidden', 'true');
            document.querySelector('.layer-pop').append(ghost); el.classList.add('is-dragging');
          }
          const pr = document.querySelector('.layer-pop').getBoundingClientRect();
          ghost.style.left = (e.clientX - pr.left) + 'px'; ghost.style.top = (e.clientY - pr.top) + 'px';
          const over = hit(d, e.clientX, e.clientY);
          Object.values(d.drops).forEach(x => x.classList.toggle('is-hot', x === over));
        }, { signal: sig });
        const end = e => {
          if (!start || e.pointerId !== pid) return;
          try { el.releasePointerCapture(pid); } catch (er) { /* ignore */ }
          const wasMoved = moved; start = null; moved = false;
          if (ghost) { ghost.remove(); ghost = null; }
          el.classList.remove('is-dragging');
          if (!wasMoved) return; // a tap is handled by click
          const over = e.type === 'pointerup' ? hit(d, e.clientX, e.clientY) : null;
          el._suppressClick = true; setTimeout(() => (el._suppressClick = false), 0);
          if (over) put(ctx, k, over.dataset.role);
          else if (d.place.f === k || d.place.m === k) put(ctx, k, null); // a placed label dropped outside goes back to the tray
          else { clearSel(ctx); const fl = fx.flip(el); render(ctx); fl.play(); } // outside drop returns home
        };
        el.addEventListener('pointerup', end, { signal: sig });
        el.addEventListener('pointercancel', end, { signal: sig });
        el.addEventListener('click', e => {
          e.stopPropagation();
          if (el._suppressClick || !ctx.isReady() || d.done) return;
          const placed = d.place.f === k || d.place.m === k;
          if (placed && d.sel !== k) { put(ctx, k, null); return; } // tap a placed label to take it back
          if (d.sel === k) { clearSel(ctx); return; }
          clearSel(ctx); d.sel = k; el.setAttribute('aria-pressed', 'true'); Object.values(d.drops).forEach(x => x.classList.add('is-hot'));
          ICM.sfx.click();
        }, { signal: sig });
      }
      for (const [role, el] of Object.entries(d.drops)) {
        el.addEventListener('click', e => {
          if (e.target !== el) return;
          if (!ctx.isReady() || d.done || !d.sel) return;
          put(ctx, d.sel, role);
          el.focus();
        }, { signal: sig });
      }
    }
    function hit(d, x, y) {
      // generous margin; the nearest zone wins when the margins meet
      let best = null, bd = Infinity;
      for (const el of Object.values(d.drops)) {
        const r = el.getBoundingClientRect(), m = 28;
        if (x >= r.left - m && x <= r.right + m && y >= r.top - m && y <= r.bottom + m) {
          const dd = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)); if (dd < bd) { bd = dd; best = el; }
        }
      }
      return best;
    }

    function check(ctx) {
      const d = ctx.data;
      const okF = d.place.f === 'factors', okM = d.place.m === 'multiple';
      store.recordAttempt(o.id, Object.assign({}, d.place), okF && okM);
      if (okF && okM) {
        store.complete(o.id); d.done = true; render(ctx);
        d.labels.factors.classList.add('is-placed-ok'); d.labels.multiple.classList.add('is-placed-ok');
        d.colour(); // the brackets take their colours only now
        hug(ctx, true);
        motion.correct(d.row.cubes[0]); motion.correct(d.row.cubes[1], 120); motion.pulse(d.row.cubes[2], 240);
        ICM.sfx.bell(); ctx.cheer();
        ctx.say(`That's right! ${a} and ${b} are factors of ${p}. ${p} is a multiple of ${a} and ${b}.`);
        return;
      }
      ICM.sfx.wrong();
      // two-tries rule (review, screen 132): a hint first, the answer second
      if (store.wrongCount(o.id) >= 2) {
        const fl = Object.values(d.labels).map(el => fx.flip(el));
        d.place = { f: 'factors', m: 'multiple' }; store.complete(o.id); d.done = true; render(ctx);
        fl.forEach(f => f.play({ duration: 520 }));
        d.labels.factors.classList.add('is-placed-ok'); d.labels.multiple.classList.add('is-placed-ok');
        d.colour(); hug(ctx, true);
        ctx.say(`${a} and ${b} are multiplied, so they are factors. ${p} is the product, so it is a multiple.`, [
          { on: 'factors', run: () => { motion.correct(d.row.cubes[0]); motion.correct(d.row.cubes[1], 120); motion.pulse(d.labels.factors); } },
          { on: 'multiple', run: () => { motion.pulse(d.row.cubes[2]); motion.pulse(d.labels.multiple); ctx.cheer(); } }]);
        return;
      }
      // the incorrect label's ice casing cracks and the label returns to its tray; the true equation stays
      const wrongKeys = [];
      if (!okF && d.place.f) wrongKeys.push(d.place.f);
      if (!okM && d.place.m && !wrongKeys.includes(d.place.m)) wrongKeys.push(d.place.m);
      const line = d.place.f === 'multiple'
        ? 'Not quite! Which numbers did we multiply? Those are the factors.'
        : 'Not quite! Which number is the product? That one is the multiple.';
      wrongKeys.forEach((k, i) => {
        const el = d.labels[k];
        const r = el.getBoundingClientRect(), L = document.querySelector('.layer-ghost').getBoundingClientRect();
        const shell = el.cloneNode(true); shell.setAttribute('aria-hidden', 'true');
        shell.style.cssText += `;position:absolute;left:${r.left - L.left}px;top:${r.top - L.top}px;width:${r.width}px;height:${r.height}px;margin:0;`;
        document.querySelector('.layer-ghost').append(shell);
        if (d.place.f === k) d.place.f = null; if (d.place.m === k) d.place.m = null;
        render(ctx); motion.retry(el, 500 + i * 80);
        fx.fracture(shell, { seed: 132 + i }).then(() => shell.remove());
      });
      ctx.say(line);
    }
  }

  ICM.views = Object.assign(ICM.views || {}, { roles: { diagram, rolePage, dragLabels } });
})(window.ICM = window.ICM || {});
