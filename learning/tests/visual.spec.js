/* Viewport, layout and motion checks. Run: node --test tests/visual.spec.js
   Screenshots go to $ICM_SHOTS (default: tests/.shots, not part of the build). */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('./harness.js');

const SHOTS = process.env.ICM_SHOTS || path.join(__dirname, '.shots');
fs.mkdirSync(SHOTS, { recursive: true });

const VIEWPORTS = [[1920, 1080], [1366, 768], [1280, 720], [1024, 768], [844, 390], [667, 375]];
const KEY_STATES = ['002', '004', '008', '018', '021', '036', '040', '053', '056', '070', '072', '079', '087', '092', '105', '122', '131', '132', '133', 'F01', 'F03', 'F05', 'F09', 'F10'];
const INTERACTIVE = '.nav button, .playslot button, .topnav button, .work button, .work [role="slider"], .work [role="button"], .numtray:not([hidden]) .opt';

let browser;
test.before(async () => { browser = await H.launch(); });
test.after(async () => { await browser.close(); });
test.afterEach(() => H.closeAll());

/** layout problems on the current state, measured in CSS pixels */
function audit() {
  const out = [];
  const vw = innerWidth, vh = innerHeight;
  const app = document.querySelector('.app').getBoundingClientRect();
  if (app.right > vw + 1 || app.bottom > vh + 1 || app.left < -1 || app.top < -1) out.push(`stage outside viewport ${Math.round(app.width)}x${Math.round(app.height)}`);
  const work = document.getElementById('work').getBoundingClientRect();
  const visible = el => { const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !el.closest('[hidden]'); };
  for (const el of document.querySelectorAll('.work *')) {
    if (!visible(el) || el.closest('svg') || el.classList.contains('layer-fx')) continue;
    const r = el.getBoundingClientRect();
    // frosted panels may bleed slightly into the empty gap around the work area (decorative)
    const tol = el.classList.contains('slab') ? 12 * work.width / 1190 : 4;
    // the pair screens' panel is the supplied artwork at its full proportions (layout 'stack'): its pointed ends and glow
    // reach past the work area by design, so it only has to stay on the stage
    if (el.classList.contains('slab--hero')) { if (r.left < app.left - 1 || r.right > app.right + 1 || r.top < app.top - 1 || r.bottom > app.bottom + 1) out.push('hero panel outside the stage'); continue; }
    if (r.left < work.left - tol || r.right > work.right + tol || r.top < work.top - tol || r.bottom > app.bottom + tol)
      out.push(`outside work area: ${el.className || el.tagName} "${(el.textContent || '').trim().slice(0, 20)}"`);
    if ((el.classList.contains('note') || el.classList.contains('slab') || el.classList.contains('nrow')) && el.scrollWidth > el.clientWidth + 2)
      out.push(`text overflow: ${el.className} "${el.textContent.trim().slice(0, 24)}"`);
  }
  // text that leaves its frosted panel
  const slabs = [...document.querySelectorAll('.work .slab')].filter(visible).map(s => s.getBoundingClientRect());
  for (const el of document.querySelectorAll('.work .nrow__count, .work .note, .work .proof')) {
    if (!visible(el)) continue;
    const rg = document.createRange(); rg.selectNodeContents(el); const r = rg.getBoundingClientRect(); // the text itself, not its box
    const inside = slabs.some(s => r.left >= s.left - 3 && r.right <= s.right + 3 && r.top >= s.top - 3 && r.bottom <= s.bottom + 3);
    const over = slabs.some(s => r.left < s.right && r.right > s.left && r.top < s.bottom && r.bottom > s.top);
    const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
    const centred = slabs.some(s => cx > s.left && cx < s.right && cy > s.top && cy < s.bottom);
    if (over && centred && !inside) out.push(`leaves its panel: "${el.textContent.trim().slice(0, 24)}"`);
  }
  // caption fits its capsule
  const narr = document.querySelector('.narr'), txt = document.querySelector('.narr__text');
  if (narr && !narr.classList.contains('is-hidden') && txt.scrollHeight > txt.clientHeight + 2) out.push('caption clipped');
  const tn = document.querySelector('.topnav');
  if (tn && getComputedStyle(tn).position === 'absolute') {
    const b = tn.getBoundingClientRect();
    if (b.right > vw + 1 || b.top < -1) out.push('slide panel outside viewport');
    if (narr && !narr.classList.contains('is-hidden')) { const n = narr.getBoundingClientRect(); if (n.right > b.left - 2 && n.bottom > b.top && n.top < b.bottom) out.push('caption overlaps slide panel'); }
  }
  return out;
}
/** controls whose effective tap area (hit-tested, so invisible hit rings count) is under 44 × 44 CSS px */
function smallTargets(sel) {
  const out = [];
  const ctl = el => el && el.closest('button, [role="slider"], [role="button"], .opt');
  for (const el of document.querySelectorAll(sel)) {
    const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || el.getAttribute('aria-hidden') === 'true' || el.closest('[aria-hidden="true"]')) continue;
    const r = el.getBoundingClientRect(); if (!r.width) continue;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const probes = [[-21.5, 0], [21.5, 0], [0, -21.5], [0, 21.5]].map(([dx, dy]) => [cx + dx, cy + dy]).filter(([x, y]) => x >= 0 && y >= 0 && x < innerWidth && y < innerHeight);
    const miss = probes.filter(([x, y]) => ctl(document.elementFromPoint(x, y)) !== ctl(el));
    if (miss.length) out.push(`${el.className || el.tagName} ${Math.round(r.width)}x${Math.round(r.height)} (${miss.length} edge${miss.length > 1 ? 's' : ''} short)`);
  }
  return [...new Set(out)];
}

