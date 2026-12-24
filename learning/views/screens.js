/* Ice Cave Maths • opening and closing states (on the same cave scene). */
(function (ICM) {
  'use strict';
  const { h, place, centreAt, slab, wait } = ICM.v;
  const store = ICM.store, motion = ICM.motion;

  function title(o) {
    return {
      id: o.id, src: o.src, kind: 'title', view: 'title', group: 'title-' + o.path, concept: o.concept, path: o.path, silent: true, noReplay: true,
      line: o.line, goldNumbers: false,
      build(ctx) {
        ICM.engine.bird('title');
        const name = h('div', { class: 'note', style: `font-size:calc(var(--u)*64);font-weight:900;letter-spacing:.01em` , text: o.heading });
        centreAt(name, 595, 6); ctx.root.append(name);
        const sub = h('div', { class: 'note note--soft', text: o.sub });
        centreAt(sub, 595, 96); ctx.root.append(sub);
        const cubes = o.cubes.map((v, i) => {
          const c = typeof v === 'object' ? ICM.cube(null, { size: 'xl', frac: v, state: 'idle' }) : ICM.cube(v, { size: 'xl', state: i === 0 ? 'idle' : i === 1 ? 'lilac' : 'warm' });
          place(c, 520 + i * 205, 212); ctx.root.append(c); motion.enter(c, 200 + i * 140, 420); return c;
        });
        ctx.data.cubes = cubes;
      },
      cues(ctx) {
        // the bird glances along the three cubes once
        return [{ on: 'start', run: () => ICM.scene.after(900, () => ctx.bird('look')) }];
      },
      buttons(ctx) {
        const route = o.path === 'fractions' ? store.s.fracRoute : store.s.route;
        const resumeId = route.current && route.current !== o.id && ICM.pages[route.current] && !/END$/.test(route.current) ? route.current : null;
        const start = (id, fresh) => {
          ICM.sfx.unlock();
          ICM.engine.bird('home');                // the bird moves to the narrator strip before input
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
      cues(ctx) { return [{ on: 'start', run: () => { ctx.data.gems.forEach((g, i) => motion.enter(g, i * 70, 380)); ICM.sfx.crystal(); ctx.bird('hop'); } }]; },
      buttons() {
        return [
          { id: 'other', label: o.other.label, run: () => ICM.engine.go(o.other.to, { fresh: true }) },
          { id: 'again', label: 'Back to start', primary: true, run: () => ICM.engine.go(o.home, { fresh: true }) }];
      }
    };
  }

  ICM.views = Object.assign(ICM.views || {}, { screens: { title, finish } });
})(window.ICM = window.ICM || {});
