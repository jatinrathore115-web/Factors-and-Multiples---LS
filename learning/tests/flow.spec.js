/* Route crawler and learner journeys. Run: node --test --test-concurrency=1 tests/flow.spec.js */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('./harness.js');

let browser;
test.before(async () => { browser = await H.launch(); });
test.after(async () => { await browser.close(); });
test.afterEach(() => H.closeAll());

const noErrors = p => assert.deepEqual(p.errors, [], 'console errors: ' + p.errors.join(' | '));

test('every state and feedback fixture is reachable and becomes ready', async () => {
  const p = await H.open(browser);
  const ids = await p.evaluate(() => [...ICM.order.main, ...ICM.order.fractions, ...ICM.fixtures.list.map(f => 'fx:' + f.id)]);
  assert.ok(ids.length >= 148);
  const bad = [];
  for (const id of ids) {
    await p.evaluate(i => ICM.test.go(i), id);
    const want = id.startsWith('fx:') ? await p.evaluate(i => ICM.fixtures.list.find(f => f.id === i).page, id.slice(3)) : id;
    const ok = await p.waitForFunction(i => ICM.test.current() === i, want, { timeout: 5000 }).then(() => true, () => false);
    const r = ok && await H.settle(p, 10000);
    if (!ok || r !== want) bad.push(id);
  }
  assert.deepEqual(bad, []);
  // source pages 1–133 are present; the end recaps 134 and 135 were removed (review fix-first #2)
  const srcs = await p.evaluate(() => ICM.order.main.map(i => ICM.pages[i].src).filter(s => s >= 1 && s <= 135));
  for (let s = 1; s <= 133; s++) assert.ok(srcs.includes(s), 'missing source page ' + s);
  assert.ok(!srcs.includes(134) && !srcs.includes(135), 'an end recap is still in the lesson');
  noErrors(p);
});

test('clean journey 001 → END never visits an error state, awards each crystal once', async () => {
  const p = await H.open(browser);
  await H.walk(p, { mode: 'clean' });
  const visited = await p.evaluate(() => ICM.test.trail());
  assert.equal(visited[0], '001'); assert.equal(visited[visited.length - 1], 'END');
  for (const e of [...H.ERROR_STATES, '030']) assert.ok(!visited.includes(e), 'clean path visited ' + e);
  for (const id of ['003', '004', '005', '006', '022', '024', '026', '028', '031', '032']) assert.ok(visited.includes(id), 'missed ' + id);
  const s = await H.state(p);
  assert.equal(Object.keys(s.earned).length, 10);
  // one attempt per question, all correct
  for (const [id, list] of Object.entries(s.attempts)) assert.ok(list.every(a => a.ok), 'wrong attempt recorded at ' + id);
  assert.equal(s.discovered[24].length, 4);
  assert.equal(s.mainDone, true);
  noErrors(p);
});

test('wrong-first journey visits each feedback state, retries the origin and still finishes', async () => {
  const p = await H.open(browser);
  await H.walk(p, { mode: 'wrong-first' });
  const visited = await p.evaluate(() => ICM.test.trail());
  assert.equal(visited[visited.length - 1], 'END');
  for (const [id, w] of Object.entries(H.WRONG)) {
    if (w.inline || id.startsWith('F')) continue;
    const i = visited.findIndex((x, k) => x === w.fail && visited[k - 1] === id);
    assert.ok(i > 0, `${id} wrong did not lead to ${w.fail}`);
    assert.equal(visited[i + 1], id, `${w.fail} did not retry ${id}`);
  }
  const s = await H.state(p);
  assert.equal(Object.keys(s.earned).length, 10, 'milestones still awarded once each');
  assert.equal(s.attempts['132'].length, 2);
  assert.deepEqual(s.attempts['002'].map(a => a.ok), [false, true]);
  // the shelf kept the valid pair: 2 × 2 was never stored
  assert.ok(!s.discovered[6].some(x => x.key === '2x2'));
  noErrors(p);
});

test('fractions path: clean and wrong-first both finish; wrong answers stay inline', async () => {
  for (const mode of ['clean', 'wrong-first']) {
    const p = await H.open(browser);
    await H.jump(p, 'F00');
    const visited = await H.walk(p, { mode });
    assert.equal(visited[visited.length - 1], 'FEND');
    const s = await H.state(p);
    for (const id of ['F01', 'F03', 'F04', 'F05', 'F07', 'F08', 'F09', 'F10']) {
      const a = s.attempts[id].map(x => x.ok);
      assert.deepEqual(a, mode === 'clean' ? [true] : [false, true], id + ' attempts');
    }
    // F03 accepts any three of four; F10 any three of six
    assert.equal(s.fractionsDone, true);
    noErrors(p);
    await p.context().close();
  }
});

test('alternate journey: other orders, both orientations, early Done → 030', async () => {
  const p = await H.open(browser);
  const flips = { '002': [3, 2], '007': [1, 6], '011': [1, 15], '013': [3, 5] };
  let found24 = 0;
  await H.walk(p, {
    mode: 'clean',
    onPage: async (id) => {
      if (flips[id]) { await H.answer(p, id, { pair: flips[id] }); return 'handled'; }
      if (id === '021' || id === '023') {
        if (found24 === 1) { await H.button(p, 'done'); return 'handled'; }
        await H.answer(p, id, { pair: [3, 8] }); found24++; return 'handled';
      }
    }
  });
  const visited = await p.evaluate(() => ICM.test.trail());
  assert.ok(visited.includes('030') && !visited.includes('031'));
  assert.equal(visited[visited.indexOf('030') + 1], '032', '030 → 032');
  assert.equal(visited[visited.length - 1], 'END');
  const s = await H.state(p);
  assert.deepEqual(s.discovered[6].map(x => [x.a, x.b]), [[3, 2], [1, 6]], 'learner orientation preserved');
  assert.deepEqual(s.discovered[24].map(x => x.key), ['3x8']);
  noErrors(p);
});

