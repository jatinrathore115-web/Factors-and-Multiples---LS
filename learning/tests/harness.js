/* Shared browser harness for flow / visual / sync tests (node:test + playwright library). */
'use strict';
const path = require('node:path');
const { pathToFileURL } = require('node:url');

function loadPlaywright() {
  try { return require('playwright'); } catch (e) { /* fall through */ }
  if (process.env.ICM_PLAYWRIGHT) return require(process.env.ICM_PLAYWRIGHT);
  throw new Error('playwright not found: run `npm install` in learning/, or set ICM_PLAYWRIGHT to a playwright package path');
}
const { chromium } = loadPlaywright();

const ROOT = path.join(__dirname, '..');
const pageUrl = (q, file) => pathToFileURL(path.join(ROOT, file || 'index.html')).href + (q ? '?' + q : '');

async function launch() {
  const channel = process.env.ICM_BROWSER_CHANNEL || 'chrome';
  return chromium.launch(channel === 'bundled' ? {} : { channel });
}

/** open the lesson with a clean store; collects console errors in page.errors */
const opened = []; // contexts opened by open(); closeAll() ends them after each test so idle pages (and their audio) do not pile up
async function closeAll() { for (const c of opened.splice(0)) await c.close().catch(() => {}); }
async function open(browser, o = {}) {
  const ctx = await browser.newContext({ viewport: o.viewport || { width: 1366, height: 768 }, reducedMotion: o.reducedMotion || 'no-preference', isMobile: !!o.isMobile, hasTouch: !!o.hasTouch });
  opened.push(ctx);
  if (o.initScript) await ctx.addInitScript(o.initScript);
  const p = await ctx.newPage();
  p.errors = [];
  p.on('console', m => { if (m.type() === 'error') p.errors.push(m.text()); });
  p.on('pageerror', e => p.errors.push('PAGEERROR ' + e.message));
  const q = o.query != null ? o.query : 'voice=off&speed=40&dev=1';
  await p.goto(pageUrl(q, o.file));
  if (!o.keepStore) { await p.evaluate(() => { localStorage.clear(); }); await p.reload(); }
  await p.waitForFunction(() => window.ICM && ICM.test && ICM.test.current());
  return p;
}

/** wait until the current page is ready for input; returns its id */
async function settle(p, ms = 20000) {
  return p.evaluate(ms => Promise.race([ICM.test.ready(), new Promise(r => setTimeout(() => r(null), ms))]), ms);
}
const current = p => p.evaluate(() => ICM.test.current());
async function jump(p, id) {
  const want = id.startsWith('fx:') ? await p.evaluate(i => ICM.fixtures.list.find(f => f.id === i).page, id.slice(3)) : id;
  await p.evaluate(i => ICM.test.go(i), id);
  await p.waitForFunction(i => ICM.test.current() === i, want, { polling: 100, timeout: 60000 }); // timer polling: a busy machine can starve animation frames
  return settle(p);
}
const kindOf = (p, id) => p.evaluate(i => ICM.pages[i] && ICM.pages[i].kind, id);
const state = p => p.evaluate(() => JSON.parse(JSON.stringify(ICM.test.state())));

/* nav buttons are re-rendered when a page becomes ready, so press the live one via the DOM
   (pickers, cubes, drags and keyboard paths use real input elsewhere) */
async function press(p, sel) {
  // find and press in one step, so a re-render between finding and pressing cannot leave a stale or missing button
  return p.waitForFunction(sel => { const b = document.querySelector(sel); if (!b) return false; b.click(); return b.dataset.btn; }, sel, { timeout: 15000 }).then(h => h.jsonValue());
}
// Next is always live (free navigation); tests press it once the screen's own way on is open (data-ready), as a learner would
const button = (p, id) => press(p, `:is(.nav__right, .topnav, .playslot) [data-btn="${id}"][aria-disabled="false"]` + (id === 'next' ? '[data-ready="true"]' : ''));
// the page's main action: an action button at the bottom right, else Next in the top-right panel
async function primary(p) {
  await p.waitForFunction(() => !!document.querySelector('.playslot [data-primary][aria-disabled="false"], .nav__right .btn--primary[aria-disabled="false"], .topnav [data-btn="next"][data-ready="true"]'), null, { timeout: 15000 });
  // the bar re-renders when a page becomes ready, so find and press the live button in one step (retrying across a re-render)
  return p.waitForFunction(() => { const b = document.querySelector('.playslot [data-primary][aria-disabled="false"]') || document.querySelector('.nav__right .btn--primary[aria-disabled="false"]') || document.querySelector('.topnav [data-btn="next"][data-ready="true"]'); if (!b) return false; b.click(); return b.dataset.btn; }, null, { timeout: 15000 }).then(h => h.jsonValue());
}
/** choose value v for the i-th answer slot on the work area: tap the slot, then the number in the bottom tray */
async function pick(p, i, v) {
  await p.locator('.work button.ice--socket').nth(i).click();
  await p.locator('.numtray:not([hidden]) .opt').filter({ hasText: new RegExp('^' + v + '$') }).first().click();
}

