/* Ice Cave Maths • opening and closing states (on the same cave scene). */
(function (ICM) {
  'use strict';
  const { h, place, centreAt, slab, wait } = ICM.v;
  const store = ICM.store, motion = ICM.motion;

  function title(o) {
    return {
      // a fixed composition: heading, cube row and play button share the stage axis.
      // (concept, path, silent and noReplay were never applied to title pages: they sat inside this comment. Left as they were,
      // so the titles behave exactly as before; see the hand-over notes.)
      id: o.id, src: o.src, kind: 'title', view: 'title', group: 'title-' + o.path, fit: false,
      line: o.line, goldNumbers: false,
      build(ctx) {
        if (o.art) return titleArt(ctx, o);
        // title: white-to-cyan lettering; "Factors and Multiples" sets on two lines with a gold ampersand
        const name = h('h1', { class: 'title-head', 'aria-label': o.heading });
        const two = / and /.exec(o.heading);
        if (two) name.append(h('span', { text: o.heading.slice(0, two.index) }), h('br'), h('span', { class: 'title-head__amp', text: '& ' }), h('span', { text: o.heading.slice(two.index + 5) }));
        else name.textContent = o.heading;
        centreAt(name, 595, two ? -26 : 20); ctx.root.append(name);
        if (!ctx.instant) ICM.anim(name, [{ opacity: 0, transform: 'scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.75,.25,1)' });
        if (o.sub) { const sub = h('div', { class: 'note note--soft', text: o.sub }); centreAt(sub, 595, 96); ctx.root.append(sub); }
        // the cube row is centred on the stage axis under the heading (xl cubes are 156 wide, 190 apart)
        const pitch = 190, x0 = 595 - (pitch * (o.cubes.length - 1) + 156) / 2;
        const cubes = o.cubes.map((v, i) => {
          const c = typeof v === 'object' ? ICM.cube(null, { size: 'xl', frac: v, state: 'idle' }) : ICM.cube(v, { size: 'xl', state: i === 0 ? 'idle' : i === 1 ? 'lilac' : 'warm' });
          if (typeof v !== 'object') c.dataset.carry = 'n' + v; // the 6 travels on to the target of 002
          place(c, x0 + i * pitch, 212); ctx.root.append(c); motion.enter(c, 220 + i * 90, 400); return c;
        });
        ctx.data.cubes = cubes;
      },
      buttons(ctx) {
        const route = o.path === 'fractions' ? store.s.fracRoute : store.s.route;
        const resumeId = route.current && route.current !== o.id && ICM.pages[route.current] && !/END$/.test(route.current) ? route.current : null;
        const start = (id, fresh) => {
          ICM.sfx.unlock();
          if (ctx.data.six) ctx.data.six.classList.remove('is-latent'); // the painted 6 lifts off the picture into the lesson
          if (fresh && o.path === 'main') { store.reset(true); ICM.engine.renderTray(); }
          if (fresh && o.path === 'fractions') { store.s.fracRoute = { history: [], current: null }; store.save(); }
          ICM.engine.go(id, { fresh: !!fresh });
        };
        const list = [];
        if (o.other) list.push({ id: 'other', label: o.other.label, run: () => { ICM.sfx.unlock(); ICM.engine.go(o.other.to, { fresh: true }); } });
        if (resumeId) {
          list.push({ id: 'restart', label: 'Start again', run: () => start(o.first, true) });
          list.push({ id: 'continue', label: 'Continue', primary: true, round: true, run: () => start(resumeId, false) });
        } else list.push({ id: 'start', label: 'Start', primary: true, round: true, run: () => start(o.first, true) });
        return list;
      }
    };
  }

  /* the supplied thumbnail is the start screen: it fills the stage from the first frame (it is part of the page, not
     faded in), the round play button sits on it unchanged, and the heading stays in the document for screen readers.
     A real 6 cube rests invisibly over the 6 painted in the picture; on Start it appears and flies to 002's target,
     so the number still carries into the lesson. */
  // where things are painted in the picture, in stage units (picture scaled to 1600 × 900)
  const ART_CUBES = [{ x: 402, y: 352, s: 234, c: '#76ddff' }, { x: 682, y: 352, s: 234, c: '#c9b5ff' }, { x: 962, y: 352, s: 236, c: '#ffda69' }];
  const ART_HEAD = { x: 96, y: 118, w: 1420, h: 200 };
  const ART_SPARKS = [[62, 232], [208, 352], [270, 398], [1458, 300], [1342, 392], [1540, 36], [412, 362], [696, 360], [976, 362], [122, 132], [1474, 150]];
  const pct = (v, of) => `${(v / of * 100).toFixed(3)}%`;
  /* the picture comes alive: it breathes and follows the pointer a little, a sheen crosses the heading, each painted cube
     glints in turn, the crystals twinkle and light snow falls. Hovering a cube lights it (backdrop brightness), a tap gives
     a small sparkle burst. Transform and opacity only; nothing moves with reduced motion. */
  function titleArt(ctx, o) {
    const W = { x: 205, y: 194 };                    // the work area's place on the stage (titles keep the base layout: fit false)
    const scene = h('div', { class: 'title-scene', 'aria-hidden': 'true', 'data-still': '' });
    place(scene, -W.x, -W.y, 1600, 900);
    const layer = h('div', { class: 'title-scene__layer' });
    const art = h('img', { class: 'title-art', src: ICM.assets[o.art], alt: '', draggable: 'false', decoding: 'sync', fetchpriority: 'high' });
    const box = (cls, r, of = [1600, 900]) => { const e = h('div', { class: cls }); Object.assign(e.style, { left: pct(r.x, of[0]), top: pct(r.y, of[1]), width: pct(r.w, of[0]), height: pct(r.h, of[1]) }); return e; };
    const sheen = box('title-sheen', ART_HEAD);
    const cubes = ART_CUBES.map((c, i) => { const e = box('title-cube', { x: c.x, y: c.y, w: c.s, h: c.s }); e.style.setProperty('--glow', c.c); e.style.setProperty('--i', i); return e; });
    const sparks = ART_SPARKS.map(([x, y], i) => { const e = h('i', { class: 'title-spark' }); Object.assign(e.style, { left: pct(x, 1600), top: pct(y, 900) }); e.style.setProperty('--i', i); return e; });
    const snow = h('div', { class: 'title-snow' });
    for (let i = 0; i < 18; i++) {
      const f = h('i'); const r = (n => ((Math.sin(n * 91.7) + 1) / 2))(i + 1); // fixed pseudo-random spread: the same every load
      f.style.left = `${(i * 5.6 + r * 4).toFixed(1)}%`;
      f.style.setProperty('--s', (3 + r * 5).toFixed(1)); f.style.setProperty('--t', `${(11 + r * 8).toFixed(1)}s`);
      f.style.setProperty('--d', `${(-r * 16 - i).toFixed(1)}s`); f.style.setProperty('--dx', `${((r - .5) * 120).toFixed(0)}`);
      snow.append(f);
    }
    layer.append(art, sheen, ...cubes, ...sparks);
    scene.append(layer, snow);
    ctx.root.append(scene);
    ctx.root.append(h('h1', { class: 'sr-only', text: o.heading }));
    const c6 = ART_CUBES[0], six = ICM.cube(6, { size: 'xl', state: 'idle', decorative: true });
    six.dataset.carry = 'n6'; six.classList.add('is-latent'); six.style.setProperty('--s', `calc(var(--u) * ${c6.s})`);
    place(six, c6.x - W.x, c6.y - W.y); ctx.root.append(six);
    ctx.data.six = six; ctx.data.cubes = [];
    const sig = ICM.scene.signal;
    // a gentle parallax that follows a mouse or pen (not a finger: on touch the scene stays put)
    ctx.root.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || ICM.config.reducedMotion) return;
      const r = scene.getBoundingClientRect(); if (!r.width) return;
      scene.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3));
      scene.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3));
    }, { signal: sig });
    ctx.root.addEventListener('pointerleave', () => { scene.style.setProperty('--px', 0); scene.style.setProperty('--py', 0); }, { signal: sig });
    cubes.forEach(c => c.addEventListener('pointerdown', e => {
      e.stopPropagation();
      ICM.sfx.unlock(); ICM.sfx.pop && ICM.sfx.pop();
      c.classList.remove('is-tapped'); void c.offsetWidth; c.classList.add('is-tapped');
      if (ICM.config.reducedMotion) return;
      const r = c.getBoundingClientRect(), L = scene.getBoundingClientRect();
      const x = e.clientX - L.left, y = e.clientY - L.top, size = r.width;
      for (let k = 0; k < 10; k++) {
        const s = h('i', { class: 'title-burst' }); s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.setProperty('--glow', c.style.getPropertyValue('--glow'));
        scene.append(s);
        const a = k / 10 * Math.PI * 2 + (k % 2) * .3, d = size * (.4 + (k % 3) * .12);
        const at = f => `translate(calc(-50% + ${(Math.cos(a) * d * f).toFixed(1)}px), calc(-50% + ${(Math.sin(a) * d * f).toFixed(1)}px))`;
        const an = s.animate([
          { transform: `${at(0)} scale(.5)`, opacity: 1 },
          { transform: `${at(.6)} scale(1.15)`, opacity: 1, offset: .45 },
          { transform: `${at(1)} scale(.5)`, opacity: 0 }],
          { duration: 760 + (k % 3) * 100, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
        an.finished.then(() => s.remove(), () => s.remove());
      }
    }, { signal: sig }));
  }

  function finish(o) {
    return {
      id: o.id, src: o.src, kind: 'finish', view: 'title', group: 'finish-' + o.path, concept: o.concept, path: o.path, line: o.line, goldNumbers: false,
      build(ctx) {
        if (o.path === 'main') { store.s.mainDone = true; } else { store.s.fractionsDone = true; }
        store.save();
        const ms = ICM.milestones || [];
        const earned = o.path === 'main' ? ms.filter(m => store.s.earned[m.id]) : [];
        slab(ctx.root, 140, 80, 910, 290); // the crystals and the closing words sit on a panel, never on the ice (review rule 1)
        const wrap = h('div', { class: 'eq', role: 'img', 'aria-label': o.path === 'main' ? `${earned.length} crystals earned` : 'Fractions practice complete' });
        centreAt(wrap, 595, 120);
        const gems = (o.path === 'main' ? ms : [{ id: 'f' }]).map(m => {
          const on = o.path !== 'main' || !!store.s.earned[m.id];
          const g = h('div', { style: 'width:calc(var(--u)*64);height:calc(var(--u)*86)', html: ICM.v.crystalSVG(on) });
          wrap.append(g); return g;
        });
        ctx.root.append(wrap);
        ctx.data.gems = gems;
        const t = h('div', { class: 'note', style: 'font-size:calc(var(--u)*48)', text: o.heading });
        centreAt(t, 595, 270); ctx.root.append(t);
      },
      cues(ctx) { return [{ on: 'start', run: () => { ctx.data.gems.forEach((g, i) => motion.enter(g, i * 70, 380)); ICM.sfx.crystal(); ctx.cheer(); } }]; },
      buttons() {
        return [
          { id: 'other', label: o.other.label, run: () => ICM.engine.go(o.other.to, { fresh: true }) },
          { id: 'again', label: 'Back to start', primary: true, run: () => ICM.engine.go(o.home, { fresh: true }) }];
      }
    };
  }

  ICM.views = Object.assign(ICM.views || {}, { screens: { title, finish } });
})(window.ICM = window.ICM || {});