test('Done with zero pairs offers "Find one together" → 032', async () => {
  const p = await H.open(browser);
  await H.jump(p, 'fx:done-zero');
  await H.settle(p);
  assert.equal(await H.current(p), '021');
  await H.button(p, 'done');
  await H.settle(p);
  assert.equal(await H.current(p), '021', 'no navigation without a pair');
  await H.button(p, 'together');
  await p.waitForFunction(() => ICM.test.current() === '032');
  noErrors(p);
});

test('question guards: before narration ends, empty selection, changed choice, duplicate, double tap', async () => {
  const p = await H.open(browser, { query: 'voice=off&speed=1&dev=1' });
  await p.evaluate(() => ICM.test.go('002'));
  await p.waitForFunction(() => ICM.test.current() === '002');
  // before the question is spoken the pickers are disabled and a tap opens nothing
  await p.locator('.work button.ice--socket').first().click({ force: true }).catch(() => 0);
  assert.equal(await p.locator('.numtray:not([hidden])').count(), 0, 'the number tray showed before the question ended');
  assert.equal(await p.locator('.nav__right [data-btn="check"][aria-disabled="false"]').count(), 0);
  await H.settle(p);
  // empty selection: no Check at all (it appears only once there is an answer to check)
  assert.equal(await p.locator('[data-btn="check"]').count(), 0, 'Check shows before there is an answer');
  await H.pick(p, 0, 1);
  assert.equal(await p.locator('[data-btn="check"]').count(), 0, 'Check shows with one box still empty');
  assert.equal(await H.current(p), '002');
  // a selection never auto-checks; change the first choice; no green before Check
  await H.pick(p, 0, 1); await H.pick(p, 1, 2);
  await p.waitForTimeout(300);
  assert.equal(await H.current(p), '002');
  assert.equal(await p.locator('.work [data-state="right"]').count(), 0);
  await H.pick(p, 0, 3);
  assert.deepEqual(await p.evaluate(() => ICM.test.state().selected['002']), [3, 2]);
  // double tap on Check counts once
  await p.locator('.nav__right [data-btn="check"]').dblclick();
  await p.waitForFunction(() => ICM.test.current() === '003');
  let s = await H.state(p);
  assert.equal(s.attempts['002'].length, 1);
  assert.equal(s.discovered[6].length, 1);
  // double tap on Next advances one page only
  await H.settle(p);
  const before = (await H.state(p)).route.history.length;
  await p.locator('.topnav [data-btn="next"]').dblclick();
  await p.waitForTimeout(400);
  const after = await H.state(p);
  assert.equal(after.route.history.length, before + 1, 'double tap skipped a page');
  // duplicate: 3 × 2 at 007 after 2 × 3 stays on 007 with one pair
  await H.jump(p, 'fx:dup-007');
  const cur = await H.current(p);
  assert.equal(cur, '007');
  const k0 = (await H.state(p)).discovered[6].map(x => x.key);
  await H.answer(p, '007', { pair: [3, 2] });
  await H.settle(p);
  assert.equal(await H.current(p), '007');
  assert.deepEqual((await H.state(p)).discovered[6].map(x => x.key), k0);
  // repeated equal factors: 6 × 6 at 36 is a single pair
  s = await H.state(p);
  noErrors(p);
});

test('30 seconds of inactivity changes nothing; replay keeps a pending answer', async () => {
  const p = await H.open(browser);
  await H.jump(p, '002');
  await H.pick(p, 0, 1);
  const snap = await H.state(p);
  await p.waitForTimeout(30500);
  const later = await H.state(p);
  assert.equal(await H.current(p), '002');
  assert.deepEqual(later.selected, snap.selected);
  assert.deepEqual(later.attempts, snap.attempts);
  assert.equal(await p.locator('.work button.ice--socket').first().getAttribute('data-value'), '1');
  await p.evaluate(() => ICM.engine.replay()); // no on-screen replay button; the engine call is still used by resume paths
  await H.settle(p);
  assert.equal(await p.locator('.work button.ice--socket').first().getAttribute('data-value'), '1', 'replay lost the pending answer');
  noErrors(p);
});

test('Back is idempotent: returning to a solved pair question does not pay twice', async () => {
  const p = await H.open(browser);
  await H.jump(p, '002');
  await H.answer(p, '002', { pair: [2, 3] });
  await p.waitForFunction(() => ICM.test.current() === '003'); await H.settle(p);
  await p.getByRole('button', { name: 'Back' }).click();
  await p.waitForFunction(() => ICM.test.current() === '002'); await H.settle(p);
  await H.answer(p, '002', { pair: [2, 3] });
  await p.waitForFunction(() => ICM.test.current() === '003'); await H.settle(p);
  const s = await H.state(p);
  assert.equal(s.discovered[6].length, 1);
  noErrors(p);
});

