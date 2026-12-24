/* Narration ↔ visual cue timing. Run: node --test tests/sync.spec.js
   No recorded voice exists yet, so this measures the silent (estimated-onset) clock at normal speed.
   It does NOT prove synchronisation with a real recording. A JSON report is written to $ICM_SHOTS/sync-report.json. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('./harness.js');

const SHOTS = process.env.ICM_SHOTS || path.join(__dirname, '.shots');
fs.mkdirSync(SHOTS, { recursive: true });
const STATES = ['002', '003', '004', '005', '006', '018', '019', '020', '032', '035', '056', '059', '070', '087', '092', '105', '122', '131', '133', 'F02', 'F03'];

let browser;
test.before(async () => { browser = await H.launch(); });
test.after(async () => { await browser.close(); });
test.afterEach(() => H.closeAll());

async function playState(p, id) {
  await p.evaluate(() => { ICM.clock.log.length = 0; });
  await p.evaluate(i => ICM.test.go(i), id);
  await p.waitForFunction(i => ICM.test.current() === i, id);
  const r = await H.settle(p, 30000);
  assert.equal(r, id, id + ' did not finish narrating');
  return p.evaluate(() => ICM.clock.log.map(x => ({ ...x })));
}

test('cue onsets at normal speed (silent clock): every cue once, in order, never early; ≤ 5% over 80 ms', async (t) => {
  const p = await H.open(browser, { query: 'voice=off&speed=1&dev=1' });
  // as in real use: the title screen (which waits for a tap) has finished its first paint before any narrated page.
  // A jump within milliseconds of load can still see one slow first frame (reported separately in docs/test-report.md).
  await H.settle(p); await p.waitForTimeout(800);
  const rows = [];
  for (const id of STATES) {
    const log = await playState(p, id);
    const keys = log.map(x => x.cue);
    assert.equal(new Set(keys).size, keys.length, id + ': a cue fired twice');
    for (let i = 1; i < log.length; i++) assert.ok(log[i].target >= log[i - 1].target - 0.5, id + ': cues out of order');
    for (const x of log) rows.push({ ...x, deviation: +(x.actual - x.target).toFixed(1) });
  }
  const devs = rows.map(r => r.deviation);
  const report = {
    mode: 'silent (estimated word onsets; no recorded VO available)', speed: 1, cues: rows.length,
    maxDeviationMs: Math.max(...devs), meanDeviationMs: +(devs.reduce((a, b) => a + b, 0) / devs.length).toFixed(1),
    over80: rows.filter(r => r.deviation > 80), over120: rows.filter(r => r.deviation > 120), early: rows.filter(r => r.deviation < -1), rows
  };
  fs.writeFileSync(path.join(SHOTS, 'sync-report.json'), JSON.stringify(report, null, 2));
  assert.ok(rows.length >= 30, 'too few cues measured: ' + rows.length);
  assert.deepEqual(report.early, [], 'a cue fired before its word');
  // brief: aim for ≤ 80 ms, investigate > 120 ms. A single dropped frame on a busy machine is reported, not hidden;
  // systematic drift (more than 5% of cues late) fails.
  const late = report.over80.map(r => `${r.state} ${r.cue} +${r.deviation}ms`);
  if (late.length) t.diagnostic('cues over 80 ms: ' + late.join(', '));
  assert.ok(report.over80.length <= Math.floor(rows.length * 0.05), 'too many late cues: ' + late.join(', '));
  assert.ok(report.meanDeviationMs <= 40, 'mean deviation ' + report.meanDeviationMs + ' ms');
  assert.deepEqual(p.errors, []);
});

test('pause holds cues; resume continues on the same clock', async () => {
  const p = await H.open(browser, { query: 'voice=off&speed=1&dev=1' });
  await p.evaluate(() => { ICM.clock.log.length = 0; ICM.test.go('019'); });
  await p.waitForFunction(() => ICM.test.current() === '019');
  await p.waitForTimeout(250);
  await p.evaluate(() => ICM.engine.pause(true)); // no on-screen pause button; the veil is what a learner sees
  const n = await p.evaluate(() => ICM.clock.log.length);
  await p.waitForTimeout(1500);
  assert.equal(await p.evaluate(() => ICM.clock.log.length), n, 'a cue fired while paused');
  assert.equal(await p.locator('.paused-veil').isVisible(), true);
  await p.locator('.paused-veil button').click();
  assert.equal(await H.settle(p, 20000), '019');
  const log = await p.evaluate(() => ICM.clock.log.map(x => ({ ...x })));
  for (const x of log) assert.ok(x.actual - x.target <= 80 && x.actual - x.target >= -1, `${x.cue} deviation ${x.actual - x.target}`);
  assert.deepEqual(p.errors, []);
});

test('a hidden tab pauses narration; replay re-runs cues once without losing state', async () => {
  const p = await H.open(browser, { query: 'voice=off&speed=1&dev=1' });
  await p.evaluate(() => ICM.test.go('018'));
  await p.waitForFunction(() => ICM.test.current() === '018');
  await p.waitForTimeout(200);
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  assert.equal(await p.locator('.paused-veil').isVisible(), true, 'hidden tab did not pause');
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); });
  await p.locator('.paused-veil button').click();
  assert.equal(await H.settle(p, 20000), '018');
  await p.evaluate(() => { ICM.clock.log.length = 0; });
  await p.evaluate(() => ICM.engine.replay());
  assert.equal(await H.settle(p, 20000), '018');
  const keys = await p.evaluate(() => ICM.clock.log.map(x => x.cue));
  assert.ok(keys.length > 0, 'replay ran no cues');
  assert.equal(new Set(keys).size, keys.length, 'replay fired a cue twice');
  assert.deepEqual(p.errors, []);
});

test('muted / voice preview unavailable: the silent path still completes every page', async () => {
  const p = await H.open(browser, { query: 'speed=4&dev=1' }); // voice not disabled: headless has no speech voices, so the clock must fall back
  for (const id of ['002', '019', 'F02']) {
    await p.evaluate(i => ICM.test.go(i), id);
    await p.waitForFunction(i => ICM.test.current() === i, id);
    assert.equal(await H.settle(p, 30000), id);
  }
  assert.deepEqual(p.errors, []);
});

/* A stand-in speech engine (headless browsers have no audible voice): it reports its start after a delay, as real engines do,
   then a word boundary for every spoken word at known times. Captions must show each word at its boundary, never before. */
