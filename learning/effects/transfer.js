/* Ice Cave Maths • transfers (copy travels from source to destination), swaps on opposing arcs, hops. */
(function (ICM) {
  'use strict';
  const cfg = ICM.config;

  function layer() { return document.querySelector('.layer-ghost'); }
  function rel(el, base) {
    const r = el.getBoundingClientRect(), b = base.getBoundingClientRect();
    return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height };
  }
  /** quadratic arc keyframes; lift > 0 rises above the straight path */
  function arcFrames(dx, dy, lift, s0, s1, n) {
    n = n || 14; const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; // ease-in-out for distance
      const x = dx * e, y = dy * e - lift * 4 * e * (1 - e), s = s0 + (s1 - s0) * e;
      out.push({ transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${s.toFixed(4)})`, offset: t });
    }
    return out;
  }

  /**
   * Collect: measure source and destination once, move a duplicate with transforms, let the destination settle.
   * The destination is hidden (is-pending) until the copy lands. Resolves when landed (or the scene aborts).
   */
  function transfer(src, dst, o) {
    o = Object.assign({ duration: 520, delay: 0, lift: .35, sound: true }, o);
    const L = layer();
    if (!src || !dst || !L) { if (dst) dst.classList.remove('is-pending'); return Promise.resolve(); }
    dst.classList.add('is-pending');
    let a = rel(src, L); const b = rel(dst, L);
    const ghost = (o.ghost || src).cloneNode(true);
    ghost.removeAttribute('id'); ghost.setAttribute('aria-hidden', 'true');
    ghost.classList.remove('is-pending', 'is-broken', 'is-centred');
    if (o.ghost) {
      // a purpose-made copy (e.g. a chip) starts centred on the source at its natural size
      ghost.style.cssText += ';position:absolute;left:0;top:0;visibility:hidden;margin:0;';
      L.appendChild(ghost); const gw = ghost.offsetWidth, gh = ghost.offsetHeight; ghost.remove(); ghost.style.visibility = '';
      a = { x: a.x + a.w / 2 - gw / 2, y: a.y + a.h / 2 - gh / 2, w: gw, h: gh };
    }
    ghost.style.cssText += `;position:absolute;left:${a.x}px;top:${a.y}px;width:${a.w}px;height:${a.h}px;margin:0;transform-origin:0 0;`;
    ghost.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    const scaleTo = a.w ? b.w / a.w : 1;
    let started = false;
    const begin = () => { started = true; L.appendChild(ghost); if (o.sound) ICM.sfx.slide(); };
    const done = () => { ghost.remove(); dst.classList.remove('is-pending'); };
    return ICM.scene.after(o.delay, () => {}).then(alive => {
      if (!alive) { done(); return; }
      begin();
      const an = ICM.anim(ghost, arcFrames(b.x - a.x, b.y - a.y, Math.max(24, Math.abs(b.y - a.y) * o.lift + a.h * .2), 1, scaleTo), { duration: o.duration, easing: 'linear', essential: true });
      if (!an) { done(); return; }
      return an.finished.then(() => {
        done();
        if (o.settle !== false) ICM.anim(dst, [{ transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 220 });
      }, () => { if (started) done(); });
    });
  }

  /**
   * Swap: two opposing quadratic arcs with ~0.7 cube height clearance; ×, = and product stay anchored.
   * Elements keep their identity: their DOM positions are exchanged, then they fly from where they were.
   */
  function swap(elA, elB, o) {
    o = Object.assign({ duration: 820 }, o);
    const L = layer(); if (!L) return Promise.resolve();
    const ra = rel(elA, L), rb = rel(elB, L);
    // exchange DOM positions
    const pa = elA.parentNode, na = elA.nextSibling, pb = elB.parentNode, nb = elB.nextSibling;
    if (na === elB) { pa.insertBefore(elB, elA); }
    else if (nb === elA) { pb.insertBefore(elA, elB); }
    else { pa.insertBefore(elB, na); pb.insertBefore(elA, nb); }
    const ra2 = rel(elA, L), rb2 = rel(elB, L);
    const h = Math.max(ra.h, rb.h) * .7;
    ICM.sfx.slide();
    // FLIP: each element now sits at its new place; animate from the old offset along its arc
    const flip = (dx, dy, lift) => arcFrames(dx, dy, lift, 1, 1).map(f => {
      const m = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(f.transform);
      return { offset: f.offset, transform: `translate(${(+m[1] - dx).toFixed(2)}px, ${(+m[2] - dy).toFixed(2)}px)` };
    });
    const b1 = ICM.anim(elA, flip(ra2.x - ra.x, ra2.y - ra.y, h), { duration: o.duration, easing: 'linear', essential: true });
    const b2 = ICM.anim(elB, flip(rb2.x - rb.x, rb2.y - rb.y, -h), { duration: o.duration, easing: 'linear', essential: true });
    return Promise.all([b1 && b1.finished.catch(() => 0), b2 && b2.finished.catch(() => 0)]);
  }

  /** move an element from where it was before a DOM/layout change (FLIP). Call measure() before, play() after. */
  function flip(el) {
    const L = layer(); const r0 = L && el ? rel(el, L) : null;
    return {
      play(o) {
        if (!r0) return null; const r1 = rel(el, L);
        const dx = r0.x - r1.x, dy = r0.y - r1.y; if (!dx && !dy) return null;
        return ICM.anim(el, [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], Object.assign({ duration: 480, essential: true }, o));
      }
    };
  }

  /** draw an SVG path progressively (hops, brackets, connectors) */
  function draw(path, o) {
    o = Object.assign({ duration: 420, delay: 0 }, o);
    let len = 300; try { len = path.getTotalLength(); } catch (e) { /* not rendered */ }
    path.style.strokeDasharray = len + ' ' + len;
    return ICM.anim(path, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: o.duration, delay: o.delay, fill: 'backwards', easing: 'cubic-bezier(.3,.6,.3,1)' });
  }

  ICM.fx = Object.assign(ICM.fx || {}, { transfer, swap, flip, draw, rel, layer });
})(window.ICM = window.ICM || {});