for (const [w, hgt] of VIEWPORTS) {
  test(`layout ${w}×${hgt}: key states fit, controls ≥ 44 px, no clipped text`, async () => {
    const p = await H.open(browser, { viewport: { width: w, height: hgt } });
    const problems = [];
    for (const id of KEY_STATES) {
      const r = await H.jump(p, id);
      if (r !== id) { problems.push(`${id}: not ready`); continue; }
      await p.waitForTimeout(120);
      const a = await p.evaluate(audit);
      const s = await p.evaluate(smallTargets, INTERACTIVE);
      a.concat(s.map(x => 'small target ' + x)).forEach(x => problems.push(`${id}: ${x}`));
      await p.screenshot({ path: path.join(SHOTS, `${w}x${hgt}-${id}.png`) });
    }
    // the bottom number tray (24's nine numbers are the widest) stays inside the stage, clear of the content and the action buttons
    await H.jump(p, '021');
    for (const i of [0, 1]) {
      await p.locator('.work button.ice--socket').nth(i).click();
      const r = await p.locator('.numtray').boundingBox();
      if (r.x < 0 || r.y < 0 || r.x + r.width > w + 1 || r.y + r.height > hgt + 1) problems.push(`021 tray ${i} clipped ${JSON.stringify(r)}`);
      const clash = await p.evaluate(() => { const t = document.querySelector('.numtray').getBoundingClientRect(); return [...document.querySelectorAll('.nav__right .btn, .work .ice--socket, .narr')].some(e => { const b = e.getBoundingClientRect(); return b.left < t.right && b.right > t.left && b.top < t.bottom && b.bottom > t.top; }); });
      if (clash) problems.push(`021 tray ${i} overlaps a button, a slot or the bubble`);
      const s = await p.evaluate(smallTargets, '.numtray .opt');
      s.forEach(x => problems.push('021 small option ' + x));
      await p.screenshot({ path: path.join(SHOTS, `${w}x${hgt}-021-tray${i}.png`) });
    }
    assert.deepEqual(problems, []);
    assert.deepEqual(p.errors, []);
    await p.context().close();
  });
}