/* ---------- independent answer oracle (from the brief's ledger, not from the implementation) ---------- */
const M = require('../core/math.js');
const PAIR_TARGET = { '002': 6, '007': 6, '011': 15, '013': 15, '021': 24, '023': 24, '025': 24, '027': 24 };
const RIGHT = {
  '037': { pick: 24 }, '040': { pick: 12 }, '044': { pick: 8 }, '047': { pick: 6 }, '053': { pick: 4 }, '067': { pick: 6 },
  '061': { pick: 36 }, '062': { pick: 18 }, '063': { pick: 12 }, '064': { pick: 9 },
  '079': { sel: M.shared(M.factors(24), M.factors(36)) }, '084': { sel: M.shared(M.factors(12), M.factors(15)) },
  '092': { pick: 18 }, '095': { pick: 24 }, '097': { pick: 30 },
  '107': { pick: 8 }, '109': { pick: 16 }, '111': { pick: 24 }, '114': { pick: 32 },
  '118': { sel: [24, 48] }, '123': { sel: [12, 24] },
  '132': { roles: 'right' },
  F01: { strip: 'A' }, F02: { choice: '1/4' }, F03: { cells: [1, 2, 4] }, F04: { choice: '2/5' }, F05: { tick: 3 },
  F06: { choice: '2/4' }, F07: { choice: '1/3' }, F08: { choice: '4/5' }, F09: { tick: 5 }, F10: { cells: [1, 3, 5] }
};
/** the brief's wrong examples in their contexts, plus one per remaining check type */
const WRONG = {
  '002': { pair: [2, 2], fail: '008' }, '011': { pair: [3, 4], fail: '014' }, '021': { pair: [3, 6], fail: '029' },
  '037': { pick: 25, fail: '041' }, '040': { pick: 10, fail: '041' },
  '079': { sel: [1, 2, 3, 4, 6, 8, 12], fail: '080' }, '084': { sel: [1, 3, 5], fail: '085' },
  '092': { pick: 16, fail: '093' }, '107': { pick: 9, fail: '112' },
  '118': { sel: [24, 30, 48], fail: '119' }, '123': { sel: [9, 12, 24], fail: '124' },
  '132': { roles: 'swap', inline: true },
  F01: { strip: 'B', inline: true }, F03: { cells: [1, 2], inline: true }, F04: { choice: '5/2', inline: true }, F05: { tick: 2, inline: true },
  F07: { choice: '1/6', inline: true }, F08: { choice: '3/5', inline: true }, F09: { tick: 4, inline: true }, F10: { cells: [1, 2], inline: true }
};
const ERROR_STATES = ['008', '014', '029', '041', '080', '085', '093', '112', '119', '124'];

async function nextPair(p, id) {
  const t = PAIR_TARGET[id];
  const s = await state(p);
  const found = new Set((s.discovered[t] || []).filter(x => x.at !== id).map(x => x.key));
  const [A, B] = await p.evaluate(() => [...document.querySelectorAll('.work button.ice--socket')].slice(0, 2).map(e => e.dataset.options.split(',').map(Number)));
  for (const a of A) for (const b of B) if (a * b === t && !found.has(M.key(a, b))) return [a, b];
  throw new Error(`no new pair of ${t} offered at ${id}: ${A} / ${B}`);
}
/** values each picker on the work area offers */
const offered = p => p.evaluate(() => [...document.querySelectorAll('.work button.ice--socket')].map(e => e.dataset.options.split(',').map(Number)));