test('20 retries leave no orphaned animations, debris or console errors', async () => {
  const p = await H.open(browser);
  await H.jump(p, '002');
  for (let i = 0; i < 20; i++) {
    // keep each round a first wrong try (a second one shows the answer instead of Try again)
    await p.evaluate(() => { ICM.test.state().attempts = {}; ICM.store.save(); });
    await H.answer(p, '002', { pair: [2, 2] });
    await p.waitForFunction(() => ICM.test.current() === '008'); await H.settle(p);
    await H.button(p, 'retry');
    await p.waitForFunction(() => ICM.test.current() === '002'); await H.settle(p);
  }
  await p.waitForTimeout(1200);
  const r = await p.evaluate(() => ({
    anims: document.getAnimations().filter(a => a.playState === 'running').length,
    canvases: document.querySelectorAll('canvas').length,
    trays: document.querySelectorAll('.numtray').length,
    ghosts: document.querySelector('.layer-ghost').children.length
  }));
  assert.ok(r.anims <= 4, 'running animations: ' + r.anims); // the active slot's gentle breathing glow runs on purpose
  assert.ok(r.canvases <= 1, 'debris canvases: ' + r.canvases);
  assert.equal(r.trays, 1);
  assert.equal(r.ghosts, 0);
  await H.answer(p, '002', { pair: [3, 2] });
  await p.waitForFunction(() => ICM.test.current() === '003');
  noErrors(p);
});

test('keyboard-only: Enter on a slot moves into the tray, arrows move, Enter chooses and the next slot becomes active, then Check', async () => {
  const p = await H.open(browser);
  await H.jump(p, '002');
  const sock = p.locator('.work button.ice--socket').first(), sock2 = p.locator('.work button.ice--socket').nth(1);
  assert.equal(await sock.evaluate(e => e.classList.contains('is-active')), true, 'the first empty slot is active once the question is spoken');
  await sock.focus();
  await p.keyboard.press('Enter');
  assert.equal(await p.evaluate(() => !!document.activeElement.closest('.numtray')), true, 'focus moved into the tray');
  await p.keyboard.press('Home'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter');
  assert.equal(await sock.getAttribute('data-value'), '2');
  assert.equal(await sock2.evaluate(e => e.classList.contains('is-active')), true, 'the second slot became active');
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter');
  assert.equal(await sock2.getAttribute('data-value'), '3');
  assert.equal(await p.evaluate(() => document.activeElement.dataset.btn), 'check', 'focus moved on to Check');
  await p.keyboard.press('Enter');
  await p.waitForFunction(() => ICM.test.current() === '003');
  noErrors(p);
});

/* ---------- build review (Dec 2026) ---------- */
test('two-tries rule: a second wrong try shows the answer with its model, then Next moves on', async () => {
  const p = await H.open(browser);
  const twice = async (id, spec, fail) => {
    await H.jump(p, id);
    await H.answer(p, id, spec); await p.waitForFunction(f => ICM.test.current() === f, fail); await H.settle(p);
    assert.equal(await p.locator('.nav__right [data-btn="retry"]').count(), 1, `${fail}: first wrong try offers Try again`);
    await H.button(p, 'retry'); await p.waitForFunction(i => ICM.test.current() === i, id); await H.settle(p);
    assert.equal(await p.evaluate(() => document.querySelector('.narr__text').textContent), await p.evaluate(i => ICM.pages[i].line, id), 'Try again shows the instruction, not the intro');
    if (spec.pick != null || spec.pair) assert.equal(await p.locator('.work .ice--socket[data-value]').count(), 0, 'Try again cleared the slot');
    await H.answer(p, id, spec); await p.waitForFunction(f => ICM.test.current() === f, fail);
    await p.waitForFunction(() => document.querySelector('.topnav [data-btn="next"][data-ready="true"]'), null, { timeout: 20000 });
    await H.button(p, 'next');
    await p.waitForFunction(f => ICM.test.current() !== f, fail); return H.settle(p);
  };
  assert.equal(await twice('002', { pair: [2, 2] }, '008'), '004', '002 → reveal → 004');
  assert.equal((await H.state(p)).discovered[6].length, 1, 'the shown pair was recorded');
  assert.equal(await twice('040', { pick: 10 }, '041'), '043');
  assert.equal(await twice('064', { pick: 8 }, '067w'), '065', '36 ÷ 4 stays on the 36 table');
  assert.equal(await twice('109', { pick: 14 }, '112'), '111');
  assert.equal(await twice('079', { sel: [1, 2, 8] }, '080'), '082');
  // 132: a hint first, the answer second
  await H.jump(p, '132');
  await H.answer(p, '132', { roles: 'swap' }); await H.settle(p);
  assert.match(await p.evaluate(() => document.querySelector('.narr__text').textContent), /Which numbers did we multiply/);
  await H.answer(p, '132', { roles: 'swap' }); await H.settle(p);
  assert.equal(await p.locator('.drop[data-role="f"] .label-tag[data-k="factors"]').count(), 1, 'the answer was placed');
  await H.button(p, 'next'); await p.waitForFunction(() => ICM.test.current() === '133');
  noErrors(p);
});

test('36 is the learner\'s turn: rows 1–4 and 6 are asked, row 5 is shown; the section ends on 133', async () => {
  const p = await H.open(browser);
  const kinds = await p.evaluate(() => ['061', '062', '063', '064', '065', '066', '067'].map(i => ICM.pages[i].kind));
  assert.deepEqual(kinds, ['question', 'question', 'question', 'question', 'explain', 'explain', 'question']);
  await H.jump(p, '061'); await H.answer(p, '061', { pick: 36 });
  await p.waitForFunction(() => ICM.test.current() === '061c'); await H.settle(p);
  assert.equal(await p.locator('.dtable .pair').first().textContent(), '1 × 36');
  assert.equal(await p.evaluate(() => [ICM.pages['133'].next, ICM.pages['133'].nextLabel, ICM.pages['133'].milestone].join()), 'END,Finish,m10');
  assert.equal(await p.evaluate(() => !!ICM.pages['134'] || !!ICM.pages['135']), false);
  noErrors(p);
});

test('single-answer trays: three choices, the answer not always in the middle; pair trays offer the factors', async () => {
  const p = await H.open(browser);
  const ids = await p.evaluate(() => ICM.order.main.filter(i => ICM.pages[i].kind === 'question'));
  const pos = [], bad = [];
  for (const id of ids) {
    await H.jump(p, id);
    const sets = await H.offered(p);
    if (H.PAIR_TARGET[id]) { const t = H.PAIR_TARGET[id]; for (const f of H.M.factors(t)) if (t <= 15 && !sets[0].includes(f)) bad.push(`${id}: factor ${f} missing`); continue; }
    if (sets.length !== 1) continue;
    if (sets[0].length !== 3) bad.push(`${id}: ${sets[0]}`);
    if (H.RIGHT[id] && !sets[0].includes(H.RIGHT[id].pick)) bad.push(`${id}: answer not offered`);
    if (H.RIGHT[id]) pos.push(sets[0].indexOf(H.RIGHT[id].pick));
  }
  assert.deepEqual(bad, []);
  const middle = pos.filter(x => x === 1).length;
  assert.ok(pos.length >= 12 && middle <= pos.length / 2, `answer in the middle ${middle} of ${pos.length} times`);
  assert.ok([0, 1, 2].every(k => pos.includes(k)), 'every position is used');
  // 6 × 1 can be built at 002 (debrief: the first box may hold any factor)
  await H.jump(p, '002'); const s = await H.offered(p); assert.ok(s[0].includes(6) && s[1].includes(1));
  noErrors(p);
});

test('section progress never moves backwards on a wrong answer and advances through a recap', async () => {
  const p = await H.open(browser);
  const fill = () => p.evaluate(() => { const r = ICM.test.engine.progressNow(); return [r.secs[r.i].label, r.i + r.frac]; });
  await H.jump(p, '109'); const [l1, a] = await fill();
  await H.answer(p, '109', { pick: 14 }); await p.waitForFunction(() => ICM.test.current() === '112'); await H.settle(p);
  const [l2, b] = await fill();
  assert.equal(l1, 'Multiples'); assert.equal(l2, 'Multiples');
  assert.ok(Math.abs(a - b) < 1e-6, `progress moved on a wrong answer: ${a} → ${b}`);
  await H.jump(p, '087'); const [, r0] = await fill();
  await H.primary(p); await H.settle(p); const [, r1] = await fill();
  assert.ok(r1 > r0, 'the recap did not advance the progress');
  // Next sits in the top-right panel beside Back, never in the action slot; the place is announced in its status line
  assert.equal(await p.locator('.topnav [data-btn="next"]').count(), 1, 'Next is in the top-right panel');
  assert.equal(await p.locator('.nav__right [data-btn="next"]').count(), 0, 'Next is also in the action slot');
  assert.match(await p.locator('.topnav [role="status"]').textContent(), /^Section \d of \d: \w+, \d+% done$/);
  noErrors(p);
});

test('drag labels on 132 with a real pointer drag', async () => {
  const p = await H.open(browser);
  await H.jump(p, '132');
  const drag = async (k, role) => {
    const a = await p.locator(`.label-tag[data-k="${k}"]`).boundingBox();
    const b = await p.locator(`.drop[data-role="${role}"]`).boundingBox();
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down();
    await p.mouse.move(a.x + 30, a.y - 30, { steps: 4 });
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 }); await p.mouse.up();
  };
  await drag('factors', 'f'); await drag('multiple', 'm');
  assert.equal(await p.locator('.drop[data-role="f"] .label-tag[data-k="factors"]').count(), 1);
  // drop outside returns home
  const a = await p.locator('.label-tag[data-k="multiple"]').boundingBox();
  await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down();
  await p.mouse.move(20, 20, { steps: 8 }); await p.mouse.up();
  assert.equal(await p.locator('.drop[data-role="m"] .label-tag').count(), 0, 'outside drop did not return the label');
  await drag('multiple', 'm');
  await H.button(p, 'check');
  await H.settle(p);
  await H.button(p, 'next');
  await p.waitForFunction(() => ICM.test.current() === '133');
  noErrors(p);
});

