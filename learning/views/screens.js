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
