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
    dom.tray = h('div', { class: 'tray', 'aria-label': 'Crystals earned', role: 'img' });
    dom.scene.append(dom.tray);
    dom.text = h('p', { class: 'narr__text', 'aria-hidden': 'true' });
    dom.tag = h('span', { class: 'narr__tag', 'aria-hidden': 'true' });
    dom.narr = h('header', { class: 'narr' }, dom.text); // no mode label on screen (dom.tag kept detached so updateTag stays harmless)
    dom.live = h('div', { class: 'sr-only', 'aria-live': 'polite', role: 'status' });
    dom.birdInner = h('div', { class: 'guide__inner' }, h('img', { src: ICM.assets.bird, alt: '' }));
    dom.bird = h('div', { class: 'guide', 'aria-hidden': 'true' }, dom.birdInner);
    const ib = (name, label, fn) => { const b = h('button', { class: 'icon-btn', type: 'button', 'aria-label': label, title: label, html: ICONS[name] }); b.addEventListener('click', fn); return b; };
    dom.backBtn = ib('back', 'Back', () => E.back());
    dom.replayBtn = ib('replay', 'Replay', () => E.replay());
    dom.pauseBtn = ib('pause', 'Pause', () => (pausedByUser ? E.resume() : E.pause(true)));
    dom.soundBtn = ib(cfg.muted ? 'mute' : 'sound', 'Sound', () => E.toggleSound());
    dom.soundBtn.setAttribute('aria-pressed', String(!cfg.muted));
    dom.setBtn = ib('settings', 'Settings', () => openSettings());
    dom.right = h('div', { class: 'nav__right' });
    dom.play = h('div', { class: 'playslot' }); // the title's round play button, centred on the stage
    dom.nextSlot = h('div', { class: 'topnav__next' });
    dom.nextSlot.append(h('button', { class: 'btn btn--primary btn--next', type: 'button', 'aria-disabled': 'true', tabindex: '-1', 'data-btn': 'next-off', text: 'Next' })); // stable width before the first page
    dom.count = h('div', { class: 'topnav__count', role: 'status' });
    dom.bar = h('div', { class: 'topnav__fill' });
    dom.top = h('nav', { class: 'topnav', 'aria-label': 'Slides' }, dom.backBtn,
      h('div', { class: 'topnav__progress' }, dom.count, h('div', { class: 'topnav__bar', 'aria-hidden': 'true' }, dom.bar)), dom.nextSlot);
    dom.nav = h('nav', { class: 'nav', 'aria-label': 'Lesson controls' },
      h('div', { class: 'nav__spacer' }), dom.right); // no replay / pause / sound / settings bar on screen (the buttons stay detached so their engine calls stay harmless)
    dom.veil = h('div', { class: 'paused-veil', hidden: true },
      h('button', { class: 'btn btn--primary', type: 'button', text: 'Resume', persistent: true, onclick: () => E.resume() }));
    dom.dialog = buildSettings();
    root.append(dom.scene, dom.narr, dom.bird, dom.top, dom.nav, dom.play, dom.veil, dom.dialog, dom.live);
    renderTray();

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

  function renderTray() {
    const ms = ICM.milestones || [];
    dom.tray.innerHTML = '';
    let n = 0;
    for (const m of ms) { const on = !!store.s.earned[m.id]; if (on) n++; dom.tray.append(h('div', { class: 'tray__slot' + (on ? ' is-on' : ''), html: v.crystalSVG(on), 'data-m': m.id })); }
    dom.tray.setAttribute('aria-label', `Crystals earned: ${n} of ${ms.length}`);
    dom.tray.hidden = !cur || cur.page.path === 'fractions' ? (cur && cur.page.path === 'fractions') : false;
  }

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
  /** one-line caption: the box hugs the line; the font shrinks only as far as the line needs to fit beside the slide panel.
      Below LEGIBLE_PX the caption wraps instead (small phones, the longest lines). Eases between sizes. */
  const GUIDE_RIGHT = 92 + 140; // .guide left + width in stage units (styles/stage.css)
  const LEGIBLE_PX = 12; // px: the caption is extra-bold, still readable on a phone at 12 px
  const WRAP_MIN_PX = 10; // px: only for a three-line caption that still overflows at 12 px (the longest line on a phone)
  function fitNarr(animate) {
    const el = dom.narr, t = dom.text;
    if (!el) return;
    if (el._fit) { el._fit.cancel(); el._fit = null; t.style.width = ''; }
    const before = animate && !el.classList.contains('is-hidden') && el.offsetWidth ? el.getBoundingClientRect() : null;
    el.style.width = ''; t.style.fontSize = ''; t.style.webkitLineClamp = ''; t.classList.remove('is-wrap');
    if (getComputedStyle(el).position !== 'absolute' || !t.textContent.trim()) return; // portrait reflow: full width, wrapping
    // widest allowed: centred on the stage, clear of the guide on the left and the slide panel on the right
    const ar = document.getElementById('app').getBoundingClientRect(), unit = ar.width / 1600, cx = ar.left + ar.width / 2;
    let half = ar.width / 2 - 24 * unit;
    if (dom.top && getComputedStyle(dom.top).position === 'absolute') half = Math.min(half, dom.top.getBoundingClientRect().left - 22 * unit - cx);
    half = Math.min(half, (800 - GUIDE_RIGHT - 12) * unit); // the guide's corner place (not its live box: it may still be flying back from the title)
    el.style.maxWidth = `calc(var(--u) * ${(2 * half / unit).toFixed(1)})`;
    const cs = getComputedStyle(el), app = unit, pads = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 4;
    const avail = parseFloat(getComputedStyle(el).maxWidth) - pads;
    const extent = () => { const rg = document.createRange(); rg.selectNodeContents(t); const rects = [...rg.getClientRects()].filter(r => r.width > 0);
      return rects.length ? Math.max(...rects.map(r => r.right)) - Math.min(...rects.map(r => r.left)) : 0; };
    t.classList.add('is-measuring'); // words not yet spoken are drawn shrunk (pop-in); measure them at full size
    let textW = extent();
    if (!textW) { t.classList.remove('is-measuring'); return; }
    if (textW > avail) {
      const basePx = parseFloat(getComputedStyle(t).fontSize), px = Math.floor(basePx * avail / textW * 4) / 4;
      if (px >= LEGIBLE_PX) { let f = px; t.style.fontSize = f + 'px'; while (extent() > avail && f - .5 >= LEGIBLE_PX) { f -= .5; t.style.fontSize = f + 'px'; } } // font hinting can round a line a pixel wider
      else { // too long for one legible line on this screen: up to three balanced lines, smaller until none is clipped
        t.classList.add('is-wrap'); let f = Math.max(LEGIBLE_PX, Math.min(basePx, Math.floor(basePx * avail * 1.8 / textW))); t.style.fontSize = f + 'px';
        const clipped = () => t.scrollHeight > t.clientHeight + 2;
        while (clipped() && f - .5 >= LEGIBLE_PX) { f -= .5; t.style.fontSize = f + 'px'; }
        if (clipped()) t.style.webkitLineClamp = '4'; // a fourth line before going under 12 px
        while (clipped() && f - .5 >= WRAP_MIN_PX) { f -= .5; t.style.fontSize = f + 'px'; }
      }
      textW = Math.min(extent(), avail);
    }
    t.classList.remove('is-measuring');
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
      bird: (kind) => bird(kind),
      /** say a new line in the capsule (inline feedback without navigation); cues as for pages */
      say(line, cues) {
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
  function renderButtons() {
    if (!cur) return;
    const { page, ctx } = cur;
    const list = (page.buttons ? page.buttons(ctx) : defaultButtons(page, ctx)) || [];
    const ae = document.activeElement;
    const focusedId = ae && ae.dataset && (dom.right.contains(ae) || dom.nextSlot.contains(ae) || dom.play.contains(ae)) ? ae.dataset.btn : null;
    dom.right.innerHTML = ''; dom.nextSlot.innerHTML = ''; dom.play.innerHTML = '';
    let hasNext = false;
    for (const b of list) {
      const enabled = ctx.isReady() && b.enabled !== false;
      const isNext = b.id === 'next';
      const el = b.round
        ? h('button', { class: 'btn-play', type: 'button', 'data-btn': b.id || b.label, 'data-primary': 'true', 'aria-label': b.label, title: b.label, 'aria-disabled': String(!enabled), html: ICONS.playRound })
        : h('button', { class: 'btn ' + (isNext ? 'btn--primary btn--next' : b.primary ? 'btn--primary' : 'btn--ghost'), type: 'button', 'data-btn': b.id || b.label, 'aria-disabled': String(!enabled) });
      if (!b.round) el.textContent = b.label;
      el.addEventListener('click', () => {
        if (el.getAttribute('aria-disabled') === 'true' || !cur || cur.ctx !== ctx || !ctx.isReady()) return;
        ICM.sfx.unlock(); ICM.sfx.click(); // unlock first: on the title this tap is the first gesture, and the click still sounds
        if (b.round) { el.classList.add('is-pressed'); el.setAttribute('aria-disabled', 'true'); }
        b.run(ctx);
      });
      if (b.round) dom.play.append(el); else if (isNext) { hasNext = true; dom.nextSlot.append(el); } else dom.right.append(el);
    }
    if (!hasNext) dom.nextSlot.append(h('button', { class: 'btn btn--primary btn--next', type: 'button', 'aria-disabled': 'true', tabindex: '-1', 'data-btn': 'next-off', text: 'Next' }));
    // a round play button with a text button under it (the practice title) moves up so the two never touch
    dom.play.classList.toggle('has-companion', dom.play.childElementCount > 0 && dom.right.childElementCount > 0);
    if (focusedId) { const f = document.querySelector(`.nav__right [data-btn="${CSS.escape(focusedId)}"], .topnav__next [data-btn="${CSS.escape(focusedId)}"], .playslot [data-btn="${CSS.escape(focusedId)}"]`); if (f) f.focus(); }
    dom.backBtn.setAttribute('aria-disabled', String(!history().length));
    renderProgress(page);
  }
  /** slide counter: PDF slide number of the current state out of 135 (fractions: practice step out of 10) */
  function renderProgress(page) {
    let n, total, show = true;
    if (page.path === 'fractions') { total = 10; n = Math.max(0, Math.min(10, page.src - 1000)); if (page.kind === 'title') show = false; if (page.kind === 'finish') n = 10; }
    else { total = 135; n = page.kind === 'finish' ? 135 : Math.min(135, page.src); }
    dom.count.textContent = show ? `${n} / ${total}` : '';
    dom.count.setAttribute('aria-label', show ? `Slide ${n} of ${total}` : '');
    dom.top.classList.toggle('is-blank', !show);
    dom.bar.style.transform = `scaleX(${show ? n / total : 0})`;
  }
  function defaultButtons(page, ctx) {
    if (page.kind === 'question') return [];
    return [{ id: 'next', label: page.nextLabel || 'Next', primary: true, run: () => E.next() }];
  }

  /* ---------- history ---------- */
  function routeOf(path) { return path === 'fractions' ? store.s.fracRoute : store.s.route; }
  function history() { return cur ? routeOf(cur.page.path).history : []; }

  /* ---------- bird ---------- */
  function bird(kind) {
    if (kind === 'hop') { dom.bird.classList.remove('is-hop'); void dom.bird.offsetWidth; dom.bird.classList.add('is-hop'); ICM.scene.after(700, () => dom.bird.classList.remove('is-hop')); }
    else if (kind === 'look') { dom.bird.classList.add('is-look'); ICM.scene.after(900, () => dom.bird.classList.remove('is-look')); }
    else if (kind === 'title') dom.bird.classList.add('is-title');
    else if (kind === 'home') dom.bird.classList.remove('is-title');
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
        if (!across && (!dst || (Math.abs(r.left - s.r.left) < 4 && Math.abs(r.top - s.r.top) < 4 && Math.abs(r.width / s.r.width - 1) < .03))) { s.c.remove(); continue; }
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
    // carried elements fly between screens: across concepts always, inside one only when the element moves
    const snap = prev && !o.instant && prev.page.id !== id ? snapCarry() : null;
    const doEnter = () => { dom.work.getAnimations().forEach(a => a.cancel()); enter(page, Object.assign({ fromId: prev ? prev.page.id : null }, o)); flyCarry(snap, changeGroup); };
    if (prev && changeGroup && !o.instant && !cfg.reducedMotion && dom.work.children.length) {
      // concept change: fade unrelated content out over 140 ms, keep the cave stable
      v.closePicker(false);
      if (narration) narration.stop();
      // one layer fades, not every child: a single compositing surface keeps the frame rate up
      const fade = dom.work.animate([{ opacity: 1 }, { opacity: 0 }], { duration: cfg.ms(140), fill: 'forwards' });
      const token = (E._tok = (E._tok || 0) + 1);
      fade.finished.catch(() => 0).then(() => { if (E._tok === token) doEnter(); });
    } else doEnter();
  };

  /* ---------- fit: scale a concept group's measured content into the stage band, centre each screen on the stage axis ----------
     One zoom and one vertical placement per group (content/frames.js); each screen's own width (ICM.frameX) centres it
     horizontally under the centred caption. Phones in compact mode and the portrait reflow keep the base layout.
     Work-area units (--u) scale with it; screen-measured motion follows. */
  const BAND = { x: 205, y: 176, w: 1190, h: 530 }, ZMAX = 1.45;
  function applyFrame(page, glide) {
    const w = dom.work, z0 = E._zoom || 1, before = glide ? w.getBoundingClientRect().left : 0;
    let css = '', z = 1;
    const f = cfg.frames && page && page.fit !== false && getComputedStyle(dom.narr).position === 'absolute' && !v.compact() && ICM.frames && ICM.frames[page.group];
    if (f) {
      const [fx, fy, fw, fh] = f, B = page.band || BAND; // a page may reserve part of the stage (the title keeps room for its play button)
      z = Math.max(1, Math.min(ZMAX, B.w / fw, B.h / fh));
      // horizontally each screen centres its own content on the stage axis (under the centred caption); the zoom and the
      // vertical placement stay per concept, so screens of a concept share one scale and one baseline
      const px = ICM.frameX && ICM.frameX[page.id], [hx, hw] = px || [fx, fw];
      const L = B.x + (B.w - z * hw) / 2 - z * hx;
      let T = B.y + (B.h - z * fh) / 2 - z * fy;
      T = Math.max(T, B.y - z * fy); // never above the band (the narrator)
      const su = '100cqw / 1600';
      css = `--u: calc(${su} * ${z.toFixed(4)}); left: calc(${su} * ${L.toFixed(1)}); top: calc(${su} * ${T.toFixed(1)}); width: calc(${su} * ${(1190 * z).toFixed(1)}); height: calc(${su} * ${(558 * z).toFixed(1)});`;
    }
    w.style.cssText = css; E._zoom = z;
    // inside a concept, a screen whose content is wider or narrower glides to its new centre instead of jumping
    if (glide && !cfg.reducedMotion && Math.abs(z - z0) < .001) {
      const dx = before - w.getBoundingClientRect().left;
      if (Math.abs(dx) > 2) w.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: cfg.ms(460), easing: 'cubic-bezier(.3,0,.2,1)' });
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
    applyFrame(page, !o.instant && cur && cur.page.group === page.group && cur.page.id !== page.id);
    E._tok = (E._tok || 0) + 1;
    pausedByUser = false; dom.veil.hidden = true; setPauseIcon();
    const ctx = makeCtx(page, o);
    cur = { page, ctx };
    E._compact = v.compact();
    E.trail.push(page.id); if (E.trail.length > 4000) E.trail.splice(0, 1000);
    renderTray();
    if (page.kind !== 'title') bird('home');
    let line;
    try {
      page.build && page.build(ctx);
      line = typeof page.line === 'function' ? page.line(ctx) : page.line;
    } catch (e) { console.error('build failed for', page.id, e); line = line || ''; }
    ctx.line = line;
    dom.narr.classList.toggle('is-hidden', !line);
    setCaption(line || '');
    renderButtons();
    const groupEnter = o.fromId == null || (ICM.pages[o.fromId] && ICM.pages[o.fromId].group !== page.group) || o.back || o.fresh;
    if (groupEnter && !o.instant) [...dom.work.children].forEach((k, i) => ICM.motion.fadeIn(k, Math.min(i * 30, 150), 320));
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
    if (o.instant || o.back || !line || page.silent) {
      // Back/jump: rebuild the settled visual state, suppress past sounds, no narration
      ICM.scene.instant = true;
      const mute = cfg.muted; cfg.muted = true;
      revealWords(1e9);
      cues.forEach(c => { try { promises.push(settle(c.run && c.run())); } catch (e) { console.error(e); } });
      cfg.muted = mute;
      Promise.all(promises).then(() => { ICM.scene.instant = false; });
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
      const b = dom.right.querySelector('.btn--primary[aria-disabled="false"]'); if (b && document.activeElement.closest('.nav__right, .topnav__next')) b.focus({ preventScroll: true });
      return;
    }
    // the title's round play button is not auto-focused (no focus ring on arrival); Tab reaches it
    const b = dom.play.childElementCount ? null : dom.right.querySelector('.btn--primary[aria-disabled="false"]') || dom.nextSlot.querySelector('[aria-disabled="false"]');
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

  E.back = function () {
    const hist = history(); if (!hist.length) return;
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
    if (byUser) { pausedByUser = true; dom.veil.hidden = false; setPauseIcon(); const b = dom.veil.querySelector('button'); b && b.focus(); }
  };
  E.resume = function () {
    pausedByUser = false; dom.veil.hidden = true; setPauseIcon();
    if (narration) narration.resume();
    ICM.scene.resume();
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
    v.closePicker(false);
    if (running || flip || rezoom) E.go(cur.page.id, { replace: true, instant: true, retry: cur.ctx.retry, fromId: cur.page.id });
  }

  /* ---------- crystal award (discreet, at transitions) ---------- */
  function awardCrystal(mId) {
    ICM.sfx.crystal();
    const slot = dom.tray.querySelector(`[data-m="${mId}"]`);
    const gem = h('div', { class: 'tray__slot is-on', html: v.crystalSVG(true), 'aria-hidden': 'true' });
    gem.style.cssText = 'position:absolute;left:50%;top:44%;width:calc(var(--u)*90);height:calc(var(--u)*120);transform:translate(-50%,-50%);z-index:35;';
    dom.scene.append(gem);
    dom.live.textContent = 'You earned a crystal.';
    bird('hop');
    const sr = dom.scene.getBoundingClientRect();
    const tr = slot ? slot.getBoundingClientRect() : sr;
    const gr = gem.getBoundingClientRect();
    const dx = tr.left + tr.width / 2 - (gr.left + gr.width / 2), dy = tr.top + tr.height / 2 - (gr.top + gr.height / 2);
    const s = tr.width / gr.width;
    const a1 = gem.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.4) rotate(-8deg)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1.06)', offset: .6 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }], { duration: cfg.ms(cfg.reducedMotion ? 150 : 520), easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
    return a1.finished.then(() => new Promise(r => setTimeout(r, cfg.ms(cfg.reducedMotion ? 300 : 380)))).then(() => {
      const a2 = gem.animate([{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(${s})` }], { duration: cfg.ms(cfg.reducedMotion ? 1 : 560), easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' });
      return a2.finished;
    }).then(() => { gem.remove(); renderTray(); });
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
  E.renderTray = renderTray;
  E.dom = dom;
  E.bird = bird;
  ICM.engine = E;

  // test hooks (no UI)
  ICM.test = { trail: () => E.trail.slice(), go: (id, o) => E.jump(id, o), current: E.current, ready: E.whenReady, state: () => store.s, log: ICM.clock.log, engine: E };
})(window.ICM = window.ICM || {});
