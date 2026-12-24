/* Ice Cave Maths • lists of factors / multiples, pairs board (017–020), common-value selection, recaps. */
(function (ICM) {
  'use strict';
  const V = ICM.v;
  const { h, place, centreAt, slab, numRow, local, svgLayer, svgPath, bracketPath, chip } = V;
  const M = ICM.math, store = ICM.store, motion = ICM.motion, fx = ICM.fx;

  /* ---------- rows ---------- */
  function rowsBlock(ctx, rows, o) {
    o = o || {};
    // compact stage (phone landscape): tap rows put their label above the cubes so every cube keeps a 46 px target
    const stack = !!o.stackCompact && ICM.v.compact();
    const top = o.top != null ? o.top : 24, gap = stack ? Math.max(o.gap || 104, 172) : (o.gap || 104);
    if (o.slab !== false) slab(ctx.root, -6, top - 18, 1202, rows.length * gap + 14);
    return rows.map((r, i) => {
      const nr = numRow({ head: r.head, values: r.values, ellipsis: r.ellipsis, count: r.count, tap: o.tap, headText: r.head, state: r.state, size: r.size || (r.values.length <= 9 && rows.length <= 3 ? 'sm' : 'xs') });
      if (stack) nr.el.classList.add('nrow--stack');
      place(nr.el, 0, top + i * gap, 1186);
      ctx.root.append(nr.el);
      nr.values = r.values; nr.def = r;
      return nr;
    });
  }
  const cubeOf = (row, v) => row.cubes[row.values.indexOf(v)];
  const tapOf = (row, v) => { const c = cubeOf(row, v); return c ? c.parentElement : null; };

  /** draw connectors between matching values of two rows */
  function connect(ctx, a, b, values, o) {
    o = o || {};
    const svg = ctx.data.svg || (ctx.data.svg = svgLayer(ctx.root, 2));
    const paths = [];
    values.forEach((val, i) => {
      const ca = cubeOf(a, val), cb = cubeOf(b, val); if (!ca || !cb) return;
      const p = local(ca), q = local(cb);
      const path = svgPath(svg, `M${p.cx} ${p.y + p.h + 4} C${p.cx} ${p.y + p.h + 22}, ${q.cx} ${q.y - 22}, ${q.cx} ${q.y - 4}`, o.color || '#56E6A4', 4);
      paths.push(path);
      fx.draw(path, { duration: 360, delay: (o.stagger || 160) * i });
    });
    return paths;
  }

  /* ---------- explanation page with rows ---------- */
  function listsPage(o) {
    return {
      id: o.id, src: o.src, kind: o.kind || 'explain', view: 'lists', group: o.group, concept: o.concept, path: 'main', line: o.line, milestone: o.milestone,
      build(ctx) {
        const rows = typeof o.rows === 'function' ? o.rows(ctx) : o.rows;
        ctx.data.rows = rowsBlock(ctx, rows, o.layout);
        if (o.extraBuild) o.extraBuild(ctx);
      },
      cues: o.cues, next: o.next
    };
  }

  /* ---------- pairs board 017–020 ---------- */
  function boardPage(o) {
    // phase: 'look' | 'collect' | 'named' | 'pairs'
    const cols = [{ t: 6, x: 300 }, { t: 15, x: 890 }];
    return {
      id: o.id, src: o.src, kind: 'explain', view: 'board', group: o.group, concept: o.concept, path: 'main', line: o.line, milestone: o.milestone,
      build(ctx) {
        slab(ctx.root, 20, 0, 1150, 380);
        ctx.data.cols = cols.map(c => {
          const pairs = M.pairs(c.t);
          const headTxt = o.phase === 'pairs' ? `Factor pairs of ${c.t}` : String(c.t);
          const head = h('div', { class: 'note', text: headTxt, style: 'font-size:calc(var(--u)*34)' }); centreAt(head, c.x, 16, 520);
          const chips = pairs.map(([a, b]) => {
            const el = chip('', { label: `${a} times ${b}`, state: 'right' });
            el.innerHTML = `<span class="opn" data-v="${a}">${a}</span><span aria-hidden="true">×</span><span class="opn" data-v="${b}">${b}</span>`;
            return el;
          });
          const chipRow = h('div', { class: 'eq', style: 'gap:calc(var(--u)*22)' }, ...chips); centreAt(chipRow, c.x, 80, 540);
          ctx.root.append(head, chipRow);
          const fs = M.factors(c.t);
          const label = h('div', { class: 'note note--warm', text: `Factors of ${c.t}`, style: 'font-size:calc(var(--u)*30)' }); centreAt(label, c.x, 196, 520);
          const list = h('div', { class: 'eq', style: 'gap:calc(var(--u)*12)', role: 'img', 'aria-label': `Factors of ${c.t}: ${fs.join(', ')}` });
          const cubes = fs.map(v => { const k = ICM.cube(v, { size: 'xs', flat: true, state: 'warm' }); list.append(k); return k; });
          centreAt(list, c.x, 248, 540);
          ctx.root.append(label, list);
          // a dashed tray shows where the numbers land; it stays through the group so nothing pops between screens
          { const tray = h('div', { class: 'collect-slot', 'aria-hidden': 'true' }); centreAt(tray, c.x, 241, fs.length * 78 + 30); tray.classList.remove('is-centred'); ctx.root.insertBefore(tray, list); }
          if (o.phase === 'look') { label.style.visibility = 'hidden'; list.style.visibility = 'hidden'; }
          if (o.phase === 'collect') label.style.visibility = 'hidden';
          if (o.phase === 'named') label.style.visibility = 'hidden';
          if (o.phase === 'pairs') { list.style.opacity = '.5'; }
          return { c, head, chips, chipRow, label, list, cubes, fs };
        });
        if (o.phase === 'collect') ctx.data.cols.forEach(col => col.cubes.forEach(k => k.classList.add('is-pending')));
      },
      cues(ctx) {
        const C = ctx.data.cols;
        if (o.phase === 'look') return [
          { on: '6', run: () => C[0].chips.forEach((k, i) => motion.pulse(k, i * 120)) },
          { on: '15', run: () => C[1].chips.forEach((k, i) => motion.pulse(k, i * 120)) }];
        if (o.phase === 'collect') return [{ on: 'collect', run: () => collectBoard(C) }];
        if (o.phase === 'named') return [{ on: 'factors', run: () => {
          C.forEach(col => { col.label.style.visibility = ''; motion.enter(col.label, 0, 360); col.cubes.forEach((k, i) => motion.pulse(k, 60 * i)); });
          ICM.sfx.chime();
        } }];
        if (o.phase === 'pairs') return [{ on: 'pair', after: 'word', run: () => {
          const svg = svgLayer(ctx.root, 2);
          let i = 0;
          C.forEach(col => col.chips.forEach(k => {
            const r = local(k);
            const p = svgPath(svg, bracketPath(r.x + 10, r.x + r.w - 10, r.y + r.h + 22, -12), '#56E6A4', 4);
            fx.draw(p, { duration: 300, delay: 260 * i++ });
          }));
          return ICM.scene.after(260 * i + 300);
        } }];
        return [];
      },
      next: o.next
    };
  }
  function collectBoard(C) {
    // copy individual operands along short paths into each sorted list; never mix the two collections
    let chain = Promise.resolve();
    C.forEach(col => {
      chain = chain.then(() => {
        const jobs = []; let i = 0;
        col.chips.forEach(k => k.querySelectorAll('.opn').forEach(sp => {
          const v = +sp.dataset.v; const dst = col.cubes[col.fs.indexOf(v)];
          if (!dst || !dst.classList.contains('is-pending')) return;
          const ghost = ICM.cube(v, { size: 'xs', flat: true, state: 'warm', decorative: true });
          jobs.push(fx.transfer(sp, dst, { duration: 520, delay: 85 * i++, ghost, sound: i === 1 }));
        }));
        return Promise.all(jobs);
      });
    });
    return chain;
  }

  /* ---------- common-value selection ---------- */
  function selectQuestion(o) {
    // o: { id, rows:[{head, values}], kind, fail, success }
    return {
      id: o.id, src: o.src, kind: 'question', view: 'lists', group: o.group, concept: o.concept, path: 'main', line: o.line,
      build(ctx) {
        const rows = rowsBlock(ctx, o.rows, Object.assign({ tap: true, stackCompact: true }, o.layout));
        ctx.data.rows = rows;
        const sel = new Set(store.getSelected(o.id, []));
        ctx.data.sel = sel;
        const buttons = rows.flatMap(r => [...r.cells.querySelectorAll('.tapcube')]);
        const sync = () => buttons.forEach(b => b.setAttribute('aria-pressed', String(sel.has(+b.dataset.v))));
        sync();
        buttons.forEach(b => {
          b.setAttribute('aria-disabled', 'true');
          b.addEventListener('click', () => {
            if (!ctx.isReady()) return;
            const val = +b.dataset.v;
            // record synchronously, then animate; either occurrence toggles membership
            if (sel.has(val)) sel.delete(val); else sel.add(val);
            store.setSelected(o.id, [...sel]);
            sync(); ICM.sfx.click(); motion.press(b.querySelector('.ice'));
            ctx.refresh();
          }, { signal: ICM.scene.signal });
        });
        ctx.onReady(() => buttons.forEach(b => b.setAttribute('aria-disabled', 'false')));
        ctx.data.focus = buttons[0];
        if (ctx.retry) {
          const la = store.s.lastAttempt[o.id];
          if (la && la.extra) rows.forEach(r => { const c = cubeOf(r, la.extra[0]); if (c) motion.retry(c); });
        }
      },
      cues(ctx) { return [{ on: 'start', run: () => ctx.data.rows.forEach((r, i) => motion.fadeIn(r.cells, i * 120, 300)) }]; },
      buttons(ctx) {
        return [{ id: 'check', label: 'Check', primary: true, enabled: ctx.data.sel && ctx.data.sel.size > 0, run: () => {
          const [A, B] = o.rows.map(r => r.values);
          const correct = new Set(M.shared(A, B));
          const sel = ctx.data.sel;
          const extras = [...sel].filter(x => !correct.has(x)).sort((x, y) => x - y);
          const missing = [...correct].filter(x => !sel.has(x));
          const ok = M.sameSet(sel, correct);
          store.recordAttempt(o.id, [...sel].sort((x, y) => x - y), ok);
          if (extras.length) {
            store.s.lastAttempt[o.id] = { extra: extras, picked: [...sel] }; store.s.originQuestionId = o.id; store.save();
            ICM.engine.go(o.fail); return;
          }
          if (missing.length) { ctx.say("There's another match. Compare both rows."); return; }
          store.complete(o.id);
          ICM.engine.go(o.success);
        } }];
      }
    };
  }

  function explainExtra(v, own, other, kind) {
    if (kind === 'factor') {
      const { q, r } = M.divmod(other, v);
      return { line: `Not quite! ${v} is a factor of ${own}, but not of ${other}.`, proof: [`${own} ÷ ${v} = ${own / v}`, `${other} ÷ ${v} = ${q} r ${r}`] };
    }
    const lo = Math.floor(v / other);
    return { line: `Not quite! ${v} is a multiple of ${own}, but not of ${other}.`,
      proof: [`${v} = ${own} × ${v / own}`, `${other} × ${lo} = ${other * lo}  <  ${v}  <  ${other * (lo + 1)} = ${other} × ${lo + 1}`] };
  }

  function selectFail(o) {
    // o: { id, origin, rows, nums:[a,b], kind }
    return {
      id: o.id, src: o.src, kind: 'feedback', view: 'lists', group: o.group, concept: o.concept, path: 'main',
      line(ctx) { return ctx.data.ex.line; },
      build(ctx) {
        const la = store.s.lastAttempt[o.origin] || o.sample;
        const v = la.extra[0];
        const inA = o.rows[0].values.includes(v);
        const own = inA ? o.nums[0] : o.nums[1], other = inA ? o.nums[1] : o.nums[0];
        ctx.data.v = v; ctx.data.ex = explainExtra(v, own, other, o.kind);
        const picked = new Set(la.picked);
        ctx.data.rows = rowsBlock(ctx, o.rows.map(r => Object.assign({}, r, { state: x => x === v ? 'attempt' : picked.has(x) ? 'selected' : 'idle' })), Object.assign({ stackCompact: true }, o.layout));
        const pr = h('div', { class: 'proof', style: 'font-size:calc(var(--u)*42)', role: 'img', 'aria-label': ctx.data.ex.proof.join('. ') });
        pr.innerHTML = ctx.data.ex.proof.map((t, i) => `<span class="${i ? 't' : ''}">${t.replace(/ r /, ' r ')}</span>`).join('<span class="ne"> &nbsp;but&nbsp; </span>');
        centreAt(pr, 595, o.proofY || 250, 1180);
        pr.style.visibility = 'hidden';
        ctx.root.append(pr); ctx.data.proof = pr;
      },
      cues(ctx) {
        const d = ctx.data;
        const wrong = d.rows.map(r => cubeOf(r, d.v)).filter(Boolean);
        return [
          { on: String(d.v), run: () => wrong.forEach(c => motion.focus(c)) },
          { on: 'but', run: () => { d.proof.style.visibility = ''; motion.enter(d.proof, 0, 360); } },
          { on: 'end', run: () => ICM.scene.after(480).then(alive => alive && Promise.all(wrong.map((c, i) => fx.fracture(c, { seed: 7 + i })))) }];
      },
      buttons(ctx) {
        return [{ id: 'retry', label: 'Try again', primary: true, run: () => {
          // keep all valid selections; drop only the explained wrong value
          const sel = new Set(store.getSelected(o.origin, [])); sel.delete(ctx.data.v); store.setSelected(o.origin, [...sel]);
          ICM.engine.go(o.origin, { replace: true, retry: true });
        } }];
      }
    };
  }

  function selectSuccess(o) {
    // o: { id, rows, line, collect: {head, top}, note, proofs:[[cueWord, text]] }
    return {
      id: o.id, src: o.src, kind: 'confirm', view: 'lists', group: o.group, concept: o.concept, path: 'main', line: o.line, milestone: o.milestone,
      build(ctx) {
        const common = M.shared(o.rows[0].values, o.rows[1].values);
        ctx.data.common = common;
        const rows = o.rows.concat(o.collect ? [{ head: o.collect.head, values: common, ellipsis: o.collect.ellipsis }] : []);
        ctx.data.rows = rowsBlock(ctx, rows.map((r, i) => Object.assign({}, r, { state: x => i < 2 && common.includes(x) ? (o.preGreen ? 'right' : 'selected') : i === 2 ? 'right' : 'idle' })), o.layout);
        if (o.collect) ctx.data.rows[2].cubes.forEach(c => c.classList.add('is-pending'));
        if (o.collect && o.collect.ellipsis) ctx.data.rows[2].cells.querySelector('.ellipsis').style.visibility = 'hidden';
        if (o.notes) ctx.data.notes = o.notes.map(([, t], i) => { const n = h('div', { class: 'note', text: t }); centreAt(n, 595, (o.notesY || 360) + i * 52, 1180); n.style.visibility = 'hidden'; ctx.root.append(n); return n; });
      },
      cues(ctx) {
        const d = ctx.data, [A, B] = d.rows;
        const cues = [];
        if (!o.preGreen) cues.push({ on: 'start', run: () => {
          d.common.forEach((v, i) => { motion.correct(cubeOf(A, v), i * 90); motion.correct(cubeOf(B, v), i * 90 + 45); });
          ICM.sfx.bell(); ctx.bird('hop');
          return ICM.scene.after(d.common.length * 90 + 420).then(alive => alive && connect(ctx, A, B, d.common));
        } });
        if (o.collect) cues.push({ on: o.collect.cue || 'end', run: () => {
          const C = d.rows[2];
          return Promise.all(d.common.map((v, i) => fx.transfer(cubeOf(A, v), C.cubes[i], { duration: 520, delay: 85 * i, sound: i === 0 }))).then(() => {
            const el = C.cells.querySelector('.ellipsis'); if (el) { el.style.visibility = ''; motion.fadeIn(el); }
          });
        } });
        (o.notes || []).forEach(([w], i) => cues.push({ on: w, run: () => { d.notes[i].style.visibility = ''; motion.enter(d.notes[i], 0, 360); } }));
        if (o.extraCues) cues.push(...o.extraCues(ctx));
        return cues;
      },
      next: o.next
    };
  }

  /* ---------- recap (user-paced statements, each tied to a visual) ---------- */
  function recap(o) {
    // o: { id, row:{head, values, ellipsis}, line, steps:[{text, show(ctx)}], next, nextLabel, milestone }
    const GEM = '<svg class="recap__gem" viewBox="0 0 30 40" aria-hidden="true"><path d="M15 2 L27 12 L21 38 L9 38 L3 12 Z" fill="#8fe0ff" stroke="#e8fcff" stroke-width="2" stroke-linejoin="round"/></svg>';
    return {
      id: o.id, src: o.src, kind: 'recap', view: 'lists', group: o.group, concept: o.concept, path: 'main', line: o.line, milestone: o.milestone, nextLabel: o.nextLabel,
      build(ctx) {
        ctx.data.rows = rowsBlock(ctx, [o.row], { top: 10, slab: true });
        const list = h('div', { class: 'recap', role: 'list' });
        place(list, 75, 128, 1040);
        // a strip of crystals counts the ideas still to come; each statement joins the card as it is said
        const track = h('div', { class: 'recap__track', 'aria-hidden': 'true' });
        ctx.data.pips = o.steps.map(() => { const p = h('span', { class: 'recap__pip', html: GEM }); track.append(p); return p; });
        list.append(track);
        ctx.data.items = o.steps.map(s => { const it = h('div', { class: 'recap__item', role: 'listitem', html: GEM }); it.append(h('span', { text: s.text })); list.append(it); return it; });
        ctx.root.append(list);
        ctx.data.step = -1;
      },
      buttons(ctx) {
        const d = ctx.data;
        const last = d.step >= o.steps.length - 1;
        return [{ id: 'next', label: last ? (o.nextLabel || 'Next') : 'Next', primary: true, run: () => {
          if (last) { ICM.engine.next(); return; }
          d.step++;
          d.items.forEach((it, i) => { it.classList.toggle('is-on', i <= d.step); it.classList.toggle('is-now', i === d.step); });
          d.pips.forEach((p, i) => { p.classList.toggle('is-on', i <= d.step); p.classList.toggle('is-now', i === d.step); });
          motion.pulse(d.pips[d.step]);
          const s = o.steps[d.step];
          ctx.data.focus = null;
          ctx.say(s.text, [{ on: 'start', run: () => { motion.enter(d.items[d.step], 0, 340); return s.show && s.show(ctx); } }]);
        } }];
      },
      next: o.next
    };
  }

  /** highlight helper for recaps: glow given values in row 0 for a moment */
  function glowValues(ctx, vals, state) {
    const r = ctx.data.rows[0];
    r.cubes.forEach((c, i) => {
      const v = +c.dataset.v, on = vals.includes(v);
      const base = r.def && r.def.state ? r.def.state(v, i) : 'idle';
      c.dataset.state = on ? (state === 'idle' ? base : (state || 'warm')) : base; if (on) motion.pulse(c);
    });
  }

  ICM.views = Object.assign(ICM.views || {}, { lists: { rowsBlock, cubeOf, tapOf, connect, listsPage, boardPage, selectQuestion, selectFail, selectSuccess, recap, glowValues, explainExtra } });
})(window.ICM = window.ICM || {});