function fakeSpeech() {
  const bounds = []; let timers = [];
  window.__speech = { bounds, startedAt: null };
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
    getVoices: () => [], onvoiceschanged: null, pause() {}, resume() {},
    cancel() { timers.forEach(clearTimeout); timers = []; },
    speak(u) {
      const START = 450, STEP = 260; const words = []; const re = /\S+/g; let m;
      while ((m = re.exec(u.text))) words.push(m.index);
      timers.push(setTimeout(() => { window.__speech.startedAt = performance.now(); u.onstart && u.onstart(); }, START));
      words.forEach((ci, k) => timers.push(setTimeout(() => { bounds.push({ ci, t: performance.now() }); u.onboundary && u.onboundary({ name: 'word', charIndex: ci }); }, START + 30 + k * STEP)));
      timers.push(setTimeout(() => u.onend && u.onend(), START + 30 + words.length * STEP + 300));
    } } });
}

test('speech preview: each caption word appears as it is spoken (at its word boundary), never before; none before the voice starts', async () => {
  const p = await H.open(browser, { query: 'speed=1&dev=1', initScript: fakeSpeech });
  const report = [];
  for (const id of ['002', '019', '131', 'F02']) {
    await p.evaluate(() => { window.__speech.bounds.length = 0; window.__speech.startedAt = null; window.__on = []; });
    await p.evaluate(() => { const t = document.querySelector('.narr__text'); window.__mo && window.__mo.disconnect();
      window.__mo = new MutationObserver(() => { t.querySelectorAll('.w').forEach((w, i) => { if (w.classList.contains('on') && window.__on[i] == null) window.__on[i] = performance.now(); }); });
      window.__mo.observe(t, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true }); });
    await p.evaluate(i => ICM.test.go(i), id);
    await p.waitForFunction(i => ICM.test.current() === i && ICM.clock.current && ICM.clock.current.mode === 'tts', id, { timeout: 5000 });
    await H.settle(p, 30000);
    const r = await p.evaluate(() => {
      const line = document.querySelector('.narr__text').textContent.trim();
      const toks = ICM.math.tokenize(line), spoken = toks.map(ICM.math.speakToken);
      const offs = []; let c = 0; for (const s of spoken) { offs.push(c); c += s.length + 1; }
      const b = window.__speech.bounds;
      return toks.map((tok, i) => { const hit = b.find(x => x.ci >= offs[i] && (i + 1 >= offs.length || x.ci < offs[i + 1])); return { tok, spokenAt: hit ? hit.t : null, shownAt: window.__on[i] }; })
        .concat([{ start: window.__speech.startedAt }]);
    });
    const start = r.pop().start;
    for (const w of r) {
      assert.ok(w.spokenAt != null && w.shownAt != null, id + ': ' + JSON.stringify(w));
      assert.ok(w.shownAt >= start, id + ': "' + w.tok + '" shown before the voice started');
      const lag = w.shownAt - w.spokenAt;
      assert.ok(lag >= -1, id + ': "' + w.tok + '" shown ' + (-lag).toFixed(0) + ' ms before it was spoken');
      assert.ok(lag <= 50, id + ': "' + w.tok + '" shown ' + lag.toFixed(0) + ' ms after it was spoken');
      report.push({ state: id, word: w.tok, lagMs: +lag.toFixed(1) });
    }
  }
  const lags = report.map(x => x.lagMs);
  fs.writeFileSync(path.join(SHOTS, 'speech-sync-report.json'), JSON.stringify({ engine: 'stand-in (start +450 ms, a boundary every 260 ms)', words: report.length, meanLagMs: +(lags.reduce((a, b) => a + b, 0) / lags.length).toFixed(1), maxLagMs: Math.max(...lags), rows: report }, null, 2));
  assert.deepEqual(p.errors, []);
});
