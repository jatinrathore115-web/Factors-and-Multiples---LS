/* Ice Cave Maths • realistic, local fracture of a failed answer shell (never the proof).
   compression 70–100 ms → 2–3 branching hairline cracks 120–180 ms → 14–22 seeded Voronoi shards with
   x = x0 + vx·t, y = y0 + vy·t + ½·g·t², one small bounce, fade over the last 180 ms, all gone by ~950 ms. */
(function (ICM) {
  'use strict';
  const cfg = ICM.config;
  let canvas = null, c2d = null, dpr = 1, raf = 0;
  const bursts = new Set();
  const MAX_BURSTS = 3;

  function rng(seed) { let a = (seed >>> 0) || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function ensureCanvas() {
    const host = document.querySelector('.layer-fx'); if (!host) return false;
    if (!canvas) { canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;'; host.appendChild(canvas); c2d = canvas.getContext('2d'); }
    const r = host.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    return true;
  }

  /** clip polygon by half-plane closer to p than q */
  function clipHalf(poly, p, q) {
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, nx = q[0] - p[0], ny = q[1] - p[1];
    const side = pt => (pt[0] - mx) * nx + (pt[1] - my) * ny; // <= 0 keeps
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], sa = side(a), sb = side(b);
      if (sa <= 0) out.push(a);
      if ((sa <= 0) !== (sb <= 0)) { const t = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    return out;
  }
  function voronoi(w, h, n, rand) {
    const seeds = []; const cols = Math.ceil(Math.sqrt(n * w / h)), rows = Math.ceil(n / cols);
    for (let i = 0; i < n; i++) {
      const cx = (i % cols + .5) / cols, cy = (Math.floor(i / cols) + .5) / rows;
      seeds.push([Math.min(.98, Math.max(.02, cx + (rand() - .5) * .8 / cols)) * w, Math.min(.98, Math.max(.02, cy + (rand() - .5) * .8 / rows)) * h]);
    }
    const r = 0.14 * Math.min(w, h); // rounded corners approximated by an octagon
    const base = [[r, 0], [w - r, 0], [w, r], [w, h - r], [w - r, h], [r, h], [0, h - r], [0, r]];
    return seeds.map((p, i) => { let poly = base; for (let j = 0; j < seeds.length; j++) if (j !== i) { poly = clipHalf(poly, p, seeds[j]); if (poly.length < 3) break; } return poly; })
      .filter(p => p.length >= 3);
  }
  const area = poly => Math.abs(poly.reduce((s, a, i) => { const b = poly[(i + 1) % poly.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
  const centroid = poly => { let x = 0, y = 0; poly.forEach(p => { x += p[0]; y += p[1]; }); return [x / poly.length, y / poly.length]; };

  function crackSVG(el, rand) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('class', 'crack'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('aria-hidden', 'true');
    const ix = 34 + rand() * 14, iy = 30 + rand() * 14; // off-centre impact
    const paths = [];
    const branches = 3;
    for (let b = 0; b < branches; b++) {
      const ang = (b / branches) * Math.PI * 2 + rand() * .9; let x = ix, y = iy; let d = `M${ix.toFixed(1)} ${iy.toFixed(1)}`;
      const segs = 3 + Math.floor(rand() * 2);
      for (let s = 0; s < segs; s++) { const a = ang + (rand() - .5) * .9; const len = 9 + rand() * 12; x += Math.cos(a) * len; y += Math.sin(a) * len; d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; }
      paths.push(d);
      if (rand() > .4) { const a2 = ang + (rand() > .5 ? .8 : -.8); paths.push(`M${(ix + Math.cos(ang) * 12).toFixed(1)} ${(iy + Math.sin(ang) * 12).toFixed(1)} l${(Math.cos(a2) * 10).toFixed(1)} ${(Math.sin(a2) * 10).toFixed(1)}`); }
    }
    for (const d of paths) {
      const lo = document.createElementNS(ns, 'path'); lo.setAttribute('d', d); lo.setAttribute('class', 'lo'); lo.setAttribute('transform', 'translate(.8 .9)');
      const hl = document.createElementNS(ns, 'path'); hl.setAttribute('d', d); hl.setAttribute('class', 'hl');
      svg.append(lo, hl);
    }
    el.appendChild(svg);
    return svg;
  }

  function colorsOf(el) {
    const cs = getComputedStyle(el);
    return { light: cs.getPropertyValue('--light').trim() || '#edfdff', core: cs.getPropertyValue('--core').trim() || '#8addff', edge: cs.getPropertyValue('--edge').trim() || '#378aca' };
  }

  /** returns a promise resolved after the debris is cleared */
  function fracture(el, o) {
    o = o || {};
    if (!el || !el.isConnected) return Promise.resolve();
    if (ICM.scene.instant) { el.classList.add('is-broken'); if (!el.classList.contains('ice')) el.style.visibility = 'hidden'; return Promise.resolve(); }
    const rand = rng(o.seed || (Date.now() & 0xffff));
    const sig = ICM.scene.signal;
    ICM.sfx.crack();
    // 1) compression
    ICM.anim(el, [{ transform: 'none' }, { transform: 'scale(.98)' }], { duration: 85, fill: 'forwards', essential: true });
    return ICM.scene.after(85).then(alive => {
      if (!alive) return;
      // 2) hairline cracks grow from an off-centre impact
      const svg = crackSVG(el, rand);
      svg.querySelectorAll('path').forEach(p => ICM.fx.draw(p, { duration: 150 }));
      const reduced = cfg.reducedMotion || bursts.size >= MAX_BURSTS;
      if (reduced) {
        return ICM.scene.after(380).then(alive2 => {
          if (!alive2) return;
          const a = ICM.anim(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards', essential: true });
          return (a ? a.finished.catch(() => 0) : Promise.resolve()).then(() => { el.classList.add('is-broken'); svg.remove(); if (!el.classList.contains('ice')) el.style.visibility = 'hidden'; el.getAnimations().forEach(x => x.cancel()); });
        });
      }
      return ICM.scene.after(170).then(alive2 => {
        if (!alive2) return;
        if (!ensureCanvas()) { el.classList.add('is-broken'); svg.remove(); if (!el.classList.contains('ice')) el.style.visibility = 'hidden'; return; }
        const hostR = canvas.getBoundingClientRect(), r = el.querySelector('.ice__front') ? el.querySelector('.ice__front').getBoundingClientRect() : el.getBoundingClientRect();
        const x0 = r.left - hostR.left, y0 = r.top - hostR.top, w = r.width, h = r.height, s = w;
        const n = s < 70 ? 14 : s < 110 ? 17 : 21;
        const polys = voronoi(w, h, n, rand);
        const col = colorsOf(el);
        const ground = y0 + h / 2 + 0.8 * h;
        const pieces = polys.map(poly => {
          const c = centroid(poly), A = area(poly), small = A < (w * h) / n * .7;
          return {
            poly: poly.map(p => [p[0] - c[0], p[1] - c[1]]), x: x0 + c[0], y: y0 + c[1], ox: c[0], oy: c[1],
            vx: (rand() * 2 - 1) * 1.5 * s + (c[0] - w / 2) * 1.2, vy: -(0.4 + rand() * 1.8) * s,
            spin: (rand() * 2 - 1) * (small ? 9 : 4), rot: 0, delay: small ? 0 : 0.03 + rand() * 0.03, bounced: 0, rest: false
          };
        });
        const clip = { x: x0 - 1.6 * s, y: y0 - 1.3 * h, w: w + 3.2 * s, h: (ground - (y0 - 1.3 * h)) + 0.18 * h };
        el.classList.add('is-broken'); svg.remove(); if (!el.classList.contains('ice')) el.style.visibility = 'hidden';
        el.getAnimations().forEach(x => x.cancel());
        ICM.sfx.scatter();
        const burst = { pieces, col, w, h, x0, y0, clip, t0: performance.now(), life: 0.95 / (cfg.speed || 1), ground, s };
        bursts.add(burst);
        loop();
        return new Promise(res => {
          burst.done = res;
          sig.addEventListener('abort', () => { bursts.delete(burst); res(); clearIfIdle(); }, { once: true });
        });
      });
    });
  }

  function clearIfIdle() { if (!bursts.size && c2d) { c2d.clearRect(0, 0, canvas.width, canvas.height); cancelAnimationFrame(raf); raf = 0; } }

  function loop() {
    if (raf) return;
    let last = performance.now();
    const step = now => {
      const dtWall = Math.min(0.05, (now - last) / 1000); last = now;
      if (ICM.scene.paused) { raf = requestAnimationFrame(step); return; }
      c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      c2d.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
      for (const b of [...bursts]) {
        const speed = cfg.speed || 1, dt = dtWall * speed;
        const age = (now - b.t0) / 1000 * speed;
        if (age >= 0.95) { bursts.delete(b); b.done && b.done(); continue; }
        const g = 9 * b.s, fade = age > 0.77 ? Math.max(0, (0.95 - age) / 0.18) : 1;
        c2d.save(); c2d.beginPath(); c2d.rect(b.clip.x, b.clip.y, b.clip.w, b.clip.h); c2d.clip();
        c2d.globalAlpha = fade;
        for (const p of b.pieces) {
          if (age > p.delay && !p.rest) {
            p.vy += g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.spin * dt;
            if (p.y > b.ground) {
              p.y = b.ground;
              if (p.bounced < 1) { p.vy = -p.vy * 0.25; p.vx *= 0.65; p.spin *= 0.6; p.bounced++; }
              else { p.vy = 0; p.vx *= 0.65; p.spin = 0; if (Math.abs(p.vx) < 4) p.rest = true; }
            }
          }
          drawShard(b, p);
        }
        c2d.restore();
      }
      if (bursts.size) raf = requestAnimationFrame(step); else { raf = 0; c2d.clearRect(0, 0, canvas.width, canvas.height); }
    };
    raf = requestAnimationFrame(step);
  }

  function drawShard(b, p) {
    c2d.save(); c2d.translate(p.x, p.y); c2d.rotate(p.rot);
    c2d.beginPath(); p.poly.forEach((q, i) => i ? c2d.lineTo(q[0], q[1]) : c2d.moveTo(q[0], q[1])); c2d.closePath();
    // reuse the face gradient in each clipped shard (gradient in cube-local coordinates)
    const gr = c2d.createLinearGradient(-p.ox, -p.oy, -p.ox + b.w, -p.oy + b.h);
    gr.addColorStop(0, b.col.light); gr.addColorStop(.54, b.col.core); gr.addColorStop(1, b.col.edge);
    c2d.fillStyle = gr; c2d.fill();
    c2d.lineWidth = 1.4; c2d.strokeStyle = 'rgba(255,255,255,.85)'; c2d.stroke();
    c2d.translate(.9, 1); c2d.lineWidth = .8; c2d.strokeStyle = 'rgba(26,95,168,.55)'; c2d.stroke();
    c2d.restore();
  }

  ICM.fx = Object.assign(ICM.fx || {}, { fracture, _voronoi: voronoi });
})(window.ICM = window.ICM || {});