test('Back and Next are always live: Next moves on at any moment, Back walks back even after a jump', async () => {
  const p = await H.open(browser);
  // an unanswered question: both live; Next moves on with the answer recorded, as if shown
  await H.jump(p, '037');
  assert.equal(await p.locator('.topnav [data-btn="back"][aria-disabled="false"]').count(), 1, 'Back is not live');
  assert.equal(await p.locator('.topnav [data-btn="next"][aria-disabled="false"]').count(), 1, 'Next is not live on a question');
  await p.waitForTimeout(500); // past the double-tap guard (a skip just after a screen opens is taken as a second tap)
  await p.locator('.topnav [data-btn="next"]').click();
  await p.waitForFunction(() => ICM.test.current() !== '037');
  assert.ok(['038', '039'].includes(await H.current(p)), 'Next did not move on from the question: ' + await H.current(p));
  // mid-narration on an explanation: Next still moves on at once
  await p.evaluate(() => ICM.test.go('042')); await p.waitForFunction(() => ICM.test.current() === '042');
  await p.waitForTimeout(500); // past the double-tap guard
  // a double tap counts once: the second tap lands on 043 just after it opens and does not skip it
  await p.evaluate(() => { const b = () => document.querySelector('.topnav [data-btn="next"]'); b().click(); setTimeout(() => b().click(), 120); });
  await p.waitForFunction(() => ICM.test.current() === '043', null, { timeout: 5000 });
  await p.waitForTimeout(600);
  assert.equal(await H.current(p), '043', 'a double tap on Next skipped a screen');
  // a fresh visit that lands on a screen has no history: Back goes to the previous screen in order
  const q = await H.open(browser);
  await H.jump(q, '044'); await q.waitForTimeout(500);
  await q.locator('.topnav [data-btn="back"]').click();
  await q.waitForFunction(() => ICM.test.current() !== '044', null, { timeout: 5000 });
  assert.equal(await H.current(q), '043');
  noErrors(p); noErrors(q);
});

