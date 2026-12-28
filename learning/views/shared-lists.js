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
    // a label too long for the label column goes above its row at a readable size, instead of wrapping into two tiny lines
    // ("Positive multiples of 6" fits a wider label column instead, so matching lines between rows never cross a label)
    const above = r => !stack && r.head && r.head.length > 24;
    const wide = !stack && rows.some(r => r.head && r.head.length > 18);
    const top = o.top != null ? o.top : 24, gap = stack ? Math.max(o.gap || 104, 172) : (o.gap || 104);
    // a label set above its row takes its own room (ABOVE) over that row only; the other rows keep the plain rhythm
    const ABOVE = 34, CELLS_H = 78, PAD_Y = 24, PAD_X = 40, MIN_W = 960;
    let lift = 0;
    const cellsY = rows.map((r, i) => { if (above(r)) lift += ABOVE; return top + i * gap + lift; });
    const cellsEnd = cellsY[cellsY.length - 1] + CELLS_H;
    const first = above(rows[0]) ? cellsY[0] - ABOVE : cellsY[0];
    ctx.data.rowsBottom = top + rows.length * gap + lift;
    // even padding above the first row and below the last (or below the notes and proof lines that follow it)
    const slabTop = first - PAD_Y;
    const hh = (o.extraH ? ctx.data.rowsBottom + o.extraH : cellsEnd + PAD_Y) - slabTop;
    let sl = null;
    if (o.slab !== false) {
      sl = slab(ctx.root, -6, slabTop, 1202, hh);
      // the panel resizes smoothly when a screen of the same concept adds a row or a note
      const prev = ctx.fromId && ICM.pages[ctx.fromId];
      if (!ctx.instant && prev && prev !== ctx.page && prev.group === ctx.page.group && prev.slabH && Math.abs(prev.slabH - hh) > 2)
        ICM.anim(sl, [{ height: `calc(var(--u)*${prev.slabH})` }, { height: `calc(var(--u)*${hh})` }], { duration: 480, easing: 'cubic-bezier(.3,0,.2,1)' });
      ctx.page.slabH = hh;
    }
    const out = rows.map((r, i) => {
      const nr = numRow({ head: r.head, values: r.values, ellipsis: r.ellipsis, count: r.count, tap: o.tap, headText: r.head, state: r.state, size: r.size || (r.values.length <= 9 && rows.length <= 3 ? 'sm' : 'xs') });
      if (stack) nr.el.classList.add('nrow--stack');
      else { if (wide) nr.el.classList.add('nrow--wide'); if (above(r)) nr.el.classList.add('nrow--above'); }
      place(nr.el, 0, cellsY[i] - (above(r) ? ABOVE : 0), 1186);
      ctx.root.append(nr.el);
      nr.values = r.values; nr.def = r;
      return nr;
    });
    if (!stack) hugRows(out, sl, PAD_X, MIN_W);
    return out;
  }
  /** size the rows' three columns (label, cubes, count) to their real content, shared by every row so the
   *  columns still line up, then centre that block on the stage axis and let the panel hug it */
  function hugRows(rows, sl, padX, minW) {
    const k = document.getElementById('work').getBoundingClientRect().width / 1190;
    if (!k) return;
    const GAP = 16;
    const textW = el => { const rg = document.createRange(); rg.selectNodeContents(el); const b = rg.getBoundingClientRect(); return b.width / k; };
    const cellsW = c => { const l = c.getBoundingClientRect().left; return Math.max(0, ...[...c.children].map(x => (x.getBoundingClientRect().right - l) / k)); };
    let col1 = 0, col2 = 0, col3 = 0, aboveW = 0;
    rows.forEach(nr => {
      const hw = textW(nr.head);
      if (nr.el.classList.contains('nrow--above')) aboveW = Math.max(aboveW, hw); else col1 = Math.max(col1, hw);
      col2 = Math.max(col2, cellsW(nr.cells));
      col3 = Math.max(col3, textW(nr.count));
    });
    // a label set above its row spans the cubes and count columns
    col2 = Math.max(col2, aboveW - (col3 ? GAP + col3 : 0));
    [col1, col2, col3] = [col1, col2, col3].map(Math.ceil);
    // the empty first column (labels above) or last column (no counts) still has its gap: keep it out of the centring
    const lead = col1 ? 0 : GAP, gridW = col1 + col2 + col3 + 2 * GAP, inkW = gridW - lead - (col3 ? 0 : GAP);
    const left = Math.round(595 - inkW / 2 - lead);
    rows.forEach(nr => {
      nr.el.classList.add('nrow--hug');
      nr.el.style.gridTemplateColumns = [col1, col2, col3].map(V.U).join(' ');
      nr.el.style.left = V.U(left); nr.el.style.width = V.U(gridW);
    });
    if (sl) { const w = Math.min(1202, Math.max(minW, Math.round(inkW + padX * 2))); sl.style.left = V.U(595 - w / 2); sl.style.width = V.U(w); }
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
      id: o.id, src: o.src, kind: 'explain', view: 'board', frame: 'concept', group: o.group, concept: o.concept, path: 'main', line: o.line, milestone: o.milestone, phase: o.phase,
      build(ctx) {
        // the panel hugs what is on it (review, screen 17): the pair groups first, then it grows as the factors are collected
        const H0 = 176, H1 = 350, hgt = o.phase === 'look' ? H0 : H1;
        const sl = slab(ctx.root, 20, 0, 1150, hgt);
        const prev = ctx.fromId && ICM.pages[ctx.fromId];
        if (!ctx.instant && hgt === H1 && prev && prev.view === 'board' && prev.phase === 'look')
          ICM.anim(sl, [{ height: `calc(var(--u)*${H0})` }, { height: `calc(var(--u)*${H1})` }], { duration: 520, easing: 'cubic-bezier(.3,0,.2,1)' });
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
          // one colour for factor lists everywhere (review rule 4): green
          const label = h('div', { class: 'note note--factor', text: `Factors of ${c.t}`, style: 'font-size:calc(var(--u)*30)' }); centreAt(label, c.x, 182, 520);
          const list = h('div', { class: 'eq', style: 'gap:calc(var(--u)*12)', role: 'img', 'aria-label': `Factors of ${c.t}: ${fs.join(', ')}` });
          const cubes = fs.map(v => { const k = ICM.cube(v, { size: 'xs', flat: true, state: 'right' }); list.append(k); return k; });
          centreAt(list, c.x, 234, 540);
          ctx.root.append(label, list);
          // a dashed tray shows where the numbers land
          const tray = h('div', { class: 'collect-slot', 'aria-hidden': 'true' }); centreAt(tray, c.x, 227, fs.length * 78 + 30); tray.classList.remove('is-centred'); ctx.root.insertBefore(tray, list);
          if (o.phase === 'look') { label.style.visibility = 'hidden'; list.style.visibility = 'hidden'; tray.style.display = 'none'; }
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
          const ghost = ICM.cube(v, { size: 'xs', flat: true, state: 'right', decorative: true });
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
            ctx.restore(); // "There's another match" was about the last answer: back to the instruction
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
      },
      solve() { const [A, B] = o.rows.map(r => r.values); store.setSelected(o.id, M.shared(A, B)); store.complete(o.id); return o.success; }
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
        ctx.data.picked = picked; ctx.data.origin = o.origin;
        ctx.data.reveal = store.wrongCount(o.origin) >= 2; // two-tries rule
        // the panel grows to hold the proof under the rows: nothing sits on the ice (review, screen 80)
        ctx.data.rows = rowsBlock(ctx, o.rows.map(r => Object.assign({}, r, { state: x => x === v ? 'attempt' : picked.has(x) ? 'selected' : 'idle' })), Object.assign({ stackCompact: true, extraH: 84 }, o.layout));
        const pr = h('div', { class: 'proof', style: 'font-size:calc(var(--u)*40)', role: 'img', 'aria-label': ctx.data.ex.proof.join('. ') });
        pr.innerHTML = ctx.data.ex.proof.map((t, i) => `<span class="${i ? 't' : ''}">${t.replace(/ r /, ' r ')}</span>`).join('<span class="ne"> &nbsp;but&nbsp; </span>');
        centreAt(pr, 595, o.proofY || ctx.data.rowsBottom + 4, 1180);
        pr.style.visibility = 'hidden';
        ctx.root.append(pr); ctx.data.proof = pr;
      },
      cues(ctx) {
        const d = ctx.data;
        const wrong = d.rows.map(r => cubeOf(r, d.v)).filter(Boolean);
        return [
          { on: String(d.v), run: () => wrong.forEach(c => motion.focus(c)) },
          { on: 'but', run: () => { d.proof.style.visibility = ''; motion.enter(d.proof, 0, 360); } },
          // the wrong number stays where it was, in coral, with a short shake: the learner sees which one it was
          { on: 'end', run: () => { wrong.forEach((c, i) => { motion.focus(c, false); c.dataset.state = 'attempt'; ICM.anim(c, [{ transform: 'none' }, { transform: 'translateX(-6px) rotate(-3deg)', offset: .2 }, { transform: 'translateX(6px) rotate(3deg)', offset: .45 }, { transform: 'translateX(-3px)', offset: .7 }, { transform: 'none' }], { duration: 520, delay: i * 80 }); }); ICM.sfx.crack && ICM.sfx.crack(); } }];
      },
      ready(ctx) { if (ctx.data.reveal && !ctx.data.revealed) showCommon(ctx, o); },
      buttons(ctx) {
        if (ctx.data.reveal) return [{ id: 'next', label: 'Next', primary: true, enabled: !!ctx.data.revealed, run: () => ICM.engine.solve(o.origin) }];
        return [{ id: 'retry', label: 'Try again', primary: true, run: () => {
          // keep all valid selections; drop only the explained wrong value
          const sel = new Set(store.getSelected(o.origin, [])); sel.delete(ctx.data.v); store.setSelected(o.origin, [...sel]);
          ICM.engine.go(o.origin, { replace: true, retry: true });
        } }];
      }
    };
  }
  /* colour meanings (review rule 4): a common factor is confirmed in green, a common multiple in purple, with its matching lines */
  const role = kind => (kind === 'multiple' ? { state: 'lilac', line: '#c9b5ff' } : { state: 'right', line: '#56E6A4' });

  /** second wrong try: every shared number lights up in its role colour in both rows and the matching lines join them */
  function showCommon(ctx, o) {
    const d = ctx.data, [A, B] = d.rows, common = M.shared(o.rows[0].values, o.rows[1].values), r = role(o.kind);
    const list = common.length > 1 ? common.slice(0, -1).join(', ') + ' and ' + common[common.length - 1] : String(common[0]);
    const line = o.kind === 'factor' ? `The common factors of ${o.nums[0]} and ${o.nums[1]} are ${list}.` : `The common multiples shown here are ${list}.`;
    ctx.say(line, [{ on: String(common[0]), run: () => {
      ICM.anim(d.proof, [{ opacity: 1 }, { opacity: .35 }], { duration: 300, fill: 'forwards' });
      common.forEach((v, i) => { motion.correct(cubeOf(A, v), i * 90, r.state); motion.correct(cubeOf(B, v), i * 90 + 45, r.state); });
      ICM.sfx.bell(); ctx.cheer();
      return ICM.scene.after(common.length * 90 + 300).then(alive => alive && connect(ctx, A, B, common, { color: r.line }));
    } }]).then(() => { d.revealed = true; ctx.refresh(); });
  }

  function selectSuccess(o) {
    // o: { id, rows, line, collect: {head, top}, note, proofs:[[cueWord, text]] }
    return {
      id: o.id, src: o.src, kind: 'confirm', view: 'lists', group: o.group, concept: o.concept, path: 'main', line: o.line, milestone: o.milestone,
      build(ctx) {
        const common = M.shared(o.rows[0].values, o.rows[1].values), rl = role(o.kind);
        ctx.data.common = common; ctx.data.role = rl;
        const rows = o.rows.concat(o.collect ? [{ head: o.collect.head, values: common, ellipsis: o.collect.ellipsis }] : []);
        // notes (the proof equations, "There are more, like 36") sit inside the panel under the rows (review, screens 122, 125)
        const NOTE_H = 50, nNotes = (o.notes || []).length;
        ctx.data.rows = rowsBlock(ctx, rows.map((r, i) => Object.assign({}, r, { state: x => i < 2 && common.includes(x) ? (o.preGreen ? rl.state : 'selected') : i === 2 ? rl.state : 'idle' })),
          Object.assign({ extraH: nNotes ? nNotes * NOTE_H + 12 : 0 }, o.layout));
        if (o.collect) ctx.data.rows[2].cubes.forEach(c => c.classList.add('is-pending'));
        if (o.collect && o.collect.ellipsis) ctx.data.rows[2].cells.querySelector('.ellipsis').style.visibility = 'hidden';
        if (o.notes) ctx.data.notes = o.notes.map(([, t], i) => { const n = h('div', { class: 'note' + (o.kindNote ? ' ' + o.kindNote : ''), text: t }); centreAt(n, 595, ctx.data.rowsBottom + 2 + i * NOTE_H, 1180); n.style.visibility = 'hidden'; ctx.root.append(n); return n; });
      },
      cues(ctx) {
        const d = ctx.data, [A, B] = d.rows;
        const cues = [];
        if (!o.preGreen) cues.push({ on: 'start', run: () => {
          d.common.forEach((v, i) => { motion.correct(cubeOf(A, v), i * 90, d.role.state); motion.correct(cubeOf(B, v), i * 90 + 45, d.role.state); });
          ICM.sfx.bell(); ctx.cheer();
          return ICM.scene.after(d.common.length * 90 + 420).then(alive => alive && connect(ctx, A, B, d.common, { color: d.role.line }));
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

  /* ---------- visual recap cards (review rule 8, Mockup 6) ----------
     One card per property, each with a small picture, laid out from the first moment as faint frames. Each Next brings
     the next card to life (it rises and lights up while its statement is read); earlier cards stay lit, so the whole
     recap stays readable at a glance. The progress segment advances card by card. */
  function recapCards(o) {
    // o: { id, line, steps:[{ text, title, pic(ctx) → Element, show?(card) }], next, nextLabel, milestone }
    return {
      id: o.id, src: o.src, kind: 'recap', view: 'recap', group: o.group, concept: o.concept, path: 'main', line: o.line, milestone: o.milestone, nextLabel: o.nextLabel,
      // the section's progress advances with every card (review rule 7: it no longer stands still during a recap)
      progressStep: ctx => ((ctx && ctx.data && ctx.data.step != null ? ctx.data.step : -1) + 2) / (o.steps.length + 1),
      build(ctx) {
        const n = o.steps.length, cols = 3, W = 372, Hh = 236, G = 20;
        const rows = Math.ceil(n / cols);
        const grid = h('div', { class: 'rcards', role: 'list', 'aria-label': 'Recap' });
        place(grid, 0, 0, 1190, rows * Hh + (rows - 1) * G);
        ctx.data.cards = o.steps.map((s, i) => {
          const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols), c = i % cols;
          const x = (1190 - (inRow * W + (inRow - 1) * G)) / 2 + c * (W + G), y = r * (Hh + G);
          const card = h('div', { class: 'rcard', role: 'listitem', 'aria-label': s.text });
          place(card, x, y, W, Hh);
          const pic = h('div', { class: 'rcard__pic', 'aria-hidden': 'true' }); const p = s.pic(ctx); if (p) pic.append(p);
          card.append(h('div', { class: 'rcard__title', text: s.title }), pic);
          grid.append(card); return card;
        });
        ctx.root.append(grid);
        ctx.data.step = -1;
        // Back or a jump rebuilds the cards already seen
        const seen = ctx.instant ? +store.getSelected(o.id, -1) : -1;
        if (seen >= 0) { ctx.data.step = Math.min(seen, n - 1); ctx.data.cards.forEach((c, i) => c.classList.toggle('is-on', i <= ctx.data.step)); }
      },
      cues(ctx) { return [{ on: 'recap', run: () => ctx.data.cards.forEach((c, i) => ICM.anim(c, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: i * 70, fill: 'backwards' })) }]; },
      buttons(ctx) {
        const d = ctx.data;
        const last = d.step >= o.steps.length - 1;
        return [{ id: 'next', label: last ? (o.nextLabel || 'Next') : 'Next', primary: true, run: () => {
          if (last) { ICM.engine.next(); return; }
          d.step++; store.setSelected(o.id, d.step);
          const card = d.cards[d.step], s = o.steps[d.step];
          d.cards.forEach((c, i) => { c.classList.toggle('is-on', i <= d.step); c.classList.toggle('is-now', i === d.step); });
          ctx.data.focus = null;
          ctx.say(s.text, [{ on: 'start', run: () => {
            ICM.anim(card, [{ transform: 'translateY(18px) scale(.94)', opacity: .4 }, { transform: 'translateY(-3px) scale(1.02)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2,.8,.25,1)' });
            ICM.sfx.chime();
            const pic = card.querySelector('.rcard__pic');
            [...pic.querySelectorAll('.rc-in')].forEach((el, i) => motion.enter(el, 200 + i * 70, 320));
            return s.show && s.show(card);
          } }]);
        } }];
      },
      next: o.next
    };
  }
  /* small pictures for the recap cards */
  const rc = {
    eq(text, cls) { return h('div', { class: 'rc-eq rc-in ' + (cls || ''), text }); },
    chips(vals, state, more) {
      const w = h('div', { class: 'rc-chips' });
      vals.forEach(v => w.append(h('span', { class: 'rc-chip rc-in', 'data-state': state || 'right', text: String(v) })));
      if (more) w.append(h('span', { class: 'rc-more rc-in', text: '…' }));
      return w;
    },
    array(rows, cols, text) {
      const w = h('div', { class: 'rc-row' });
      const g = h('div', { class: 'rc-array rc-in', style: `grid-template-columns:repeat(${cols}, auto)` });
      for (let i = 0; i < rows * cols; i++) g.append(h('span', { class: 'rc-unit' }));
      w.append(g); if (text) w.append(rc.eq(text));
      return w;
    },
    stack(...els) { const w = h('div', { class: 'rc-stack' }); els.forEach(e => w.append(e)); return w; }
  };

  /** highlight helper for recaps: glow given values in row 0 for a moment */
  function glowValues(ctx, vals, state) {
    const r = ctx.data.rows[0];
    r.cubes.forEach((c, i) => {
      const v = +c.dataset.v, on = vals.includes(v);
      const base = r.def && r.def.state ? r.def.state(v, i) : 'idle';
      c.dataset.state = on ? (state === 'idle' ? base : (state || 'warm')) : base; if (on) motion.pulse(c);
    });
  }

  ICM.views = Object.assign(ICM.views || {}, { lists: { rowsBlock, cubeOf, tapOf, connect, listsPage, boardPage, selectQuestion, selectFail, selectSuccess, recap, recapCards, rc, glowValues, explainExtra } });
})(window.ICM = window.ICM || {});
