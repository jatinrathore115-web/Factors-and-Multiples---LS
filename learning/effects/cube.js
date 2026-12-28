/* Ice Cave Maths • IceCube component + motion helpers.
   Rule: the DOM is always set to the final teaching state first; animations only play *from* the previous look.
   Cancelling any animation (Back, replay, jump, resize) therefore snaps to a correct state. */
(function (ICM) {
  'use strict';
  const cfg = ICM.config;

  /* ---------- scene-scoped animation tracking ---------- */
  const scene = {
    anims: new Set(), controller: new AbortController(), paused: false,
    get signal() { return scene.controller.signal; },
    track(a) {
      if (!a) return a;
      scene.anims.add(a);
      const drop = () => scene.anims.delete(a);
      a.finished.then(drop, drop);
      if (scene.paused) a.pause();
      return a;
    },
    /** abort listeners, pointer capture, scheduled work and running animations of the old scene */
    reset() {
      scene.controller.abort();
      scene.controller = new AbortController();
      for (const a of scene.anims) { try { a.cancel(); } catch (e) { /* gone */ } }
      scene.anims.clear();
      scene.timers.forEach(clearTimeout); scene.timers.clear();
      scene.paused = false;
    },
    timers: new Set(),
    /** setTimeout bound to the current scene (cleared on transition); honours test speed */
    after(ms, fn) {
      const sig = scene.signal;
      return new Promise(res => {
        const id = setTimeout(() => { scene.timers.delete(id); if (!sig.aborted) { try { fn && fn(); } catch (e) { console.error(e); } } res(!sig.aborted); }, scene.instant ? 0 : cfg.ms(ms));
        scene.timers.add(id);
      });
    },
    pause() { scene.paused = true; for (const a of scene.anims) a.pause(); },
    resume() { scene.paused = false; for (const a of scene.anims) if (a.playState === 'paused') a.play(); },
    settled() { return Promise.all([...scene.anims].map(a => a.finished.catch(() => null))); }
  };
  ICM.scene = scene;

  /** element.animate with test speed, reduced motion and scene tracking */
  function anim(el, frames, o) {
    if (!el || !el.animate) return null;
    o = Object.assign({ duration: 400, easing: 'cubic-bezier(.2,.8,.2,1)' }, o);
    const opts = Object.assign({}, o, { duration: cfg.ms(o.duration), delay: cfg.ms(o.delay || 0), endDelay: 0 });
    delete opts.essential;
    if (scene.instant) { opts.duration = 1; opts.delay = 0; }
    else if (cfg.reducedMotion && !o.essential) {
      // collapse travel: a short dissolve only, never a jump in position
      const last = frames[frames.length - 1] || {};
      if ('opacity' in last || 'opacity' in (frames[0] || {})) {
        opts.duration = cfg.ms(150); frames = frames.map(f => ({ opacity: f.opacity != null ? f.opacity : 1 }));
      } else { opts.duration = 1; opts.delay = 0; }
    }
    return scene.track(el.animate(frames, opts));
  }

  /* ---------- IceCube ---------- */
  function cube(value, o) {
    o = o || {};
    const el = document.createElement(o.tag || 'div');
    el.className = 'ice ice--' + (o.size || 'lg') + (o.flat ? ' ice--flat' : '') + (o.wide ? ' ice--wide' : '') + (o.cls ? ' ' + o.cls : '');
    el.dataset.state = o.state || 'idle';
    el.innerHTML = '<div class="ice__shadow"></div><div class="ice__body">' +
      (o.flat ? '' : '<div class="ice__face ice__back"></div><div class="ice__face ice__top"></div><div class="ice__face ice__right"></div>') +
      '<div class="ice__face ice__front"><div class="ice__sweep"></div></div></div><div class="ice__value"></div>';
    if (o.id) el.dataset.id = o.id;
    setValue(el, value, o);
    if (o.decorative) el.setAttribute('aria-hidden', 'true');
    return el;
  }
  function setValue(el, value, o) {
    o = o || {};
    const v = el.querySelector('.ice__value');
    v.classList.remove('is-q');
    if (o.frac || (value && typeof value === 'object')) {
      const f = o.frac || value;
      v.innerHTML = '<span class="frac" aria-hidden="true"><span class="frac__n' + (f.n == null ? ' is-empty' : '') + '">' + (f.n == null ? '?' : f.n) +
        '</span><span class="frac__rule"></span><span class="frac__d' + (f.d == null ? ' is-empty' : '') + '">' + (f.d == null ? '?' : f.d) + '</span></span>';
      el.dataset.len = '1';
      if (f.n != null && f.d != null && !el.hasAttribute('aria-hidden')) el.setAttribute('aria-label', o.label || ICM.math.fracWords(f.n, f.d));
      el.dataset.value = f.n + '/' + f.d;
      return;
    }
    if (value == null || value === '') { v.textContent = ''; el.dataset.len = '1'; delete el.dataset.value; return; }
    v.textContent = String(value);
    if (value === '?') v.classList.add('is-q');
    el.dataset.len = String(String(value).length);
    el.dataset.value = String(value);
  }
  function setState(el, st) { if (el) el.dataset.state = st; }

  /* ---------- motion vocabulary (timings from the brief) ---------- */
  const motion = {
    /** Enter: 320–440 ms rise 12–20 px, opacity, 0.96 → 1 scale, one soft 1.025 overshoot */
    enter(el, delay, dur) {
      return anim(el, [
        { opacity: 0, transform: 'translateY(16px) scale(.96)' },
        { opacity: 1, transform: 'translateY(-2px) scale(1.025)', offset: .7 },
        { opacity: 1, transform: 'none' }], { duration: dur || 400, delay: delay || 0, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.25,1)' });
    },
    fadeIn(el, delay, dur) { return anim(el, [{ opacity: 0 }, { opacity: 1 }], { duration: dur || 260, delay: delay || 0, fill: 'backwards' }); },
    fadeOut(el, dur) { return anim(el, [{ opacity: 1 }, { opacity: 0 }], { duration: dur || 140, fill: 'forwards', essential: true }); },
    /** Choose: 90 ms down, 150 ms release */
    press(el) {
      return anim(el, [{ transform: 'none' }, { transform: 'translateY(3px) scale(.965)', offset: .375 }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
    },
    /** Correct: mint sweep across, edges become emerald, one soft glint */
    // state: the colour it settles in, 'right' (green: factor or correct) unless a multiple is being confirmed ('lilac')
    correct(el, delay, state) {
      if (!el) return null;
      setState(el, state || 'right');
      const sw = el.querySelector('.ice__sweep');
      if (sw) anim(sw, [{ opacity: 0, transform: 'translateX(-110%)' }, { opacity: 1, offset: .3 }, { opacity: 0, transform: 'translateX(110%)' }], { duration: 480, delay: delay || 0, easing: 'ease-in-out' });
      return anim(el, [{ transform: 'none' }, { transform: 'scale(1.045)', offset: .45 }, { transform: 'none' }], { duration: 460, delay: delay || 0 });
    },
    /** Retry: translucent rim grows, a fresh face is restored */
    retry(el, delay) {
      return anim(el, [{ opacity: .25, transform: 'scale(.9)', filter: 'brightness(1.5)' }, { opacity: 1, transform: 'scale(1.02)', offset: .7 }, { opacity: 1, transform: 'none', filter: 'none' }],
        { duration: 380, delay: delay || 0, fill: 'backwards' });
    },
    pulse(el, delay) { return anim(el, [{ transform: 'none' }, { transform: 'scale(1.09)', offset: .4 }, { transform: 'none' }], { duration: 520, delay: delay || 0 }); },
    glow(el, on) { if (el) el.classList.toggle('is-glow', on !== false); },
    focus(el, on) { if (el) el.classList.toggle('is-focus', on !== false); },
    /** Concept change: unrelated controls fade out 140 ms */
    leave(el) { return motion.fadeOut(el, 140); },
    nudgeX(el, px, dur) { return anim(el, [{ transform: 'translateX(' + px + 'px)' }, { transform: 'none' }], { duration: dur || 420 }); }
  };

  ICM.cube = cube; ICM.cube.set = setValue; ICM.cube.state = setState;
  ICM.anim = anim; ICM.motion = motion;
})(window.ICM = window.ICM || {});