test('portrait: rotate prompt, Continue anyway reflows and stays usable', async () => {
  const p = await H.open(browser, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  assert.equal(await p.locator('#rotate').isVisible(), true);
  await p.locator('#rotate button').click();
  await H.jump(p, '002');
  assert.equal(await p.locator('#rotate').isVisible(), false);
  await p.screenshot({ path: path.join(SHOTS, 'portrait-002.png'), fullPage: true });
  await p.locator('.work button.ice--socket').first().tap();
  await p.locator('.numtray .opt').filter({ hasText: /^2$/ }).first().tap();
  assert.equal(await p.locator('.work button.ice--socket').first().getAttribute('data-value'), '2');
  const s = await p.evaluate(smallTargets, '.nav button, .topnav button, .work button');
  assert.deepEqual(s, []);
  assert.deepEqual(p.errors, []);
});

test('selection survives a resize', async () => {
  const p = await H.open(browser);
  await H.jump(p, '021');
  await H.pick(p, 0, 3);
  await p.setViewportSize({ width: 1024, height: 768 });
  await p.waitForTimeout(500); await H.settle(p);
  assert.equal(await p.locator('.work button.ice--socket').first().getAttribute('data-value'), '3');
  assert.equal(await H.current(p), '021');
});

test('swap on 004: cubes never collide mid-flight; × and = stay put', async () => {
  const p = await H.open(browser, { query: 'voice=off&speed=1&dev=1' });
  await H.jump(p, '003');
  const sample = () => p.evaluate(() => {
    const cubes = [...document.querySelectorAll('.work .eq .ice')].slice(0, 2).map(c => c.getBoundingClientRect());
    const ops = [...document.querySelectorAll('.work .eq .op')].map(o => { const r = o.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y)]; });
    return { cubes: cubes.map(r => ({ x: r.x, y: r.y, w: r.width, h: r.height })), ops };
  });
  await H.button(p, 'next');
  await p.waitForFunction(() => ICM.test.current() === '004');
  const frames = []; const t0 = Date.now();
  while (Date.now() - t0 < 6000 && (await H.current(p)) === '004') { frames.push(await sample()); await p.waitForTimeout(40); }
  assert.ok(frames.length > 10, 'swap not sampled');
  let collided = 0;
  for (const f of frames) {
    if (f.cubes.length < 2) continue;
    const [a, b] = f.cubes;
    const ix = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), iy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
    if (ix > 4 && iy > 4) collided++;
  }
  assert.equal(collided, 0, 'cubes overlapped during the swap');
  const opsSeen = new Set(frames.filter(f => f.ops.length).map(f => JSON.stringify(f.ops)));
  assert.ok(opsSeen.size <= 2, 'operators moved during the swap');
  await p.screenshot({ path: path.join(SHOTS, 'swap-settled.png') });
});

test('fracture: debris canvas clears within ~1 s; reduced motion uses no debris', async () => {
  for (const rm of ['no-preference', 'reduce']) {
    const p = await H.open(browser, { reducedMotion: rm });
    await H.jump(p, '002');
    await H.answer(p, '002', { pair: [2, 2] });
    await p.waitForFunction(() => ICM.test.current() === '008');
    await H.settle(p);
    await p.waitForTimeout(1000);
    const live = await p.evaluate(() => [...document.querySelectorAll('canvas')].filter(c => { const g = c.getContext('2d'); const d = g.getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return true; return false; }).length);
    assert.equal(live, 0, `debris still drawn (${rm})`);
    await p.screenshot({ path: path.join(SHOTS, `fracture-${rm}.png`) });
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});

test('reduced motion: a whole clean pass of the fractions path works', async () => {
  const p = await H.open(browser, { reducedMotion: 'reduce' });
  await H.jump(p, 'F00');
  const v = await H.walk(p, { mode: 'clean' });
  assert.equal(v[v.length - 1], 'FEND');
  assert.deepEqual(p.errors, []);
});
