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

  /* ---------- bottom number tray (review rule 5) ----------
     Replaces the pop-up picker, which covered the bubble and the rows the learner needed. A socket is the answer slot
     inside the content (a cube, or a plain slot in a table); the active slot is outlined in gold and the tray at the
     bottom of the stage shows its choices. Tapping a number records it synchronously, then a copy flies into the slot.
     A page with two slots (a factor pair) moves on to the next empty slot by itself. */
  const T = { sockets: [], active: null, shown: null };
  const trayEl = () => document.querySelector('.numtray');
  function trayReset() {
    T.sockets = []; T.active = null; T.shown = null;
    const el = trayEl(); if (!el) return;
    el.hidden = true; el.classList.remove('is-on'); el.innerHTML = '';
  }
  /** close the tray (page change); kept under its old name for callers */
  function closePicker() { trayReset(); }
  /** keep the tray clear of the action buttons on the right */
  function trayPlace() {
    const el = trayEl(); if (!el || el.hidden) return;
    el.style.marginLeft = '';
    const app = document.getElementById('app');
    if ((app.classList.contains('is-stack') || app.classList.contains('is-table')) && !app.classList.contains('is-compact')) return; // layouts 'stack' and 'table': the tray has its own place under the panels
    const right = document.querySelector('.nav__right'); if (!right || !right.childElementCount || getComputedStyle(el).position !== 'absolute') return;
    const u = app.getBoundingClientRect().width / 1600;
    const tr = el.getBoundingClientRect(), rr = right.getBoundingClientRect();
    if (tr.bottom <= rr.top || tr.top >= rr.bottom) return; // above or below the actions: nothing to clear
    const over = tr.right - (rr.left - 28 * u);
    if (over > 0) el.style.marginLeft = (-over) + 'px';
  }
  function trayShow(s, animate) {
    const el = trayEl(); if (!el) return;
    const o = s.o, sameSet = T.shown && T.shown.join(',') === o.options.join(',');
    el.setAttribute('aria-label', (o.trayLabel || o.label || 'Choose a number'));
    if (!sameSet) {
      el.innerHTML = '';
      const lab = h('div', { class: 'numtray__label', 'aria-hidden': 'true' });
      const row = h('div', { class: 'numtray__row' });
      o.options.forEach((v, i) => {
        const b = h('button', { class: 'opt', type: 'button', 'aria-pressed': 'false', text: String(v), 'aria-label': String(v) });
        b.dataset.v = v;
        b.addEventListener('click', ev => { ev.stopPropagation(); const a = T.active; if (a) a.choose(v, b); });
        b.addEventListener('keydown', ev => {
          const bs = [...row.children], j = bs.indexOf(b);
          const k = ev.key === 'ArrowRight' ? j + 1 : ev.key === 'ArrowLeft' ? j - 1 : ev.key === 'Home' ? 0 : ev.key === 'End' ? bs.length - 1 : null;
          if (k == null) return; ev.preventDefault(); bs[Math.max(0, Math.min(bs.length - 1, k))].focus();
        });
        row.append(b);
        if (animate !== false && !ICM.config.reducedMotion) b.animate([{ opacity: 0, transform: 'translateY(14px) scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: ICM.config.ms(300), delay: ICM.config.ms(120 + i * 45), easing: 'cubic-bezier(.2,.8,.25,1.2)', fill: 'backwards' });
      });
      el.append(lab, row);
      T.shown = o.options.slice();
    }
    const lab = el.querySelector('.numtray__label');
    if (lab.textContent !== (o.trayLabel || 'Pick a number')) {
      lab.textContent = o.trayLabel || 'Pick a number';
      if (sameSet && !ICM.config.reducedMotion) lab.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ICM.config.ms(220) });
    }
    el.querySelectorAll('.opt').forEach(b => b.setAttribute('aria-pressed', String(String(b.dataset.v) === s.el.dataset.value)));
    if (el.hidden) {
      el.hidden = false; void el.offsetWidth; el.classList.add('is-on');
      if (animate !== false) ICM.sfx.swish(); // the number tray rises in
      if (animate !== false && !ICM.config.reducedMotion) el.animate([{ opacity: 0, translate: '0 30px' }, { opacity: 1, translate: '0 0' }], { duration: ICM.config.ms(380), easing: 'cubic-bezier(.2,.8,.25,1)' });
    }
    trayPlace();
  }
  function activate(s, byUser) {
    if (!s) return;
    T.sockets.forEach(x => { x.el.classList.toggle('is-active', x === s); x.el.setAttribute('aria-expanded', String(x === s)); });
    T.active = s;
    trayShow(s, !byUser);
    if (byUser) { ICM.sfx.click(); ICM.motion.press(s.el); const first = trayEl().querySelector('.opt[aria-pressed="true"]') || trayEl().querySelector('.opt'); if (first) first.focus({ preventScroll: true }); }
  }
  /** activate a socket from outside (e.g. after a slot is cleared) */
  function trayActivate(el) { const s = T.sockets.find(x => x.el === el); if (s) activate(s, false); }

  /**
   * socket(ctx, {value, options:number[], title, label, trayLabel, size, slot, onPick(v)})
   * The answer slot. slot: true draws a plain outlined slot (tables, product rows: plain numbers, review rule 3)
   * instead of a cube. Selection is recorded synchronously.
   */
  function socket(ctx, o) {
    const c = o.slot
      ? h('button', { class: 'slot ice--socket', type: 'button' }, h('span', { class: 'slot__v' }))
      : ICM.cube(o.value == null ? '' : o.value, { size: o.size || 'lg', state: o.value == null ? 'socket' : 'selected', tag: 'button', cls: 'ice--socket' });
    c.type = 'button';
    c.dataset.options = o.options.join(','); // offered values (QA)
    c.setAttribute('aria-haspopup', 'true'); c.setAttribute('aria-expanded', 'false');
    const setV = v => {
      if (o.slot) { c.querySelector('.slot__v').textContent = v == null ? '' : String(v); if (v == null) delete c.dataset.value; else c.dataset.value = String(v); c.classList.toggle('is-filled', v != null); }
      else { ICM.cube.set(c, v == null ? '' : v); ICM.cube.state(c, v == null ? 'socket' : 'selected'); }
    };
    if (o.slot) setV(o.value);
    const setLabel = () => c.setAttribute('aria-label', (o.label || 'Choose a number') + (c.dataset.value ? ', chosen ' + c.dataset.value : ', empty'));
    setLabel();
    const live = () => ctx.isReady();
    c.setAttribute('aria-disabled', live() ? 'false' : 'true');
    const s = { el: c, o, ctx };
    T.sockets.push(s);
    ctx.onReady(() => {
      c.setAttribute('aria-disabled', 'false');
      if (!c.isConnected || (T.active && T.active.el.isConnected)) return;
      const empty = T.sockets.find(x => x.el.isConnected && !x.el.dataset.value);
      activate(empty || T.sockets.find(x => x.el.isConnected), false);
    });
    c.addEventListener('click', e => {
      e.stopPropagation();
      if (!live() || c.getAttribute('aria-disabled') === 'true') return;
      activate(s, true);
    }, { signal: ICM.scene.signal });
    c.addEventListener('keydown', e => {
      if ((e.key === 'ArrowDown' || e.key === 'Enter') && live()) { e.preventDefault(); activate(s, true); }
    }, { signal: ICM.scene.signal });

    s.choose = (v, btn) => {
      if (!live() || !c.isConnected) return;
      // record synchronously, then animate: a copy of the tapped number flies up into the slot
      setV(v); setLabel();
      o.onPick && o.onPick(v);
      ICM.sfx.click();
      if (btn) { ICM.motion.press(btn); ICM.fx.transfer(btn, c, { duration: 380, lift: .25, sound: false, ghost: ICM.cube(v, { size: 'sm', flat: true, decorative: true, state: 'selected' }) }); }
      else ICM.motion.press(c);
      trayEl().querySelectorAll('.opt').forEach(b => b.setAttribute('aria-pressed', String(String(b.dataset.v) === String(v))));
      // two slots (a factor pair): move on to the next empty one; otherwise stay, so the answer can still be changed
      const nextEmpty = T.sockets.find(x => x !== s && x.el.isConnected && !x.el.dataset.value);
      if (nextEmpty) activate(nextEmpty, false);
      else { const go = document.querySelector('.nav__right .btn--primary[aria-disabled="false"]'); if (go && btn && document.activeElement === btn) go.focus({ preventScroll: true }); }
    };
    c.reset = (v) => { setV(v); setLabel(); trayEl() && trayEl().querySelectorAll('.opt').forEach(b => b.setAttribute('aria-pressed', 'false')); };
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

  ICM.v = { U, h, place, centreAt, slab, op, eq, chip, eqText, numRow, compact, socket, closePicker, trayReset, trayPlace, trayActivate, crystalSVG, wait, local, svgLayer, svgPath, bracketPath, shortlist, NS };
})(window.ICM = window.ICM || {});