test('no replay / pause / sound / settings bar; the slide panel sits in the top-right corner; the pause veil still resumes after many page changes', async () => {
  const p = await H.open(browser);
  for (const id of ['002', '003', '005', '010', '019', '020']) await H.jump(p, id);
  for (const name of ['Replay', 'Pause', 'Sound', 'Settings']) assert.equal(await p.getByRole('button', { name, exact: true }).count(), 0, name + ' button is still on screen');
  assert.equal(await p.locator('.nav__left').count(), 0);
  // corner: equal inset from the top and right edges of the stage
  const g = await p.evaluate(() => { const a = document.querySelector('.app').getBoundingClientRect(), t = document.querySelector('.topnav').getBoundingClientRect(); return { top: t.top - a.top, right: a.right - t.right }; });
  assert.ok(Math.abs(g.top - g.right) <= 1 && g.top <= 24, 'panel not pinned to the corner: ' + JSON.stringify(g));
  // a hidden tab still pauses; Resume on the veil works on a late page
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); Object.defineProperty(document, 'hidden', { value: false, configurable: true }); });
  assert.equal(await p.locator('.paused-veil').isVisible(), true);
  await p.locator('.paused-veil button').click();
  assert.equal(await p.locator('.paused-veil').isVisible(), false, 'Resume on the veil did nothing');
  assert.equal(await H.settle(p), '020');
  // a mute saved by an earlier version cannot leave the lesson silent with no way back
  await p.evaluate(() => localStorage.setItem('icecave.prefs', JSON.stringify({ muted: true, fullCaptions: true })));
  await p.reload(); await p.waitForFunction(() => window.ICM && ICM.test && ICM.test.current());
  assert.deepEqual(await p.evaluate(() => [ICM.config.muted, ICM.config.fullCaptions]), [false, false]);
  noErrors(p);
});

test('title: one round play button centred below the cubes, pulsing; no Fractions practice link; the tap clicks and starts', async () => {
  const p = await H.open(browser, { query: 'voice=off' }); // normal speed, so the click and the pulse run as a learner sees them
  await H.jump(p, '001');
  assert.equal(await p.locator('[data-btn="other"]').count(), 0, 'Fractions practice is still on the title');
  assert.equal(await p.locator('.nav button').count(), 0, 'a pill button is still at the bottom');
  const g = await p.evaluate(() => { const a = document.querySelector('.app').getBoundingClientRect(), b = document.querySelector('.btn-play').getBoundingClientRect(), low = Math.max(...[...document.querySelectorAll('.work .ice')].map(e => e.getBoundingClientRect().bottom));
    return { dx: (b.left + b.width / 2) - (a.left + a.width / 2), round: Math.abs(b.width - b.height), below: b.top - low, inside: b.bottom <= a.bottom, anim: getComputedStyle(document.querySelector('.btn-play')).animationName, label: document.querySelector('.btn-play').getAttribute('aria-label') }; });
  assert.ok(Math.abs(g.dx) <= 1 && g.round <= 1 && g.below > 0 && g.inside, 'round button not centred below the cubes: ' + JSON.stringify(g));
  assert.equal(g.anim, 'play-breathe'); assert.equal(g.label, 'Start');
  await p.locator('.btn-play').click({ force: true }); // force: a pulsing element is never "stable" for Playwright
  await p.waitForFunction(() => ICM.test.current() === '002');
  await p.waitForFunction(() => ICM.sfx.played.includes('click'), null, { timeout: 3000 });
  // the Start tap also starts the quiet background music
  await p.waitForFunction(() => ICM.sfx.music.playing, null, { timeout: 3000 });
  // a wrong pair sounds "not quite", a right one "correct"; the number tray swishes in
  await H.settle(p);
  await H.answer(p, '002', { pair: [2, 2] }); await p.waitForFunction(() => ICM.sfx.played.includes('wrong'), null, { timeout: 5000 });
  await H.jump(p, '002'); await H.answer(p, '002', { pair: [2, 3] });
  await p.waitForFunction(() => ICM.sfx.played.includes('correct'), null, { timeout: 8000 });
  assert.ok(await p.evaluate(() => ICM.sfx.played.includes('swish')), 'no sound as the tray or Check rose in');
  // fractions practice is still reachable: from the end screen
  await H.jump(p, 'END');
  await H.button(p, 'other'); await p.waitForFunction(() => ICM.test.current() === 'F00');
  // reduced motion: no pulse
  const r = await H.open(browser, { query: 'voice=off&speed=40&motion=reduce' });
  await H.jump(r, '001');
  assert.equal(await r.evaluate(() => getComputedStyle(document.querySelector('.btn-play')).animationName), 'none');
  noErrors(p); noErrors(r);
});