/** perform an answer spec on the current question; then click its submit control */
async function answer(p, id, spec) {
  if (spec.pair) {
    await pick(p, 0, spec.pair[0]); await pick(p, 1, spec.pair[1]);
    // the explore screens (with Done) submit with Add pair, the others with Check; both appear once the pair is complete
    const explore = p.locator('.nav__right [data-btn="done"]');
    await button(p, (await explore.count()) ? 'add' : 'check');
  } else if (spec.pick != null) {
    await pick(p, 0, spec.pick); await button(p, 'check');
  } else if (spec.sel) {
    // clear any earlier selection (each value toggles from either occurrence), then tap each wanted value once
    const on = await p.evaluate(() => [...new Set([...document.querySelectorAll('.work .tapcube[aria-pressed="true"]')].map(b => b.dataset.v))]);
    for (const v of on) await p.locator(`.work .tapcube[data-v="${v}"]`).first().click();
    for (const v of spec.sel) await p.locator(`.work .tapcube[data-v="${v}"]`).first().click();
    await button(p, 'check');
  } else if (spec.roles) {
    const [f, m] = spec.roles === 'right' ? ['factors', 'multiple'] : ['multiple', 'factors'];
    for (const [k, role] of [[f, 'f'], [m, 'm']]) {
      const placed = await p.evaluate(([k, role]) => { const d = document.querySelector(`.drop[data-role="${role}"] .label-tag`); return d ? d.dataset.k : null; }, [k, role]);
      if (placed === k) continue;
      await p.locator(`.label-tag[data-k="${k}"]`).click();
      await p.locator(`.drop[data-role="${role}"]`).click({ position: { x: 6, y: 6 } });
    }
    await button(p, 'check');
  } else if (spec.strip) {
    await p.locator(`.work .strip[data-k="${spec.strip}"]`).click(); await button(p, 'check');
  } else if (spec.choice) {
    await p.locator(`.work .tapcube[data-key="${spec.choice}"]`).click(); await button(p, 'check');
  } else if (spec.cells) {
    const n = await p.locator('.work button[aria-label^="part "]').count();
    for (let i = 1; i <= n; i++) {
      const c = p.locator(`.work button[aria-label="part ${i} of ${n}"]`);
      const on = (await c.getAttribute('aria-pressed')) === 'true';
      if (on !== spec.cells.includes(i)) await c.click();
    }
    await button(p, 'check');
  } else if (spec.tick != null) {
    const s = p.locator('.work [role="slider"]');
    await s.focus(); await p.keyboard.press('Home');
    for (let i = 0; i < spec.tick; i++) await p.keyboard.press('ArrowRight');
    await button(p, 'check');
  } else throw new Error('no answer spec for ' + id);
}

async function rightSpec(p, id) {
  if (PAIR_TARGET[id]) return { pair: await nextPair(p, id) };
  return RIGHT[id];
}

/**
 * Walk from the current state until `stop` (default END/FEND).
 * mode: 'clean' answers right; 'wrong-first' gives the WRONG example once at each listed question.
 */
async function walk(p, o = {}) {
  const stop = o.stop || ['END', 'FEND'];
  const visited = []; const tried = new Set();
  for (let step = 0; step < (o.maxSteps || 600); step++) {
    const id = await settle(p);
    if (!id) throw new Error('not ready at ' + (await current(p)) + ' after ' + visited.slice(-5).join('>'));
    if (visited[visited.length - 1] !== id) visited.push(id);
    if (stop.includes(id)) return visited;
    try {
    if (o.onPage) { const r = await o.onPage(id, visited); if (r === 'handled') continue; }
    const kind = await kindOf(p, id);
    const solved = await p.evaluate(i => !!ICM.test.state().completedChecks[i], id);
    if (kind === 'question' && !solved) {
      if (o.mode === 'wrong-first' && WRONG[id] && !tried.has(id)) { tried.add(id); await answer(p, id, WRONG[id]); }
      else await answer(p, id, await rightSpec(p, id));
    } else await primary(p);
    } catch (e) { e.message = `[at ${id} after ${visited.slice(-4).join('>')}] ` + e.message; throw e; }
  }
  throw new Error('walk did not finish: ' + visited.slice(-8).join('>'));
}

module.exports = { offered, launch, open, closeAll, settle, current, jump, kindOf, state, button, primary, pick, answer, rightSpec, walk, nextPair, RIGHT, WRONG, ERROR_STATES, PAIR_TARGET, pageUrl, ROOT, M };
