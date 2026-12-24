/* Ice Cave Maths • shared view primitives. Coordinates are logical units inside the work area (1190 × 558). */
(function (ICM) {
  'use strict';
  const U = n => `calc(var(--u) * ${n})`;

  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false || k === 'persistent') continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v, attrs.persistent ? undefined : { signal: ICM.scene.signal }); // shell controls outlive scenes
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
    return el;
  }

  /** absolutely place an element in work coordinates. w/h optional. */
  function place(el, x, y, w, hgt) {
    el.style.position = 'absolute'; el.style.left = U(x); el.style.top = U(y);
    if (w != null) el.style.width = U(w); if (hgt != null) el.style.height = U(hgt);
    return el;
  }
  /** centre horizontally on x (work coords) */
  /** centre horizontally on x without using transform (transforms belong to motion) */
  function centreAt(el, x, y, w) {
    w = w || 1100;
    el.style.position = 'absolute'; el.style.left = U(x - w / 2); el.style.top = U(y); el.style.width = U(w);
    el.classList.add('is-centred'); return el;
  }

  function slab(root, x, y, w, hgt) { const s = place(h('div', { class: 'slab', 'aria-hidden': 'true' }), x, y, w, hgt); root.appendChild(s); return s; }

  function op(sym, size) { return h('span', { class: 'op' + (size ? ' op--' + size : ''), 'aria-hidden': 'true', text: sym }); }

  /** equation row from parts: numbers → cubes, strings → operators. Returns {el, cubes[], ops[]} */
  function eq(parts, o) {
    o = o || {};
    const el = h('div', { class: 'eq', role: 'img' });
    const cubes = [], ops = [];
    for (const p of parts) {
      if (p && p.nodeType) { el.append(p); if (p.classList.contains('ice')) cubes.push(p); continue; }
      if (typeof p === 'string' && /^[×÷=≠+]$/.test(p)) { const s = op(p, o.opSize); ops.push(s); el.append(s); continue; }
      const c = ICM.cube(p, { size: o.size || 'lg', flat: o.flat, state: o.state });
      cubes.push(c); el.append(c);
    }
    el.setAttribute('aria-label', o.label || parts.filter(p => !(p && p.nodeType)).map(p => String(p)).join(' '));
    return { el, cubes, ops };
  }

  function chip(text, o) {
    o = o || {};
    const el = h(o.tag || 'div', { class: 'chip' + (o.small ? ' chip--sm' : '') + (o.cls ? ' ' + o.cls : ''), 'data-state': o.state || 'idle', 'aria-label': o.label || ICM.math.speakLine(text) });
    el.textContent = text;
    if (o.key) el.dataset.key = o.key;
    return el;
  }

  /** text equation (for rows and proofs): tokens with optional classes */
  function eqText(tokens, cls) {
    const el = h('div', { class: cls || 'eqtext' });
    tokens.forEach((t, i) => {
      if (i) el.append(' ');
      if (typeof t === 'object') { const s = h('span', { class: 'n ' + (t.cls || '') }); s.textContent = t.v; if (t.key) s.dataset.key = t.key; el.append(s); }
      else el.append(h('span', { class: 'n', text: t }));
    });
    el.setAttribute('aria-label', tokens.map(t => typeof t === 'object' ? t.v : t).join(' '));
    return el;
  }

  /** number row: heading + cubes */
  /** true when the stage is scaled so far down that a 92-unit cube pitch is under 46 CSS px */
  // measured on the stage, not the work area: the per-group fit (engine applyFrame) never changes the layout mode
  function compact() { const a = document.getElementById('app'); const r = a && a.getBoundingClientRect(); return !!(r && r.width) && (r.width / 1600) * 92 < 46; }

  function numRow(o) {
    const cells = h('div', { class: 'nrow__cells' });
    const cubes = o.values.map((v, i) => {
      const c = ICM.cube(v, { size: o.size || 'xs', flat: true, state: o.state ? o.state(v, i) : 'idle' });
      c.dataset.v = v;
      if (o.tap) {
        const b = h('button', { class: 'tapcube', type: 'button', 'aria-pressed': 'false', 'aria-label': String(v) + (o.headText ? ', ' + o.headText : '') });
        b.dataset.v = v; b.append(c); cells.append(b); return c;
      }
      cells.append(c); return c;
    });
    if (o.ellipsis) cells.append(h('span', { class: 'ellipsis', 'aria-label': 'and so on', text: '…' }));
    const head = h('div', { class: 'nrow__head', text: o.head || '' });
    const count = h('div', { class: 'nrow__count', text: o.count || '' });
    const el = h('div', { class: 'nrow', role: 'group', 'aria-label': (o.head || '') + ': ' + o.values.join(', ') + (o.ellipsis ? ', and so on' : '') }, head, cells, count);
    return { el, cubes, cells, head, count };
  }

  /* ---------- crystal (milestone) art: original SVG ---------- */
  function crystalSVG(on) {
    return `<svg viewBox="0 0 30 40" aria-hidden="true"><defs><linearGradient id="cg${on ? 1 : 0}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4feff"/><stop offset=".5" stop-color="${on ? '#8fe0ff' : '#9fc6de'}"/><stop offset="1" stop-color="${on ? '#7b6cf0' : '#5f7f99'}"/></linearGradient></defs>
      <path d="M15 1 L27 12 L21 39 L9 39 L3 12 Z" fill="url(#cg${on ? 1 : 0})" stroke="#e8fcff" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M15 1 L15 39 M3 12 L27 12" stroke="#ffffff" stroke-opacity=".55" stroke-width="1.1"/></svg>`;
  }

  /* ---------- accessible cube picker ---------- */
  let openPicker = null;
  function closePicker(returnFocus) {
    if (!openPicker) return;
    const p = openPicker; openPicker = null;
    p.el.remove(); p.socket.setAttribute('aria-expanded', 'false'); if (p.ac) p.ac.abort();
    if (returnFocus) p.socket.focus();
  }
  /**
   * socket(ctx, {value, options:number[], cols, title, label, size, onPick(v)})
   * A cube-shaped button that opens a listbox above itself. Selection is recorded synchronously.
   */
  function socket(ctx, o) {
    if (o.options.length > 3) console.error('picker offers more than three choices', o.options); // design rule: max three
    const c = ICM.cube(o.value == null ? '' : o.value, { size: o.size || 'lg', state: o.value == null ? 'socket' : 'selected', tag: 'button', cls: 'ice--socket' });
    c.type = 'button';
    c.dataset.options = o.options.join(','); // offered values (QA)
    c.setAttribute('aria-haspopup', 'listbox'); c.setAttribute('aria-expanded', 'false');
    const caret = h('span', { class: 'ice__caret', 'aria-hidden': 'true' }); c.append(caret);
    const setLabel = () => c.setAttribute('aria-label', (o.label || 'Choose a number') + (c.dataset.value ? ', chosen ' + c.dataset.value : ', empty'));
    setLabel();
    const live = () => ctx.isReady();
    c.setAttribute('aria-disabled', live() ? 'false' : 'true');
    ctx.onReady(() => c.setAttribute('aria-disabled', 'false'));
    c.addEventListener('click', e => {
      e.stopPropagation();
      if (!live() || c.getAttribute('aria-disabled') === 'true') return;
      if (openPicker && openPicker.socket === c) { closePicker(true); return; }
      closePicker(false); open();
    }, { signal: ICM.scene.signal });
    c.addEventListener('keydown', e => {
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && live()) { e.preventDefault(); if (!openPicker) open(); }
    }, { signal: ICM.scene.signal });

    function open() {
      ICM.sfx.click();
      const opts = o.options;
      const cols = o.cols || Math.min(6, opts.length);
      const list = h('div', { class: 'picker', role: 'listbox', 'aria-label': o.title || 'Choose a number', style: `--cols:${cols}` });
      if (o.title) list.append(h('div', { class: 'picker__title', 'aria-hidden': 'true', text: o.title }));
      const btns = opts.map(v => {
        const b = h('button', { class: 'opt', type: 'button', role: 'option', 'aria-selected': String(String(v) === c.dataset.value), text: String(v), tabindex: '-1' });
        b.addEventListener('click', ev => { ev.stopPropagation(); choose(v); });
        return b;
      });
      list.append(...btns);
      const pop = document.querySelector('.layer-pop');
      pop.appendChild(list);
      // position above the active cube, kept inside the stage
      const pr = pop.getBoundingClientRect(), cr = c.getBoundingClientRect(), lr = list.getBoundingClientRect();
      let x = cr.left - pr.left + cr.width / 2 - lr.width / 2, y = cr.top - pr.top - lr.height - 14;
      if (y < 8) y = Math.min(pr.height - lr.height - 8, cr.bottom - pr.top + 14);
      x = Math.max(8, Math.min(pr.width - lr.width - 8, x)); y = Math.max(8, y);
      list.style.left = x + 'px'; list.style.top = y + 'px';
      c.setAttribute('aria-expanded', 'true');
      const ac = new AbortController();
      ICM.scene.signal.addEventListener('abort', () => ac.abort(), { once: true });
      openPicker = { el: list, socket: c, ac };
      let idx = Math.max(0, opts.findIndex(v => String(v) === c.dataset.value));
      btns[idx].focus();
      list.addEventListener('keydown', e => {
        const n = btns.length;
        if (e.key === 'Escape') { e.preventDefault(); closePicker(true); return; }
        if (e.key === 'Tab') { e.preventDefault(); closePicker(true); return; }
        let j = idx;
        if (e.key === 'ArrowRight') j = Math.min(n - 1, idx + 1);
        else if (e.key === 'ArrowLeft') j = Math.max(0, idx - 1);
        else if (e.key === 'ArrowDown') j = Math.min(n - 1, idx + cols);
        else if (e.key === 'ArrowUp') j = Math.max(0, idx - cols);
        else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = n - 1;
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(opts[idx]); return; }
        else return;
        e.preventDefault(); idx = j; btns[idx].focus();
      });
      setTimeout(() => {
        const outside = ev => { if (openPicker && !list.contains(ev.target) && ev.target !== c && !c.contains(ev.target)) { closePicker(false); } };
        if (!ac.signal.aborted) document.addEventListener('pointerdown', outside, { signal: ac.signal });
      }, 0);
    }
    function choose(v) {
      // record synchronously, then animate
      ICM.cube.set(c, v); c.append(caret);
      ICM.cube.state(c, 'selected'); setLabel();
      o.onPick && o.onPick(v);
      closePicker(true);
      ICM.sfx.click(); ICM.motion.press(c);
    }
    c.reset = (v) => { ICM.cube.set(c, v == null ? '' : v); c.append(caret); ICM.cube.state(c, v == null ? 'socket' : 'selected'); setLabel(); };
    return c;
  }
  ICM.scene && ICM.scene.signal; // ensure scene exists

  /** small helper: wait for the clock-independent scene delay */
  const wait = ms => ICM.scene.after(ms);

  /** element bounds in work-area logical units (resolution independent) */
  function local(el) {
    const w = document.getElementById('work'); const wr = w.getBoundingClientRect(), r = el.getBoundingClientRect();
    const k = 1190 / wr.width;
    return { x: (r.left - wr.left) * k, y: (r.top - wr.top) * k, w: r.width * k, h: r.height * k, cx: (r.left - wr.left + r.width / 2) * k, cy: (r.top - wr.top + r.height / 2) * k };
  }
  const NS = 'http://www.w3.org/2000/svg';
  /** an SVG overlay in logical units covering the work area (scales with the stage) */
  function svgLayer(root, z) {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('class', 'svgline'); s.setAttribute('viewBox', '0 0 1190 558'); s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('aria-hidden', 'true');
    if (z) s.style.zIndex = z;
    root.append(s); return s;
  }
  function svgPath(svg, d, stroke, width, extra) {
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('stroke', stroke || '#bff8ff'); p.setAttribute('stroke-width', width || 4);
    p.setAttribute('vector-effect', 'non-scaling-stroke');
    if (extra) for (const [k, v] of Object.entries(extra)) p.setAttribute(k, v);
    svg.append(p); return p;
  }
  /** a square bracket over [x1,x2] at height y with a stem up to ys */
  function bracketPath(x1, x2, y, depth, stemTo) {
    const mid = (x1 + x2) / 2;
    return `M${x1} ${y + depth} L${x1} ${y} L${x2} ${y} L${x2} ${y + depth}` + (stemTo != null ? ` M${mid} ${y} L${mid} ${stemTo}` : '');
  }
  /** shortlist picker choices for a product/quotient (unique, contains the answer once, stable) */
  function shortlist(list) { return [...new Set(list)].sort((a, b) => a - b); }

  ICM.v = { U, h, place, centreAt, slab, op, eq, chip, eqText, numRow, compact, socket, closePicker, crystalSVG, wait, local, svgLayer, svgPath, bracketPath, shortlist, NS };
})(window.ICM = window.ICM || {});
