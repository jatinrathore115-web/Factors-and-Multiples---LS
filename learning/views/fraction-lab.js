/* Ice Cave Maths • Fractions practice (F01–F10), an original, independently launchable path.
   Every symbolic fraction sits in one ice cube (stacked live numerator / rule / denominator).
   Quantity is shown only by equal-length strips and number lines, never by the cube. */
(function (ICM) {
  'use strict';
  const V = ICM.v;
  const { h, place, centreAt, slab, local, svgLayer, svgPath } = V;
  const M = ICM.math, store = ICM.store, motion = ICM.motion, fx = ICM.fx;
  const STRIP_X = 170, STRIP_W = 700;

  /* ---------- building blocks ---------- */
  function strip(ctx, o) {
    // o: { x, y, w, parts (n) | widths [fractions summing to 1], fills:[bool], toggle, onToggle, label, disabled }
    const n = o.widths ? o.widths.length : o.parts;
    const el = h(o.toggle || o.tap ? 'div' : 'div', { class: 'strip', role: o.toggle ? 'group' : 'img', 'aria-label': o.label || `a whole in ${n} parts` });
    if (o.tap) { el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0'); el.setAttribute('aria-pressed', 'false'); }
    place(el, o.x != null ? o.x : STRIP_X, o.y, o.w || STRIP_W, o.hgt || 86);
    const cells = [];
    for (let i = 0; i < n; i++) {
      const w = o.widths ? o.widths[i] : 1 / n;
      const c = h(o.toggle ? 'button' : 'div', { class: 'cell', style: `width:${(w * 100).toFixed(4)}%` });
      if (o.toggle) { c.type = 'button'; c.setAttribute('aria-pressed', 'false'); c.setAttribute('aria-label', `part ${i + 1} of ${n}`); }
      if (o.fills && o.fills[i]) c.classList.add('is-on');
      el.append(c); cells.push(c);
    }
    ctx.root.append(el);
    return { el, cells, n };
  }
  function syncCells(s, fills) { s.cells.forEach((c, i) => { c.classList.toggle('is-on', !!fills[i]); if (c.tagName === 'BUTTON') c.setAttribute('aria-pressed', String(!!fills[i])); }); }

  function fracCube(n, d, o) {
    o = o || {};
    const c = ICM.cube(null, { size: o.size || 'md', frac: { n, d }, state: o.state || 'idle' });
    if (n != null && d != null) c.setAttribute('aria-label', o.label || M.fracWords(n, d));
    return c;
  }
  function setFrac(c, n, d) { ICM.cube.set(c, null, { frac: { n, d } }); }

  /** choice buttons holding fraction cubes; selection recorded synchronously */
  function choices(ctx, list, o) {
    const row = h('div', { class: 'eq', role: 'radiogroup', 'aria-label': o.label || 'Choose a fraction', style: 'gap:calc(var(--u)*36)' });
    const btns = list.map(f => {
      const b = h('button', { class: 'tapcube', type: 'button', role: 'radio', 'aria-checked': 'false', 'aria-label': M.fracWords(f.n, f.d) });
      b.append(fracCube(f.n, f.d, { size: 'md', label: M.fracWords(f.n, f.d) })); b.dataset.key = f.n + '/' + f.d; b.f = f;
      b.setAttribute('aria-disabled', 'true');
      b.addEventListener('click', () => {
        if (!ctx.isReady() || ctx.data.solved) return;
        btns.forEach(x => { x.setAttribute('aria-pressed', String(x === b)); x.setAttribute('aria-checked', String(x === b)); });
        store.setSelected(ctx.id, b.dataset.key); ctx.data.choice = f; ICM.sfx.click(); motion.press(b.firstChild); ctx.refresh();
        o.onPick && o.onPick(f);
      }, { signal: ICM.scene.signal });
      row.append(b); return b;
    });
    ctx.onReady(() => btns.forEach(b => b.setAttribute('aria-disabled', 'false')));
    const prev = store.getSelected(ctx.id, null);
    if (prev) { const b = btns.find(x => x.dataset.key === prev); if (b) { b.setAttribute('aria-pressed', 'true'); b.setAttribute('aria-checked', 'true'); ctx.data.choice = b.f; } }
    centreAt(row, o.x || 595, o.y, 900); ctx.root.append(row);
    return { row, btns };
  }

  /** break a temporary copy of an answer, keep the original */
  function breakCopy(el, seed) {
    const L = document.querySelector('.layer-ghost'); if (!el || !L) return Promise.resolve();
    const r = el.getBoundingClientRect(), lr = L.getBoundingClientRect();
    const shell = el.cloneNode(true); shell.setAttribute('aria-hidden', 'true'); shell.classList.remove('is-centred');
    shell.style.cssText += `;position:absolute;left:${r.left - lr.left}px;top:${r.top - lr.top}px;width:${r.width}px;height:${r.height}px;margin:0;`;
    L.append(shell); el.style.visibility = 'hidden';
    return fx.fracture(shell.classList.contains('ice') ? shell : (shell.querySelector('.ice') || shell), { seed }).then(() => { shell.remove(); el.style.visibility = ''; motion.retry(el); });
  }

  /** number line with tick buttons; returns {ticks, xs, svg, segs} in logical units */
  function numberLine(ctx, o) {
    // o: { x, y, w, intervals, perWhole, labels:{index:text}, interactive, onPick }
    const svg = svgLayer(ctx.root, 2);
    const xs = []; for (let i = 0; i <= o.intervals; i++) xs.push(o.x + (o.w * i) / o.intervals);
    const axis = svgPath(svg, `M${o.x - 24} ${o.y} L${o.x + o.w + 24} ${o.y}`, '#e8fcff', 5);
    const tickPaths = xs.map((x, i) => svgPath(svg, `M${x} ${o.y - (i % o.perWhole === 0 ? 24 : 16)} L${x} ${o.y + (i % o.perWhole === 0 ? 24 : 16)}`, '#e8fcff', i % o.perWhole === 0 ? 5 : 4));
    const segs = xs.slice(1).map((x, i) => svgPath(svg, `M${xs[i] + 4} ${o.y} L${x - 4} ${o.y}`, '#FFDA69', 9, { 'stroke-opacity': '0' }));
    Object.entries(o.labels || {}).forEach(([i, t]) => { const l = h('div', { class: 'note', text: t }); centreAt(l, xs[+i], o.y + 32, 120); ctx.root.append(l); });
    const ticks = [];
    if (o.interactive) xs.forEach((x, i) => {
      const b = h('button', { class: 'tick', type: 'button', 'aria-label': `mark ${i} of ${o.intervals}` + (o.labels && o.labels[i] ? `, ${o.labels[i]}` : '') });
      place(b, x, o.y - 45); b.style.transform = 'translateX(-50%)';
      b.setAttribute('aria-disabled', 'true'); ctx.onReady(() => b.setAttribute('aria-disabled', 'false'));
      b.addEventListener('click', () => { if (ctx.isReady() && !ctx.data.solved) o.onPick(i); }, { signal: ICM.scene.signal });
      ctx.root.append(b); ticks.push(b);
    });
    return { svg, xs, axis, tickPaths, segs, ticks, showSegs(k, color) { segs.forEach((s, i) => { s.setAttribute('stroke-opacity', i < k ? '1' : '0'); if (color) s.setAttribute('stroke', color); }); } };
  }

  /** a placeable fraction cube for number lines: tap a tick, drag, or use arrow keys */
  function placer(ctx, line, f, o) {
    const d = ctx.data;
    const cube = fracCube(f.n, f.d, { size: 'sm', state: 'warm' });
    cube.setAttribute('tabindex', '0'); cube.setAttribute('role', 'slider');
    cube.setAttribute('aria-valuemin', '0'); cube.setAttribute('aria-valuemax', String(line.xs.length - 1));
    cube.style.touchAction = 'none'; cube.style.cursor = 'grab';
    ctx.root.append(cube);
    d.idx = store.getSelected(ctx.id, null);
    const pos = () => {
      if (d.idx == null) { place(cube, o.homeX, o.homeY); cube.setAttribute('aria-valuetext', 'not placed'); }
      else { place(cube, line.xs[d.idx] - 40, o.y - 150); cube.setAttribute('aria-valuetext', `mark ${d.idx}`); cube.setAttribute('aria-valuenow', String(d.idx)); }
    };
    const set = i => { const fl = fx.flip(cube); d.idx = i; store.setSelected(ctx.id, i); d.touched = true; pos(); fl.play({ duration: 300 }); ICM.sfx.click(); ctx.refresh(); };
    pos();
    const sig = ICM.scene.signal;
    cube.addEventListener('keydown', e => {
      if (!ctx.isReady() || d.solved) return;
      const max = line.xs.length - 1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); set(d.idx == null ? 0 : Math.min(max, d.idx + 1)); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); set(d.idx == null ? 0 : Math.max(0, d.idx - 1)); }
      if (e.key === 'Home') { e.preventDefault(); set(0); } if (e.key === 'End') { e.preventDefault(); set(max); }
    }, { signal: sig });
    let drag = null;
    cube.addEventListener('pointerdown', e => { if (!ctx.isReady() || d.solved) return; drag = { id: e.pointerId }; try { cube.setPointerCapture(e.pointerId); } catch (er) { /* */ } }, { signal: sig });
    cube.addEventListener('pointermove', e => {
      if (!drag) return;
      const w = document.getElementById('work').getBoundingClientRect(), k = 1190 / w.width;
      const lx = (e.clientX - w.left) * k, ly = (e.clientY - w.top) * k;
      cube.style.left = `calc(var(--u)*${lx - 40})`; cube.style.top = `calc(var(--u)*${ly - 40})`;
    }, { signal: sig });
    const end = e => {
      if (!drag) return; drag = null;
      const w = document.getElementById('work').getBoundingClientRect(), k = 1190 / w.width;
      const lx = (e.clientX - w.left) * k;
      let best = null, bd = 1e9; line.xs.forEach((x, i) => { const dd = Math.abs(x - lx); if (dd < bd) { bd = dd; best = i; } });
      if (bd < 70) set(best); else pos(); // outside drop returns home
    };
    cube.addEventListener('pointerup', end, { signal: sig }); cube.addEventListener('pointercancel', () => { drag = null; pos(); }, { signal: sig });
    return { cube, set, pos };
  }

  /**
   * fracPage({ id, line, build(ctx), cues(ctx), validate(ctx)→{ok, line, show(ctx)}, ready(ctx), enabled(ctx), success:{line, show}, steps, next })
   * Inline feedback: Check → explanation → retry on the same state (selection kept); success → Next.
   */
  function fracPage(o) {
    return {
      id: o.id, src: o.src, kind: o.validate ? 'question' : 'explain', view: 'fractions', group: 'fractions', concept: o.concept, path: 'fractions', line: o.line,
      build(ctx) {
        ctx.data.solved = !!store.s.completedChecks[o.id];
        o.build(ctx);
        if (ctx.data.solved && o.success && o.success.show) o.success.show(ctx, true);
        ctx.data.step = -1;
      },
      cues: o.cues,
      buttons(ctx) {
        const d = ctx.data;
        if (!o.validate || d.solved) {
          if (o.steps && d.step < o.steps.length - 1 && d.solved !== false) return [{ id: 'next', label: 'Next', primary: true, run: () => { d.step++; const s = o.steps[d.step]; ctx.say(s.text, [{ on: 'start', run: () => s.show && s.show(ctx) }]); } }];
          return [{ id: 'next', label: o.nextLabel || 'Next', primary: true, run: () => ICM.engine.go(o.next) }];
        }
        return [{ id: 'check', label: 'Check', primary: true, enabled: o.enabled ? o.enabled(ctx) : true, run: () => {
          const r = o.validate(ctx);
          store.recordAttempt(o.id, r.value, r.ok);
          if (r.ok) {
            store.complete(o.id); d.solved = true;
            ICM.sfx.bell(); ctx.cheer();
            ctx.say(o.success.line, [{ on: 'start', run: () => o.success.show && o.success.show(ctx) }]);
            return;
          }
          ICM.sfx.wrong();
          ctx.say(r.line, [{ on: 'start', run: () => r.show && r.show(ctx) }]);
        } }];
      },
      next: o.next
    };
  }

  ICM.views = Object.assign(ICM.views || {}, { frac: { strip, syncCells, fracCube, setFrac, choices, breakCopy, numberLine, placer, fracPage, STRIP_X, STRIP_W } });
})(window.ICM = window.ICM || {});