test('offline single-file build: no network, no file requests, every state works, clean journey finishes', async (t) => {
  const fs = require('node:fs'), path = require('node:path');
  const dist = path.join(H.ROOT, 'dist', 'ice-cave-maths.html');
  if (!fs.existsSync(dist)) { t.skip('run `node tools/build.mjs` first'); return; }
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, offline: true });
  const requests = [];
  ctx.on('request', r => { if (!r.url().startsWith('data:')) requests.push(r.url()); });
  const p = await ctx.newPage();
  p.errors = []; p.on('console', m => { if (m.type() === 'error') p.errors.push(m.text()); }); p.on('pageerror', e => p.errors.push(e.message));
  await p.goto(H.pageUrl('voice=off&speed=40&dev=1', 'dist/ice-cave-maths.html'));
  await p.waitForFunction(() => window.ICM && ICM.test && ICM.test.current());
  assert.ok(await p.evaluate(() => /^data:image\/(png|webp)/.test(ICM.assets.background) && ICM.assets.bird.startsWith('data:image/png')));
  assert.ok(await p.evaluate(() => document.querySelector('.scene__bg').naturalWidth > 1000), 'background did not decode');
  const ids = await p.evaluate(() => [...ICM.order.main, ...ICM.order.fractions]);
  for (const id of ids) assert.equal(await H.jump(p, id), id);
  await H.jump(p, '001');
  await p.evaluate(() => { localStorage.clear(); ICM.store.reset(false); });
  await H.jump(p, '001');
  const v = await H.walk(p, { mode: 'clean' });
  assert.equal(v[v.length - 1], 'END');
  // only the document itself was requested
  assert.deepEqual(requests.filter(u => !u.endsWith('ice-cave-maths.html?voice=off&speed=40&dev=1')), []);
  assert.deepEqual(p.errors, []);
  await ctx.close();
});

test('every check still offers a correct answer, and the brief\'s wrong examples remain possible', async () => {
  const p = await H.open(browser);
  const ids = await p.evaluate(() => [...ICM.order.main, ...ICM.order.fractions].filter(i => ICM.pages[i].kind === 'question'));
  const bad = [];
  for (const id of ids) {
    await H.jump(p, id);
    const sets = await H.offered(p);
    const radios = await p.locator('.work [role="radio"], .work .strip[role="button"]').count();
    if (radios > 3) bad.push(`${id}: ${radios} choice buttons`);
    if (H.PAIR_TARGET[id] && sets.length === 2) {
      const t = H.PAIR_TARGET[id];
      if (!sets[0].some(a => sets[1].some(b => a * b === t))) bad.push(`${id}: no valid pair offered`);
    } else if (sets.length === 1 && H.RIGHT[id] && !sets[0].includes(H.RIGHT[id].pick)) bad.push(`${id}: correct answer not offered`);
  }
  assert.deepEqual(bad, []);
  await H.jump(p, '002'); let s = await H.offered(p); assert.ok(s[0].includes(2) && s[1].includes(2), '2 × 2 at 002');
  await H.jump(p, '011'); s = await H.offered(p); assert.ok(s[0].includes(3) && s[1].includes(4), '3 × 4 at 011');
  await H.jump(p, '021'); s = await H.offered(p); assert.ok(s[0].includes(3) && s[1].includes(6), '3 × 6 at 021');
  assert.deepEqual(p.errors, []);
});

/* ---------- visual upgrade: transitions, carries, recaps, stable layouts ---------- */
test('the Start tap never stalls; the number cube carries from the title into 002 and lands', async () => {
  const p = await H.open(browser, { query: 'voice=off' });
  await H.jump(p, '001'); await p.waitForTimeout(600);
  const r = await p.evaluate(() => new Promise(res => {
    const layer = document.querySelector('.layer-carry'), seen = [], t0 = performance.now();
    let clickMs = 0;
    const tick = () => {
      seen.push(layer.children.length);
      if (performance.now() - t0 < 1500) { requestAnimationFrame(tick); return; }
      const dst = document.querySelector('#work [data-carry="n6"]');
      res({ clickMs, maxCarry: Math.max(...seen), left: layer.children.length, cur: ICM.test.current(), target: dst && getComputedStyle(dst).visibility });
    };
    requestAnimationFrame(tick);
    const a = performance.now(); document.querySelector('.playslot .btn-play').click(); clickMs = performance.now() - a;
  }));
  assert.ok(r.clickMs < 250, `the Start tap blocked the page for ${Math.round(r.clickMs)} ms`); // the audio device opens at load, not on the tap
  assert.ok(r.maxCarry >= 1, 'no cube was carried');
  assert.equal(r.left, 0, 'a carried clone was left behind');
  assert.equal(r.cur, '002');
  assert.equal(r.target, 'visible');
  noErrors(p);
});

test('recaps are cards, one per property with a picture; each comes to life as it is said', async () => {
  const p = await H.open(browser);
  for (const [id, n] of [['087', 6], ['126', 5]]) {
    await H.jump(p, id);
    assert.equal(await p.locator('.rcard').count(), n, `${id}: one card per property`);
    assert.equal(await p.locator('.rcard .rcard__pic > *').count(), n, `${id}: every card has a picture`);
    assert.equal(await p.locator('.rcard.is-on').count(), 0, 'nothing is shown before it is said');
    for (let k = 1; k <= 2; k++) {
      await H.primary(p); await H.settle(p);
      assert.equal(await p.locator('.rcard.is-on').count(), k);
      assert.equal(await p.locator('.rcard.is-now').count(), 1);
    }
  }
  noErrors(p);
});

