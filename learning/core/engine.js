/* Ice Cave Maths • engine: routing, narration, cue scheduling, ready gating, retry/back, milestones.
   Flow: enter → narrate → demonstrate or await input → explicit submit → explain → retry or success → Next. */
(function (ICM) {
  'use strict';
  const cfg = ICM.config, store = ICM.store, M = ICM.math, v = ICM.v;
  const { h } = v;
  const E = {};
  const dom = {};
  let cur = null;           // { page, ctx }
  let narration = null;
  let readyWaiters = [];
  let pausedByUser = false;

  /* ---------- shell ---------- */
  const ICONS = {
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    replay: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.1-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M4 3v5h5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.5" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1.5" fill="currentColor"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>',
    // round play button: gold ring (the button), blue disc, gloss, soft-cornered white triangle (centroid on the disc centre)
    playRound: '<span class="btn-play__disc" aria-hidden="true"><span class="btn-play__gloss"></span><svg viewBox="0 0 24 24"><path d="M8.4 5.6L19 12L8.4 18.4Z" fill="#fff" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/></svg></span>',
    sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    settings: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'
  };

  function buildShell() {
    const root = document.getElementById('app');
    root.innerHTML = '';
    if (cfg.reducedMotion) document.documentElement.classList.add('reduced-motion');
    if (cfg.fullCaptions) document.documentElement.classList.add('full-captions');
    const bg = h('img', { class: 'scene__bg', src: ICM.assets.background, alt: '', draggable: 'false' });
    dom.work = h('div', { class: 'work', id: 'work' });
    dom.fx = h('div', { class: 'layer-fx', 'aria-hidden': 'true' });
    dom.ghost = h('div', { class: 'layer-ghost', 'aria-hidden': 'true' });
    dom.pop = h('div', { class: 'layer-pop' });
    dom.carry = h('div', { class: 'layer-ghost layer-carry', 'aria-hidden': 'true' }); // objects carried across a concept change
    dom.scene = h('div', { class: 'scene' }, bg, h('div', { class: 'scene__shade' }), dom.work, dom.fx, dom.ghost, dom.carry, dom.pop);
    dom.text = h('p', { class: 'narr__text', 'aria-hidden': 'true' });
    dom.tag = h('span', { class: 'narr__tag', 'aria-hidden': 'true' });
    dom.narr = h('header', { class: 'narr' }, dom.text); // no mode label on screen (dom.tag kept detached so updateTag stays harmless)
    dom.live = h('div', { class: 'sr-only', 'aria-live': 'polite', role: 'status' });
    const ib = (name, label, fn) => { const b = h('button', { class: 'icon-btn', type: 'button', 'aria-label': label, title: label, html: ICONS[name] }); b.addEventListener('click', fn); return b; };
    // Back: the navy pill at the left of the top-right panel, beside Next
    dom.backBtn = h('button', { class: 'btn btn--ghost btn--back', type: 'button', 'data-btn': 'back', text: 'Back' });
    dom.backBtn.addEventListener('click', () => { if (dom.backBtn.getAttribute('aria-disabled') === 'true' || !navTap()) return; ICM.sfx.unlock(); ICM.sfx.click(); hit(dom.backBtn); E.back(); });
    dom.replayBtn = ib('replay', 'Replay', () => E.replay());
    dom.pauseBtn = ib('pause', 'Pause', () => (pausedByUser ? E.resume() : E.pause(true)));
    dom.soundBtn = ib(cfg.muted ? 'mute' : 'sound', 'Sound', () => E.toggleSound());
    dom.soundBtn.setAttribute('aria-pressed', String(!cfg.muted));
    dom.setBtn = ib('settings', 'Settings', () => openSettings());
    // the screen's own actions (Check, Try again, Add pair, Done …): bottom right, or centred under the tray on the pair screens
    dom.right = h('div', { class: 'nav__right' });
    dom.play = h('div', { class: 'playslot' }); // the title's round play button, centred on the stage
    // top-right panel: Back · Next, both always live (free navigation, see renderButtons); Next is drawn with each screen's buttons
    dom.nextSlot = h('div', { class: 'topnav__next' });
    // section progress (review rule 7) is announced, not drawn: one status line for assistive tech
    dom.count = h('div', { class: 'sr-only', role: 'status' });
    dom.bar = h('div', { class: 'topnav__fill' }); // kept for callers that still read it
    dom.top = h('nav', { class: 'topnav', 'aria-label': 'Lesson navigation' }, dom.backBtn, dom.nextSlot, dom.count);
    dom.nav = h('nav', { class: 'nav', 'aria-label': 'Lesson controls' },
      h('div', { class: 'nav__spacer' }), dom.right); // no replay / pause / sound / settings bar on screen (the buttons stay detached so their engine calls stay harmless)
    // bottom number tray (review rule 5): replaces the pop-up picker; filled by ICM.v.socket for the active slot
    dom.numtray = h('div', { class: 'numtray', role: 'group', 'aria-label': 'Number choices', hidden: true });
    dom.veil = h('div', { class: 'paused-veil', hidden: true },
      h('button', { class: 'btn btn--primary', type: 'button', text: 'Resume', persistent: true, onclick: () => E.resume() }));
    dom.dialog = buildSettings();
    // no guide character on screen: the narration bubble is centred on the stage and speaks for itself
    root.append(dom.scene, dom.narr, dom.top, dom.nav, dom.numtray, dom.play, dom.veil, dom.dialog, dom.live);

    const rot = document.getElementById('rotate');
    if (rot) rot.querySelector('button').addEventListener('click', () => { document.documentElement.classList.add('portrait-ok'); });

    document.addEventListener('visibilitychange', () => { if (document.hidden) E.pause(true); });
    let rz = 0; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(onResize, 180); });
    if (cfg.dev) buildDevBar();
  }

  function buildSettings() {
    const row = (label, key, onChange) => {
      const id = 'set-' + key;
      const input = h('input', { type: 'checkbox', id });
      input.checked = !!cfg[key];
      input.addEventListener('change', () => { cfg[key] = input.checked; cfg.savePrefs(); onChange && onChange(); });
      return h('div', { class: 'dialog__row' }, h('label', { for: id, text: label }), input);
    };
    const voiceNote = h('p', { class: 'dialog__note', text: ICM.clock.voiceAvailable()
      ? 'No recorded narration is installed yet. The voice is a synthetic preview; captions follow it.'
      : 'No recorded narration is installed and this browser has no synthetic voice. Captions use a preview clock.' });
    const card = h('div', { class: 'dialog__card', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'set-title' },
      h('h2', { id: 'set-title', text: 'Settings' }),
      row('Voice preview (synthetic)', 'voicePreview'),
      row('Show full captions at once', 'fullCaptions', () => document.documentElement.classList.toggle('full-captions', cfg.fullCaptions)),
      row('Reduce motion', 'reducedMotion', () => document.documentElement.classList.toggle('reduced-motion', cfg.reducedMotion)),
      voiceNote,
      h('div', { class: 'dialog__row' },
        h('button', { class: 'btn btn--ghost', type: 'button', text: 'Start over', persistent: true, onclick: () => { if (confirm('Start the lesson again from the beginning?')) { store.reset(true); closeSettings(); E.go('001', { replace: true, path: 'main', fresh: true }); renderTray(); } } }),
        h('button', { class: 'btn btn--primary', type: 'button', text: 'Close', persistent: true, onclick: () => closeSettings() })));
    const d = h('div', { class: 'dialog', hidden: true }, card);
    d.addEventListener('keydown', e => { if (e.key === 'Escape') closeSettings(); });
    d.addEventListener('pointerdown', e => { if (e.target === d) closeSettings(); });
    return d;
  }
  let settingsWasPaused = false;
  function openSettings() { settingsWasPaused = pausedByUser; E.pause(false); dom.dialog.hidden = false; dom.dialog.querySelector('input').focus(); }
  function closeSettings() { dom.dialog.hidden = true; if (!settingsWasPaused) E.resume(); dom.setBtn.focus(); }


  /* ---------- caption ---------- */
  function setCaption(line) {
    const toks = M.tokenize(line);
    dom.text.innerHTML = '';
    toks.forEach((t, i) => {
      const s = h('span', { class: 'w' + (/^\d+[.,!?]?$/.test(t) && cur && cur.page.goldNumbers !== false ? ' num' : '') });
      s.textContent = t; dom.text.append(s); if (i < toks.length - 1) dom.text.append(' ');
    });
    fitNarr(true);
    dom.live.textContent = '';
    // one complete caption for assistive tech, never word by word
    setTimeout(() => { dom.live.textContent = line; }, 30);
  }
  /** caption at ONE fixed size (review rule 9): the box hugs a single line, or wraps into two balanced lines (centred)
      when the line is longer than the widest box. The font never shrinks. The box is centred on the stage axis, the
      same axis the content below it is centred on, and eases between sizes symmetrically. */
  function fitNarr(animate) {
    const el = dom.narr, t = dom.text;
    if (!el) return;
    if (el._fit) { el._fit.cancel(); el._fit = null; t.style.width = ''; }
    const before = animate && !el.classList.contains('is-hidden') && el.offsetWidth ? el.getBoundingClientRect() : null;
    el.style.width = ''; t.style.fontSize = ''; t.style.webkitLineClamp = ''; t.classList.remove('is-wrap'); el.classList.remove('is-two');
    if (getComputedStyle(el).position !== 'absolute' || !t.textContent.trim()) return; // portrait reflow: full width, wrapping
    // widest allowed: centred on the stage, as wide as it can be without reaching the progress panel on the right
    // (the same margin is kept on the left, so the box stays symmetric about the axis)
    const ar = document.getElementById('app').getBoundingClientRect(), unit = ar.width / 1600, cx = ar.left + ar.width / 2;
    let half = cx - ar.left - 24 * unit;
    if (dom.top && getComputedStyle(dom.top).position === 'absolute' && !dom.top.classList.contains('is-blank')) half = Math.min(half, dom.top.getBoundingClientRect().left - 16 * unit - cx);
    const maxW = half * 2;
    el.style.maxWidth = `calc(var(--u) * ${(maxW / unit).toFixed(1)})`;
    const cs = getComputedStyle(el), app = unit, pads = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 4;
    const avail = parseFloat(getComputedStyle(el).maxWidth) - pads;
    const extent = () => { const rg = document.createRange(); rg.selectNodeContents(t); const rects = [...rg.getClientRects()].filter(r => r.width > 0);
      return rects.length ? Math.max(...rects.map(r => r.right)) - Math.min(...rects.map(r => r.left)) : 0; };
    t.classList.add('is-measuring'); // words not yet spoken are drawn shrunk (pop-in); measure them at full size
    let textW = extent();
    if (!textW) { t.classList.remove('is-measuring'); return; }
    if (textW > avail) {
      // two balanced lines at the same size; the box takes the wider of the two
      t.classList.add('is-wrap');
      t.style.width = Math.ceil(avail) + 'px';
      textW = Math.min(extent(), avail);
      t.style.width = '';
    }
    t.classList.remove('is-measuring');
    el.classList.toggle('is-two', t.classList.contains('is-wrap'));
    const w = textW + pads;
    el.style.width = `calc(var(--u) * ${(w / app).toFixed(1)})`;
    if (t.scrollHeight > t.clientHeight + 2) { el.style.width = ''; return; } // never trade width for a clipped line
    const after = el.getBoundingClientRect();
    if (before && !cfg.reducedMotion && (Math.abs(after.width - before.width) > 2 || Math.abs(after.height - before.height) > 2)) {
      t.style.width = Math.ceil(textW + 4) + 'px'; // hold the final line breaks while the box eases
      el._fit = el.animate([{ width: before.width + 'px', minHeight: before.height + 'px' }, { width: after.width + 'px', minHeight: after.height + 'px' }],
        { duration: cfg.ms(260), easing: 'cubic-bezier(.2,.8,.2,1)' });
      el._fit.finished.then(() => { t.style.width = ''; el._fit = null; }, () => {});
    }
  }
  function revealWords(n) {
    const ws = dom.text.querySelectorAll('.w');
    ws.forEach((w, i) => w.classList.toggle('on', i < n));
  }

  /* ---------- cue anchors ---------- */
  function resolveCues(line, cues) {
    const toks = M.tokenize(line).map(t => t.toLowerCase().replace(/[^\p{L}\p{N}×÷=≠+…]/gu, ''));
    let from = 0;
    return (cues || []).map((c, i) => {
      let at = 0;
      if (c.on === 'end') at = 'end';
      else if (c.on === 'start' || c.on == null) at = 0;
      else if (typeof c.on === 'number') at = c.on;
      else {
        const want = String(c.on).toLowerCase();
        let j = toks.findIndex((t, k) => k >= from && (t === want || t.startsWith(want)));
        if (j < 0) j = toks.findIndex(t => t === want || t.startsWith(want));
        if (j < 0) { console.warn('cue anchor not found', want, 'in', line); j = toks.length - 1; }
        at = j; from = j;
        if (c.after === 'word') at = Math.min(j + 1, toks.length - 1);
      }
      return { key: (cur ? cur.page.id : '') + ':' + i + ':' + (c.id || c.on), at, run: c.run };
    });
  }

  /* ---------- context given to every page ---------- */
  function makeCtx(page, opts) {
    let ready = false, leaving = false; const readyFns = [];
    const ctx = {
      page, id: page.id, store, s: store.s, root: dom.work, opts, data: {},
      retry: !!opts.retry, instant: !!opts.instant, fromId: opts.fromId || null,
      isReady: () => ready,
      onReady(fn) { if (ready) fn(); else readyFns.push(fn); },
      /** leaving this page: refuse further input until the next page is entered */
      _lock() { leaving = true; ready = false; renderButtons(); },
      _setReady() { if (ready || leaving) return; ready = true; readyFns.splice(0).forEach(f => { try { f(); } catch (e) { console.error(e); } }); renderButtons(); readyWaiters.splice(0).forEach(r => r(page.id)); },
      go: (id, o) => E.go(id, o),
      next: () => E.next(),
      refresh: () => renderButtons(),
      cheer: () => cheer(),
      /** feedback is about one answer: once the learner changes it, the bubble returns to the instruction (no replay) */
      restore() {
        if (!ctx._said || leaving) return;
        ctx._said = false;
        if (narration) narration.stop();
        ICM.sfx.duck(false);
        setCaption(ctx.line || ''); revealWords(1e9);
        ready = true; renderButtons();
      },
      /** say a new line in the capsule (inline feedback without navigation); cues as for pages */
      say(line, cues) {
        ctx._said = line !== ctx.line;
        if (narration) narration.stop();
        setCaption(line);
        const resolved = resolveCues(line, cues);
        const promises = [];
        ready = false; renderButtons();
        if (ctx.instant) { revealWords(1e9); resolved.forEach(c => promises.push(settle(c.run && c.run()))); return Promise.all(promises).then(() => ICM.scene.settled()).then(() => { if (leaving) return; ready = true; renderButtons(); }); }
        ICM.sfx.duck(true);
        narration = ICM.clock.play({ id: page.id + '~', line, signal: ICM.scene.signal, onWords: revealWords,
          cues: resolved.map(c => ({ ...c, run: () => promises.push(settle(c.run && c.run())) })), manifestEntry: null });
        updateTag();
        const sig = ICM.scene.signal;
        return narration.done.then(() => Promise.all(promises)).then(() => ICM.scene.settled()).then(() => {
          if (sig.aborted || leaving) return; ICM.sfx.duck(false); ready = true; renderButtons(); readyWaiters.splice(0).forEach(r => r(page.id));
        });
      }
    };
    return ctx;
  }

  function updateTag() {
    const mode = narration ? narration.mode : 'silent';
    dom.tag.textContent = mode === 'audio' ? '' : mode === 'tts' ? 'voice preview' : (cfg.muted ? '' : 'captions');
  }

  /* ---------- buttons ---------- */
  /** click feedback on a pill: it springs back from its pressed depth with a shine (CSS .is-hit). A button re-rendered
   *  mid-spring (the screen locks, or the next screen draws the same action) picks it up where it was, so it plays once. */
  const HIT_MS = 500;
  function hit(el, since) {
    if (cfg.reducedMotion) return;
    el.style.setProperty('--hit-at', `${-Math.round(since || 0)}ms`);
    el.classList.remove('is-hit'); void el.offsetWidth; el.classList.add('is-hit');
    el.onanimationend = e => { if (e.pseudoElement === '::after') el.classList.remove('is-hit'); }; // the shine ends last
  }
  const CHECKS = ['check', 'add']; // the answer-checking actions, shown only when there is an answer to check

  /* ---------- free navigation: Back and Next are always live ----------
     Next takes the screen's own way on when it is ready (a recap's next statement, a shown answer's Next); at any other
     moment it moves the learner on: a question records its answer and continues as if shown (the two-tries path), a
     feedback screen continues past the question it answers, any other screen goes to its next. Back walks the history,
     or the lesson order when there is none (after a jump). A double tap counts once: a skip or a step back is refused
     just after another one, and a skip just after a screen opens, so a second tap never lands on the screen the first one opened.
     The screen's own way on opens only once that window has passed when a tap opened the screen (data-ready waits for it);
     on the same screen it is live whenever ready, so quick taps through a recap still count. */
  const NAV_GAP = 450;
  let lastNav = 0, enteredAt = 0, tapOpened = false;
  const freshFromTap = () => tapOpened && performance.now() - enteredAt < NAV_GAP;
  function navTap(skip) { const t = performance.now(); if (t - lastNav < NAV_GAP || (skip && t - enteredAt < NAV_GAP)) return false; lastNav = t; return true; }
  const neighbour = (page, step) => {
    const ord = ICM.order[page.path] || [], i = ord.indexOf(page.id);
    for (let k = i + step; i >= 0 && k >= 0 && k < ord.length; k += step) if (ICM.pages[ord[k]].kind !== 'feedback') return ord[k];
    return null;
  };
  function originOf(page, ctx) {
    const id = (ctx && ctx.data && ctx.data.origin) || store.s.originQuestionId;
    return page.kind === 'feedback' && id && ICM.pages[id] && ICM.pages[id].solve ? id : null;
  }
  function forwardOf(page, ctx) {
    const origin = originOf(page, ctx);
    if (origin) return () => E.solve(origin);
    if (page.solve) return () => E.solve(page.id);
    const t = typeof page.next === 'function' ? page.next(ctx) : page.next;
    if (t && ICM.pages[t]) return () => E.next();
    const n = neighbour(page, 1);
    return n ? () => E.go(n) : null;
  }
  E.forward = function () { if (!cur) return; const f = forwardOf(cur.page, cur.ctx); if (f) f(); };

  function renderButtons() {
    if (!cur) return;
    const { page, ctx } = cur;
    const list = (page.buttons ? page.buttons(ctx) : defaultButtons(page, ctx)) || [];
    const ae = document.activeElement;
    const focusedId = ae && ae.dataset && (dom.right.contains(ae) || dom.nextSlot.contains(ae) || dom.play.contains(ae)) ? ae.dataset.btn : null;
    dom.right.innerHTML = ''; dom.nextSlot.innerHTML = ''; dom.play.innerHTML = '';
    // Next, top right: always live while there is somewhere to go; data-ready marks the screen's own way on as open
    const own = list.find(b => b.id === 'next' && !b.round), ownReady = !!own && ctx.isReady() && own.enabled !== false && !freshFromTap();
    if (own && freshFromTap() && !ctx._navWait) ctx._navWait = setTimeout(() => { ctx._navWait = null; if (cur && cur.ctx === ctx) renderButtons(); }, NAV_GAP - (performance.now() - enteredAt) + 20);
    const fwd = forwardOf(page, ctx);
    const nx = h('button', { class: 'btn btn--primary', type: 'button', 'data-btn': 'next', 'data-ready': String(ownReady), 'aria-disabled': String(!own && !fwd), text: own ? own.label : 'Next' });
    nx.addEventListener('click', () => {
      if (nx.getAttribute('aria-disabled') === 'true' || !cur || cur.ctx !== ctx) return;
      const ready = own && ctx.isReady() && own.enabled !== false;
      if (ready && freshFromTap()) return;
      if (ready) lastNav = performance.now(); else if (!navTap(true)) return;
      ICM.sfx.unlock(); ICM.sfx.click(); hit(nx); dom.right._hit = { id: 'next', t: performance.now() };
      if (ready) own.run(ctx); else E.forward();
    });
    dom.nextSlot.append(nx);
    { const lh = dom.right._hit, since = lh ? performance.now() - lh.t : Infinity; if (since < HIT_MS && lh.id === 'next') hit(nx, since); }
    for (const b of list) {
      if (b === own) continue;
      const enabled = ctx.isReady() && b.enabled !== false;
      // Check (and Add pair, its twin on the explore screens) appears only once there is an answer to check
      if (CHECKS.includes(b.id) && !enabled) continue;
      const el = b.round
        ? h('button', { class: 'btn-play', type: 'button', 'data-btn': b.id || b.label, 'data-primary': 'true', 'aria-label': b.label, title: b.label, 'aria-disabled': String(!enabled), html: ICONS.playRound })
        : h('button', { class: 'btn ' + (b.primary ? 'btn--primary' : 'btn--ghost'), type: 'button', 'data-btn': b.id || b.label, 'aria-disabled': String(!enabled) });
      if (!b.round) el.textContent = b.label;
      el.addEventListener('click', () => {
        if (el.getAttribute('aria-disabled') === 'true' || !cur || cur.ctx !== ctx || !ctx.isReady()) return;
        ICM.sfx.unlock(); ICM.sfx.click(); // unlock first: on the title this tap is the first gesture, and the click still sounds
        if (b.round) { el.classList.add('is-pressed'); el.setAttribute('aria-disabled', 'true'); }
        else { hit(el); dom.right._hit = { id: b.id || b.label, t: performance.now() }; } // the button that replaces it on the next screen finishes the spring
        b.run(ctx);
      });
      // every action but Next stays in the screen's action slot (Next is the top-right panel's, above)
      (b.round ? dom.play : dom.right).append(el);
      const lastHit = dom.right._hit;
      const since = lastHit ? performance.now() - lastHit.t : Infinity;
      if (!b.round && since < HIT_MS && lastHit.id === (b.id || b.label)) hit(el, since);
    }
    // a new action (Check, Try again …) rises into the slot; a re-render of the same buttons does not animate
    const ids = [...dom.right.children].map(el => el.dataset.btn).join('|');
    if (!cfg.reducedMotion && dom.right._ids !== ids) [...dom.right.children].forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(12px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: cfg.ms(340), delay: cfg.ms(i * 50), easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'backwards' }));
    // sound: Check arriving swishes in; Next glints once when the screen's own way on opens
    const had = (dom.right._ids || '').split('|');
    if (dom.right._ids !== ids && [...dom.right.children].some(el => CHECKS.includes(el.dataset.btn) && !had.includes(el.dataset.btn))) ICM.sfx.swish();
    const live = el => el.classList.contains('btn--primary') && el.getAttribute('aria-disabled') === 'false' && (el.dataset.btn !== 'next' || el.dataset.ready === 'true');
    if (ownReady && dom.right._on != null && !dom.right._on.split('|').includes('next')) ICM.sfx.glint();
    // a primary that comes alive (Check once an answer is in, Next once the screen is done) pulses once where it stands
    const on = [...dom.right.children, ...dom.nextSlot.children].filter(live).map(el => el.dataset.btn).join('|');
    const pulse = el => { if (live(el) && !dom.right._on.split('|').includes(el.dataset.btn)) el.animate([{ transform: 'none' }, { transform: 'scale(1.06)', offset: .4 }, { transform: 'none' }], { duration: cfg.ms(420), easing: 'ease-out' }); };
    if (!cfg.reducedMotion && dom.right._on != null) { if (dom.right._ids === ids) [...dom.right.children].forEach(pulse); [...dom.nextSlot.children].forEach(pulse); }
    dom.right._ids = ids; dom.right._on = on;
    if (focusedId) { const f = document.querySelector(`:is(.nav__right, .topnav__next, .playslot) [data-btn="${CSS.escape(focusedId)}"]`); if (f) f.focus(); }
    dom.backBtn.setAttribute('aria-disabled', String(!history().length && !neighbour(page, -1)));
    renderProgress(page);
    if (v.trayPlace) v.trayPlace();
  }
  /* ---------- section progress (review rule 7) ----------
     One part per section of the lesson, announced to assistive tech. The position is the learner's place among the section's teaching screens:
     feedback states count as the question they answer (nothing jumps on a wrong answer), and a recap advances its
     segment with each statement. */
  const SECTIONS = {
    main: [{ label: 'Factors', from: 2, to: 31 }, { label: 'Pairs', from: 32, to: 72 }, { label: 'Properties', from: 73, to: 87 },
      { label: 'Multiples', from: 88, to: 126 }, { label: 'Connect', from: 127, to: 133 }],
    fractions: [{ label: 'Practice', from: 1001, to: 1010 }]
  };
  function progressOf(page, ctx) {
    const secs = SECTIONS[page.path] || SECTIONS.main;
    if (page.kind === 'title') return null;
    if (page.kind === 'finish') return { secs, i: secs.length - 1, frac: 1 };
    let p = page;
    if (page.kind === 'feedback') {
      const ctxOrigin = ctx && ctx.data && ctx.data.origin;
      const o = ICM.pages[ctxOrigin || store.s.originQuestionId];
      if (o && o.path === page.path) p = o;
    }
    const i = secs.findIndex(s => p.src >= s.from && p.src <= s.to);
    if (i < 0) return { secs, i: secs.length - 1, frac: 1 };
    const sec = secs[i];
    const ids = (ICM.order[page.path] || []).filter(id => { const q = ICM.pages[id]; return q.src >= sec.from && q.src <= sec.to && q.kind !== 'feedback'; });
    const k = Math.max(0, ids.indexOf(p.id));
    const step = p === page && page.progressStep ? Math.max(0, Math.min(1, page.progressStep(ctx) || 0)) : 1;
    return { secs, i, frac: Math.max(0, Math.min(1, (k + step) / Math.max(1, ids.length))) };
  }
  /** the top-right panel shows Back · Next; the learner's place is announced in its status line (not drawn) */
  function renderProgress(page) {
    const pr = progressOf(page, cur && cur.ctx);
    dom.top.classList.toggle('is-blank', !pr);
    if (!pr) { dom.count.textContent = ''; return; }
    const { secs, i, frac } = pr;
    const words = `Section ${i + 1} of ${secs.length}: ${secs[i].label}, ${Math.round(frac * 100)}% done`;
    if (dom.count.textContent !== words) dom.count.textContent = words;
  }
  E.progress = () => { if (cur) renderProgress(cur.page); };
  E.progressNow = () => (cur ? progressOf(cur.page, cur.ctx) : null);
  E.progressOf = id => progressOf(ICM.pages[id], null);
  function defaultButtons(page, ctx) {
    if (page.kind === 'question') return [];
    return [{ id: 'next', label: page.nextLabel || 'Next', primary: true, run: () => E.next() }];
  }

  /* ---------- history ---------- */
  function routeOf(path) { return path === 'fractions' ? store.s.fracRoute : store.s.route; }
  function history() { return cur ? routeOf(cur.page.path).history : []; }

  /* ---------- success reaction ----------
     There is no guide character. A success (a right answer, a shown answer, a crystal) gives the narration bubble
     one soft lift and a brief warm rim, so the moment still feels acknowledged in the one place the learner reads. */
  function cheer() {
    if (!dom.narr || cfg.reducedMotion || dom.narr.classList.contains('is-hidden')) return;
    dom.narr.classList.remove('is-cheer'); void dom.narr.offsetWidth; dom.narr.classList.add('is-cheer');
    ICM.scene.after(700, () => dom.narr.classList.remove('is-cheer'));
  }

  /* ---------- carry: a familiar object travels across a concept change instead of fading ----------
     Elements marked data-carry="key" on the leaving screen fly to the element with the same key on the new screen
     (taking on its colour in flight); unmatched ones fade with the rest. Same group: positions already match. */
  function snapCarry() {
    dom.carry.getAnimations({ subtree: true }).forEach(a => a.finish());
    dom.carry.innerHTML = '';
    if (cfg.reducedMotion) return null;
    const els = [...dom.work.querySelectorAll('[data-carry]')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
    if (!els.length) return null;
    const base = dom.carry.getBoundingClientRect();
    return els.map(e => {
      const r = e.getBoundingClientRect(), c = e.cloneNode(true);
      c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
      c.classList.remove('is-centred', 'is-pending');
      c.style.cssText += `;position:absolute;left:${r.left - base.left}px;top:${r.top - base.top}px;width:${r.width}px;height:${r.height}px;--s:${r.width}px;margin:0;transform-origin:0 0;animation:none;`;
      dom.carry.append(c); e.style.visibility = 'hidden';
      return { key: e.dataset.carry, c, r };
    });
  }
  function flyCarry(snap, across) {
    if (!snap) return;
    requestAnimationFrame(() => {
      for (const s of snap) {
        const dst = !ICM.scene.instant && dom.work.querySelector(`[data-carry="${CSS.escape(s.key)}"]`);
        const r = dst && dst.getBoundingClientRect();
        // inside a concept the new screen is drawn in place: drop clones that have nowhere to go or would not move
        if (!across && (!dst || (Math.abs(r.left - s.r.left) < 4 && Math.abs(r.top - s.r.top) < 4 && Math.abs(r.width / s.r.width - 1) < .03 && Math.abs(r.height / s.r.height - 1) < .03))) { s.c.remove(); continue; }
        if (!dst) { const a = s.c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: cfg.ms(160), fill: 'forwards' }); a.finished.then(() => s.c.remove(), () => s.c.remove()); continue; }
        dst.style.visibility = 'hidden';
        if (dst.dataset.state) s.c.dataset.state = dst.dataset.state; // the colour changes in flight; the digit stays upright and readable
        // a panel (data-carry-box) stretches to its new size; objects keep their shape and travel on an arc
        const box = !!dst.dataset.carryBox, dx = r.left - s.r.left, dy = r.top - s.r.top, k = r.width / s.r.width, ky = box ? r.height / s.r.height : k, lift = box ? 0 : Math.min(90, 30 + Math.hypot(dx, dy) * .12);
        const a = s.c.animate([
          { transform: 'none' },
          { transform: `translate(${dx / 2}px, ${dy / 2 - lift}px) scale(${(1 + k) / 2}, ${(1 + ky) / 2})`, offset: .5 },
          { transform: `translate(${dx}px, ${dy}px) scale(${k}, ${ky})` }],
          { duration: cfg.ms(560), easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' });
        const land = () => { dst.style.visibility = ''; s.c.remove(); };
        a.finished.then(() => { land(); ICM.anim && ICM.anim(dst, [{ transform: 'scale(1.04)' }, { transform: 'none' }], { duration: 200 }); }, land);
      }
    });
  }

  // a cue's animation is cancelled when the learner moves on; that rejection (AbortError) is expected, anything else is logged
  function settle(p) { return p && typeof p.then === 'function' ? p.then(null, err => { if (!err || err.name !== 'AbortError') console.error(err); }) : p; }

  /* ---------- navigation ---------- */
  E.trail = []; // ids of entered states, for QA
  E.go = function (id, o) {
    o = o || {};
    const page = ICM.pages[id];
    if (!page) { console.error('unknown page', id); return; }
    const prev = cur;
    if (prev) prev.ctx._lock();
    const route = routeOf(page.path);
    if (prev && !o.replace && !o.back && prev.page.id !== id && prev.page.path === page.path) route.history.push(prev.page.id);
    if (o.fresh) route.history.length = 0;
    route.current = id;
    store.s.currentCue = null;
    store.save();
    const changeGroup = !prev || prev.page.group !== page.group || o.back || o.fresh;
    // a checked answer that is wrong leads to its feedback screen: "not quite" sounds as it opens (a right answer sounds
    // on its own screen, as the cubes turn green)
    if (page.kind === 'feedback' && prev && prev.page.kind !== 'feedback' && !o.back && !o.instant && !o.replay) ICM.sfx.wrong();
    // carried elements fly between screens: across concepts always, inside one only when the element moves
    const snap = prev && !o.instant && prev.page.id !== id ? snapCarry() : null;
    const doEnter = () => { dom.work.getAnimations().forEach(a => a.cancel()); enter(page, Object.assign({ fromId: prev ? prev.page.id : null }, o)); flyCarry(snap, changeGroup); };
    if (prev && changeGroup && !o.instant && !cfg.reducedMotion && dom.work.children.length) {
      // concept change: fade unrelated content out over 140 ms, keep the cave stable
      if (!o.back) ICM.sfx.whoosh();
      v.closePicker(false);
      if (narration) narration.stop();
      // one layer fades, not every child: a single compositing surface keeps the frame rate up
      const fade = dom.work.animate([{ opacity: 1 }, { opacity: 0 }], { duration: cfg.ms(140), fill: 'forwards' });
      const token = (E._tok = (E._tok || 0) + 1);
      fade.finished.catch(() => 0).then(() => { if (E._tok === token) doEnter(); });
    } else doEnter();
  };

  /* ---------- fit: scale a concept group's measured content into the stage band, centre each screen in it ----------
     One zoom per group (content/frames.js), so screens of a concept share one scale. Each screen centres its own
     content horizontally on the stage axis (ICM.frameX) and vertically in the band between the caption and the
     controls (ICM.frameY), so no screen sits high with an empty band under it. A concept whose panel fills in place
     (the division tables, the products run, the board: page.frame === 'concept') keeps one vertical placement for the group,
     so the panel never moves while it grows. Phones in compact mode and the portrait reflow keep the base layout.
     Work-area units (--u) scale with it; screen-measured motion follows. */
  // the band between the caption (bottom at 146) and the number tray (top at about 750): one 30-unit gap on each side
  const BAND = { x: 205, y: 176, w: 1190, h: 544 }, ZMAX = 1.45;
  function applyFrame(page, glide) {
    const w = dom.work, z0 = E._zoom || 1, before = glide ? w.getBoundingClientRect() : null;
    let css = '', z = 1;
    const f = cfg.frames && page && page.fit !== false && getComputedStyle(dom.narr).position === 'absolute' && !v.compact() && ICM.frames && ICM.frames[page.group];
    if (f) {
      const [fx, fy, fw, fh] = f, B = page.band || BAND; // a page may reserve part of the stage (the title keeps room for its play button)
      z = Math.max(1, Math.min(ZMAX, B.w / fw, B.h / fh));
      // a screen that moves on by itself (the 004 swap) is never measured: it keeps the frame of the screen it redraws
      const key = page.frameOf || page.id;
      const px = ICM.frameX && ICM.frameX[key], [hx, hw] = px || [fx, fw];
      const py = page.frame !== 'concept' && ICM.frameY && ICM.frameY[key], [vy, vh] = py || [fy, fh];
      const L = B.x + (B.w - z * hw) / 2 - z * hx;
      let T = B.y + (B.h - z * vh) / 2 - z * vy;
      T = Math.max(T, B.y - z * vy); // never above the band (the narrator)
      // a page that lays itself out with its number tray (the division tables) gives its own top, in stage units
      if (page.frameTop != null) T = typeof page.frameTop === 'function' ? page.frameTop() : page.frameTop;
      const su = '100cqw / 1600';
      css = `--u: calc(${su} * ${z.toFixed(4)}); left: calc(${su} * ${L.toFixed(1)}); top: calc(${su} * ${T.toFixed(1)}); width: calc(${su} * ${(1190 * z).toFixed(1)}); height: calc(${su} * ${(558 * z).toFixed(1)});`;
    }
    w.style.cssText = css; E._zoom = z;
    // inside a concept, a screen whose content is wider, narrower, taller or shorter glides to its new centre instead of jumping
    if (glide && !cfg.reducedMotion && Math.abs(z - z0) < .001) {
      const now = w.getBoundingClientRect(), dx = before.left - now.left, dy = before.top - now.top;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) w.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: cfg.ms(460), easing: 'cubic-bezier(.3,0,.2,1)' });
    }
  }

  function enter(page, o) {
    v.closePicker(false);
    if (narration) { narration.stop(); narration = null; }
    ICM.clock.stopCurrent();
    ICM.scene.reset();
    ICM.scene.instant = !!o.instant;
    dom.work.innerHTML = ''; dom.ghost.innerHTML = ''; dom.pop.innerHTML = '';
    dom.work.className = 'work view-' + (page.view || 'none');
    document.getElementById('app').classList.toggle('is-title', page.kind === 'title');
    const app = document.getElementById('app');
    app.classList.toggle('is-stack', page.layout === 'stack'); // tray and actions centred under the panel
    // layout 'table': the tray centred right under the panels, at the page's own height (stage units); actions stay bottom-right
    app.classList.toggle('is-table', page.layout === 'table');
    const trayTop = page.layout === 'table' && page.trayTop != null ? (typeof page.trayTop === 'function' ? page.trayTop() : page.trayTop) : null;
    if (trayTop != null) app.style.setProperty('--tray-top', trayTop.toFixed(1)); else app.style.removeProperty('--tray-top');
    applyFrame(page, !o.instant && cur && cur.page.group === page.group && cur.page.id !== page.id);
    E._tok = (E._tok || 0) + 1;
    pausedByUser = false; dom.veil.hidden = true; setPauseIcon();
    const ctx = makeCtx(page, o);
    cur = { page, ctx }; enteredAt = performance.now(); tapOpened = enteredAt - lastNav < NAV_GAP;
    E._compact = v.compact();
    document.getElementById('app').classList.toggle('is-compact', E._compact);
    E.trail.push(page.id); if (E.trail.length > 4000) E.trail.splice(0, 1000);
    let line;
    try {
      page.build && page.build(ctx);
      line = typeof page.line === 'function' ? page.line(ctx) : page.line;
    } catch (e) { console.error('build failed for', page.id, e); line = line || ''; }
    ctx.line = line;
    dom.narr.classList.toggle('is-hidden', !line);
    renderProgress(page); // the progress panel is in place before the caption measures the room beside it
    setCaption(line || '');
    renderButtons();
    const groupEnter = o.fromId == null || (ICM.pages[o.fromId] && ICM.pages[o.fromId].group !== page.group) || o.back || o.fresh;
    // (an element marked data-still, such as the start-screen picture, is on screen from the first frame)
    if (groupEnter && !o.instant) [...dom.work.children].filter(k => !k.hasAttribute('data-still')).forEach((k, i) => ICM.motion.fadeIn(k, Math.min(i * 30, 150), 320));
    const cues = resolveCues(line || '', typeof page.cues === 'function' ? page.cues(ctx) : page.cues);
    const promises = [];
    const sig = ICM.scene.signal;
    const finish = () => {
      if (sig.aborted) return;
      Promise.all(promises).then(() => ICM.scene.settled()).then(() => {
        if (sig.aborted) return;
        ICM.sfx.duck(false);
        page.ready && page.ready(ctx);
        ctx._setReady();
        focusFirst(ctx);
      });
    };
    // Try again returns straight to the task (review, screen 8): the bubble shows the instruction, nothing is replayed
    const retryTask = o.retry && page.kind === 'question';
    if (o.instant || o.back || !line || page.silent || retryTask) {
      // Back/jump: rebuild the settled visual state, suppress past sounds, no narration
      ICM.scene.instant = true;
      const mute = cfg.muted; cfg.muted = true;
      revealWords(1e9);
      cues.forEach(c => { try { promises.push(settle(c.run && c.run())); } catch (e) { console.error(e); } });
      cfg.muted = mute;
      Promise.all(promises).then(() => {
        ICM.scene.instant = false;
        // a fresh face on the answer slots, so the learner sees where to start again
        if (retryTask && !o.instant) dom.work.querySelectorAll('.ice--socket').forEach((s, i) => ICM.motion.retry(s, i * 90));
      });
      updateTag(); dom.tag.textContent = '';
      finish();
      return;
    }
    ICM.sfx.duck(true);
    narration = ICM.clock.play({
      id: page.id, line, say: page.say ? (typeof page.say === 'function' ? page.say(ctx) : page.say) : null,
      signal: sig, onWords: revealWords, manifestEntry: (ICM.voice && ICM.voice[page.id]) || null,
      cues: cues.map(c => ({ ...c, run: () => { store.s.currentCue = c.key; promises.push(settle(c.run && c.run())); } }))
    });
    updateTag();
    narration.done.then(r => { if (r === 'ended') finish(); });
  }

  function focusFirst(ctx) {
    const pref = ctx.data.focus;
    if (pref && pref.isConnected) { pref.focus({ preventScroll: true }); return; }
    if (document.activeElement && document.activeElement !== document.body && document.body.contains(document.activeElement) && !dom.work.contains(document.activeElement)) {
      const b = dom.right.querySelector('.btn--primary[aria-disabled="false"]') || dom.nextSlot.querySelector('[data-ready="true"]'); if (b && document.activeElement.closest('.nav__right, .topnav__next')) b.focus({ preventScroll: true });
      return;
    }
    // the title's round play button is not auto-focused (no focus ring on arrival); Tab reaches it
    const b = dom.play.childElementCount ? null : dom.right.querySelector('.btn--primary[aria-disabled="false"]') || dom.nextSlot.querySelector('[data-ready="true"]');
    if (b) b.focus({ preventScroll: true });
  }

  E.next = function () {
    if (!cur) return;
    const { page, ctx } = cur;
    const target = typeof page.next === 'function' ? page.next(ctx) : page.next;
    const go = () => { if (target) E.go(target); };
    if (page.milestone && store.earn(page.milestone)) awardCrystal(page.milestone).then(go);
    else go();
  };

  /** two-tries rule: after the answer has been shown, record it at the question and move on. The question's own
      "That's right!" confirmation is skipped (the reveal already showed and said the answer); a confirmation that
      awards a milestone, or that is itself a summary, is kept. */
  E.solve = function (originId, payload) {
    const q = ICM.pages[originId]; if (!q || !q.solve) return;
    const sid = q.solve(payload);
    const sp = ICM.pages[sid];
    const dest = sp && sp.kind !== 'question' && sp.kind !== 'summary' && !sp.milestone && typeof sp.next === 'string' && ICM.pages[sp.next] ? sp.next : sid;
    E.go(dest);
  };

  E.back = function () {
    const hist = history();
    if (!hist.length) { const p = cur && neighbour(cur.page, -1); if (p) E.go(p, { back: true, replace: true }); return; } // after a jump: the lesson order
    let id = hist.pop();
    while (ICM.pages[id] && ICM.pages[id].skipOnBack && hist.length) id = hist.pop();
    store.save();
    E.go(id, { back: true, replace: true });
  };

  E.replay = function () {
    if (!cur) return;
    const { page } = cur;
    if (page.noReplay) return;
    const route = routeOf(page.path);
    E.go(page.id, { replace: true, replay: true, retry: cur.ctx.retry, fromId: page.id });
    route.current = page.id;
  };

  E.pause = function (byUser) {
    if (narration) narration.pause();
    ICM.scene.pause();
    ICM.sfx.music.stop();
    if (byUser) { pausedByUser = true; dom.veil.hidden = false; setPauseIcon(); const b = dom.veil.querySelector('button'); b && b.focus(); }
  };
  E.resume = function () {
    pausedByUser = false; dom.veil.hidden = true; setPauseIcon();
    if (narration) narration.resume();
    ICM.scene.resume();
    ICM.sfx.music.start();
  };
  function setPauseIcon() { dom.pauseBtn.innerHTML = pausedByUser ? ICONS.play : ICONS.pause; dom.pauseBtn.setAttribute('aria-label', pausedByUser ? 'Resume' : 'Pause'); }

  E.toggleSound = function () {
    cfg.muted = !cfg.muted; cfg.savePrefs();
    dom.soundBtn.innerHTML = cfg.muted ? ICONS.mute : ICONS.sound;
    dom.soundBtn.setAttribute('aria-pressed', String(!cfg.muted));
    if (cfg.muted && window.speechSynthesis) speechSynthesis.cancel();
    ICM.sfx.unlock();
  };

  function onResize() {
    fitNarr(false);
    if (!cur) return;
    const z0 = E._zoom; applyFrame(cur.page); const rezoom = Math.abs((E._zoom || 1) - (z0 || 1)) > .001;
    // snap to the current teaching state; recompute any paths
    const running = ICM.scene.anims.size > 0;
    const flip = v.compact() !== E._compact; // layout mode changed: rebuild from data
    v.trayPlace();
    if (running || flip || rezoom) E.go(cur.page.id, { replace: true, instant: true, retry: cur.ctx.retry, fromId: cur.page.id });
  }

  /* ---------- crystal award (discreet, at transitions) ----------
     No crystal column on screen: the crystal pops up mid-stage, then rises and fades where it is. The store keeps the count. */
  function awardCrystal(mId) {
    ICM.sfx.crystal();
    const gem = h('div', { class: 'crystal-pop', html: v.crystalSVG(true), 'aria-hidden': 'true' });
    dom.scene.append(gem);
    dom.live.textContent = 'You earned a crystal.';
    cheer();
    const a1 = gem.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.4) rotate(-8deg)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1.06)', offset: .6 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }], { duration: cfg.ms(cfg.reducedMotion ? 150 : 520), easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
    return a1.finished.then(() => new Promise(r => setTimeout(r, cfg.ms(cfg.reducedMotion ? 300 : 380)))).then(() => {
      const a2 = gem.animate([{ opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }, { opacity: 0, transform: 'translate(-50%, calc(-50% - var(--u) * 60)) scale(.8)' }], { duration: cfg.ms(cfg.reducedMotion ? 1 : 460), easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' });
      return a2.finished;
    }).then(() => gem.remove());
  }

  /* ---------- dev jump menu (QA only; never in the learner UI) ---------- */
  function buildDevBar() {
    const sel = h('select', { 'aria-label': 'Jump to state' });
    const add = (val, label) => sel.append(h('option', { value: val, text: label }));
    add('', '— jump to —');
    for (const id of ICM.order.main) add(id, `${id} • ${ICM.pages[id].concept || ''}`);
    for (const fx of (ICM.fixtures.list || [])) add('fx:' + fx.id, `fixture • ${fx.label}`);
    for (const id of ICM.order.fractions) add(id, `${id} • fractions`);
    sel.addEventListener('change', () => { const val = sel.value; if (!val) return; E.jump(val); sel.value = ''; });
    const bar = h('div', { class: 'devbar' }, sel, h('button', { type: 'button', text: 'cue log', persistent: true, onclick: () => console.table(ICM.clock.log.slice(-40)) }));
    document.body.append(bar);
  }
  E.jump = function (val, o) {
    if (val.startsWith('fx:')) { const fx = ICM.fixtures.list.find(f => f.id === val.slice(3)); if (fx) { fx.seed(); E.go(fx.page, Object.assign({ replace: true }, o)); } return; }
    ICM.fixtures.seed(val);
    E.go(val, Object.assign({ replace: true }, o));
  };

  /* ---------- boot ---------- */
  E.start = function () {
    for (const k of Object.keys(ICM.order)) ICM.order[k].sort((a, b) => ICM.pages[a].src - ICM.pages[b].src);
    buildShell();
    // open the audio device once the first screen has painted, so the Start tap itself never stalls
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => ICM.sfx.prepare(), 0)));
    const had = store.load();
    const q = new URLSearchParams(location.search);
    const startAt = q.get('state');
    if (startAt && ICM.pages[startAt] && cfg.dev) { E.jump(startAt); return; }
    E.go('001', { replace: true, fresh: !had });
  };

  E.current = () => cur && cur.page.id;
  E.ctx = () => cur && cur.ctx;
  E.whenReady = () => new Promise(r => { if (cur && cur.ctx.isReady()) r(cur.page.id); else readyWaiters.push(r); });
  E.dom = dom;
  E.cheer = cheer;
  ICM.engine = E;

  // test hooks (no UI)
  ICM.test = { trail: () => E.trail.slice(), go: (id, o) => E.jump(id, o), current: E.current, ready: E.whenReady, state: () => store.s, log: ICM.clock.log, engine: E };
})(window.ICM = window.ICM || {});