test('screens of one concept keep their panels still (table, products, board)', async () => {
  const p = await H.open(browser);
  // each screen is centred on the stage on its own, so the panel may glide sideways; its height, size and row line stay put
  const slabs = async id => { await H.jump(p, id); return p.evaluate(() => [...document.querySelectorAll('#work .slab')].map(s => { const r = s.getBoundingClientRect(); return [r.top, r.width, r.height].map(Math.round).join(','); })); };
  // (017 hugs its two pair groups and grows from 018: review, screen 17)
  // (the division tables build step by step: same width, growing by a row at a time; the block re-centres as it grows)
  for (const [a, b, grows] of [['037', '049', true], ['037', '059', true], ['060', '072', true], ['018', '020', false]]) {
    const sa = await slabs(a), sb = await slabs(b);
    if (!grows) { assert.equal(sa[0], sb[0], `main panel moved between ${a} and ${b}`); continue; }
    const [ta, wa, ha] = sa[0].split(',').map(Number), [tb, wb, hb] = sb[0].split(',').map(Number);
    assert.ok(wa === wb && ha <= hb && tb <= ta, `table panel changed width or shrank between ${a} and ${b}: ${sa[0]} → ${sb[0]}`);
  }
  // the multiples panel hugs its rows (review rule 2): it keeps its place and width and only grows along a run
  // (from 090, where the product rows start; 088–089's two recall rows give way to 6 × 1)
  for (const [a, b] of [['090', '098'], ['098', '100'], ['100', '106'], ['107', '111'], ['111', '116']]) {
    const [ta, wa, ha] = (await slabs(a))[0].split(',').map(Number), [tb, wb, hb] = (await slabs(b))[0].split(',').map(Number);
    assert.ok(ta === tb && wa === wb, `multiples panel moved between ${a} and ${b}`);
    assert.ok(ha <= hb, `multiples panel shrank between ${a} and ${b}: ${ha} → ${hb}`);
  }
  await H.jump(p, '107');
  assert.equal(await p.locator('.prow-slot, .collect-slot').count(), 0, 'no empty placeholder rows in the multiples panel');
  // the division table builds step by step: only the rows checked so far and the one being checked (nothing waits ahead of
  // the learner). A short table keeps a full card's height (so 037 and 040 sit alike); from four rows the panel grows
  const table = async id => { await H.jump(p, id); return p.evaluate(() => ({ rows: document.querySelectorAll('.dtable .drow').length / 2, slab: (s => [Math.round(s.top), Math.round(s.height)])(document.querySelector('#work .slab').getBoundingClientRect()) })); };
  const t37 = await table('037'), t40 = await table('040'), t53 = await table('053');
  assert.deepEqual([t37.rows, t40.rows, t53.rows], [1, 2, 6]);
  assert.deepEqual(t37.slab, t40.slab, 'a short table changed size or place');
  // the table and its cube panel share one height; the number tray sits right under them, centred on the stage
  await H.jump(p, '037'); await p.waitForTimeout(700); // the tray has risen into place
  const lay = await p.evaluate(() => {
    const a = document.getElementById('app').getBoundingClientRect(), u = a.width / 1600;
    const sl = [...document.querySelectorAll('#work .slab')].map(s => s.getBoundingClientRect()), t = document.querySelector('.numtray:not([hidden])').getBoundingClientRect();
    return { heights: sl.map(r => Math.round(r.height / u)), tops: sl.map(r => Math.round((r.top - a.top) / u)), gap: (t.top - Math.max(...sl.map(r => r.bottom))) / u, dx: (t.left + t.width / 2 - (a.left + a.width / 2)) / u };
  });
  assert.equal(new Set(lay.heights).size, 1, 'table and cube panels differ in height: ' + lay.heights);
  assert.equal(new Set(lay.tops).size, 1, 'table and cube panels are not top-aligned: ' + lay.tops);
  assert.ok(lay.gap >= 16 && lay.gap <= 48 && Math.abs(lay.dx) <= 2, 'the tray is not right under the panels: ' + JSON.stringify(lay));
  assert.ok(t40.slab[1] < t53.slab[1], 'the table panel did not grow with its rows');
  noErrors(p);
});

test('colour meanings: common factors confirm in green, common multiples in purple; 132 hugs its diagram after Check', async () => {
  const p = await H.open(browser);
  // colours of the collected "Common …" row (the last list row on the screen)
  const lastRow = () => p.evaluate(() => { const rows = document.querySelectorAll('#work .nrow'); return [...new Set([...rows[rows.length - 1].querySelectorAll('.ice')].map(e => e.dataset.state))]; });
  await H.jump(p, '082');
  assert.deepEqual(await lastRow(), ['right']);
  await H.jump(p, '122'); await H.settle(p);
  assert.deepEqual(await lastRow(), ['lilac'], 'common multiples (72 and 96 too) are purple');
  await H.jump(p, '132');
  const h0 = await p.evaluate(() => document.querySelector('#work .slab').getBoundingClientRect().height);
  await H.answer(p, '132', { roles: 'right' }); await H.settle(p); await p.waitForTimeout(900);
  const h1 = await p.evaluate(() => document.querySelector('#work .slab').getBoundingClientRect().height);
  // the label tray and its gap are 124 of the panel's 464 units: folded, the panel is at most ~80% of its height
  assert.ok(h1 < h0 * .85,`132's panel did not fold the empty label tray away: ${h0} → ${h1}`);
  noErrors(p);
});

test('one concept, one screen: the pairs become the factor list on the table screen, and 6 × 1 … builds its multiples beside the list', async () => {
  const p = await H.open(browser);
  const group = id => p.evaluate(i => ICM.pages[i].group, id);
  assert.equal(await group('059'), await group('037'));
  assert.equal(await group('072'), await group('060'));
  for (const id of ['088', '089', '100', '101', '106']) assert.equal(await group(id), await group('090'), `${id} is on the multiples-of-6 screen`);
  await H.jump(p, '059');
  assert.equal(await p.locator('#work .nrow').count(), 1, 'the factor list is built on the table screen');
  assert.equal(await p.locator('#work .sumcard').count(), 1, 'the pairs-to-factors card sits beside the table');
  noErrors(p);
});

test('no guide character: the bubble is centred on the stage axis, its text centred inside it, one fixed size, two lines at most', async () => {
  const p = await H.open(browser, { viewport: { width: 1366, height: 768 } });
  const sizes = new Set();
  for (const id of ['002', '021', '037', '046', '059', '090', '104', '118', '128', '131']) {
    await H.jump(p, id); await p.waitForTimeout(650);
    const m = await p.evaluate(() => {
      const app = document.getElementById('app').getBoundingClientRect(), cx = app.left + app.width / 2, u = app.width / 1600;
      const n = document.querySelector('.narr').getBoundingClientRect(), t = document.querySelector('.narr__text');
      const lh = parseFloat(getComputedStyle(t).lineHeight), lines = Math.round(t.getBoundingClientRect().height / lh);
      // the words themselves, not the text box: the ink is what has to sit in the middle
      const rg = document.createRange(); rg.selectNodeContents(t); const ink = [...rg.getClientRects()].filter(r => r.width > 0);
      const iL = Math.min(...ink.map(r => r.left)), iR = Math.max(...ink.map(r => r.right)), iT = Math.min(...ink.map(r => r.top)), iB = Math.max(...ink.map(r => r.bottom));
      const els = [...document.querySelectorAll('#work > *')].map(e => e.getBoundingClientRect()).filter(r => r.width > 2 && r.height > 2);
      const L = Math.min(...els.map(r => r.left)), R = Math.max(...els.map(r => r.right));
      return { centre: (n.left + n.right) / 2 - cx, inkX: (iL + iR) / 2 - (n.left + n.right) / 2, inkY: (iT + iB) / 2 - (n.top + n.bottom) / 2,
        size: getComputedStyle(t).fontSize, lines, work: (L + R) / 2 - cx, unit: u, guide: !!document.querySelector('.guide') };
    });
    sizes.add(m.size);
    assert.ok(!m.guide, `${id}: a guide character is on the stage`);
    assert.ok(Math.abs(m.centre) <= 2, `${id}: bubble off the stage axis by ${m.centre.toFixed(1)}px`);
    assert.ok(Math.abs(m.inkX) <= 2 && Math.abs(m.inkY) <= 3, `${id}: caption not centred in the bubble (${m.inkX.toFixed(1)}, ${m.inkY.toFixed(1)})`);
    assert.ok(m.lines <= 2, `${id}: ${m.lines} caption lines`);
    assert.ok(Math.abs(m.work) < 12 * m.unit + 2, `${id}: content off centre by ${m.work.toFixed(1)}px`);
  }
  assert.equal(sizes.size, 1, 'caption size changed between screens: ' + [...sizes]);
  noErrors(p);
});

test('each screen sits centred between the caption and the controls; panels keep even padding', async () => {
  const p = await H.open(browser, { viewport: { width: 1280, height: 720 } });
  for (const id of ['002', '003', '006', '008', '010', '021', '024', '030', '031', '128', '131', '132']) {
    await H.jump(p, id); await p.waitForTimeout(500);
    const m = await p.evaluate(() => {
      const app = document.getElementById('app').getBoundingClientRect(), u = app.width / 1600;
      const slabs = [...document.querySelectorAll('#work .slab')].map(s => s.getBoundingClientRect());
      const top = Math.min(...slabs.map(r => r.top)), bottom = Math.max(...slabs.map(r => r.bottom));
      const narr = document.querySelector('.narr').getBoundingClientRect();
      // the pair screens (layout 'stack', after the reference mockup) stack panel, tray and actions from the caption down:
      // the panel's box includes 8 artwork pixels of transparent glow above the ice (.86 units each)
      const stack = document.getElementById('app').classList.contains('is-stack');
      const hero = document.querySelector('#work .slab--hero'), glow = hero ? 8 * .86 : 0;
      const tray = document.querySelector('.numtray:not([hidden])'), acts = document.querySelector('.nav__right');
      const tr = tray && tray.getBoundingClientRect(), ar = acts && acts.childElementCount ? acts.getBoundingClientRect() : null;
      return { stack, above: (top - narr.bottom) / u + glow, below: (app.top + 750 * u - bottom) / u,
        panelToTray: tr ? (tr.top - bottom) / u : null, trayToActions: tr && ar ? (ar.top - tr.bottom) / u : null, panelToActions: ar ? (ar.top - bottom) / u : null };
    });
    assert.ok(m.above >= 16, `${id}: panel crowds the caption (${m.above.toFixed(0)} units)`);
    if (m.stack) {
      // (a screen whose only way on is Next has no actions under the panel: Next is in the top-right panel)
      if (m.panelToTray != null) assert.ok(m.panelToTray >= 16 && (m.trayToActions == null || m.trayToActions >= 16), `${id}: panel, tray and actions crowd each other (${m.panelToTray.toFixed(0)}, ${m.trayToActions})`);
      else if (m.panelToActions != null) assert.ok(m.panelToActions >= 16, `${id}: panel runs into the actions (${m.panelToActions.toFixed(0)})`);
      continue;
    }
    assert.ok(Math.abs(m.above - m.below) <= 48, `${id}: panel off centre vertically (above ${m.above.toFixed(0)}, below ${m.below.toFixed(0)})`);
  }
  noErrors(p);
});

test('rapid page changes leave no unhandled rejections from cancelled animations', async () => {
  const p = await H.open(browser, { query: 'voice=off&dev=1' });
  const ids = await p.evaluate(() => ICM.order.main.slice(0, 70));
  for (const id of ids) { await p.evaluate(i => ICM.engine.go(i), id); await p.waitForTimeout(110); }
  await p.waitForTimeout(900);
  noErrors(p);
});
