/* ===================== quiz engine ===================== */
function parseNum(str) {
  if (str == null) return NaN;
  let s = String(str).trim().replace(/[−–—]/g, '-').replace(/,/g, '').replace(/\s+/g, '');
  if (!s) return NaN;
  const frac = s.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  if (frac) return parseFloat(frac[1]) / parseFloat(frac[2]);
  if (!/^-?(\d+\.?\d*|\.\d+)(e-?\d+)?$/i.test(s)) return NaN;
  return parseFloat(s);
}
function numOk(v, ans, tol) { return isFinite(v) && Math.abs(v - ans) <= (tol || 0) + 1e-9; }

function recordQuiz(q, correct, conf, source) {
  const s = state.quiz[q.id] || { n: 0, c: 0 };
  const t = now();
  s.n += 1;
  if (correct) {
    if (s.lc && t - s.lc >= 3600000 && source !== 'pre') s.sp = true;
    s.c += 1; s.lc = t; s.last = 'c';
    if (state.hc[q.id] && source !== 'pre') { delete state.hc[q.id]; }
  } else {
    s.last = 'w';
    if (conf === 3) state.hc[q.id] = true;
  }
  s.conf = conf; s.t = t;
  state.quiz[q.id] = s;
  commit();
}

/* renders one question; opts: {compact, index, total, source, onNext} */
function renderQuestion(q, opts = {}) {
  const wrap = h('div', { class: opts.compact ? '' : 'q-card' });
  const meta = h('div', { class: 'q-meta' },
    h('span', { class: 'chip accent' }, 'L' + q.l),
    opts.index ? h('span', {}, opts.total ? `第 ${opts.index} / ${opts.total} 題` : `第 ${opts.index} 題`) : null,
    q.type === 'open' ? h('span', { class: 'chip' }, '解釋題（自評）') : null,
    (state.quiz[q.id] && state.quiz[q.id].last === 'w') ? h('span', { class: 'chip warn' }, '上次答錯') : null);
  const qtext = h('div', { class: 'q-text', html: q.q });
  wrap.append(meta, qtext);
  const area = h('div', {});
  const fb = h('div', { hidden: true });
  wrap.append(area, fb);
  let answered = false;

  const finish = (correct, conf, detailHtml) => {
    answered = true;
    recordQuiz(q, correct, conf, opts.source);
    fb.hidden = false;
    fb.className = 'feedback ' + (correct ? 'ok' : 'bad');
    fb.innerHTML = '';
    fb.append(h('div', { class: 'verdict' }, correct ? '✓ 啱' : '✗ 未啱'));
    if (detailHtml) fb.appendChild(h('div', { html: detailHtml }));
    if (q.e) fb.appendChild(h('div', { html: q.e }));
    if (!correct && conf === 3) fb.appendChild(h('div', { class: 'hc-flag' }, '⚠ 高信心答錯：呢類錯誤最值得記住，已加入「高信心錯題」。'));
    if (opts.onNext) {
      const nb = h('button', { class: 'btn primary', type: 'button', style: { marginTop: '10px' } }, opts.nextLabel || '下一題 →');
      nb.addEventListener('click', () => opts.onNext(correct));
      fb.appendChild(nb);
      setTimeout(() => nb.focus({ preventScroll: true }), 0);
    }
    setTimeout(() => scrollNearest(fb), 30);
    if (opts.onAnswered) opts.onAnswered(correct);
  };

  const confRow = (onSubmit) => {
    if (opts.compact) {
      return h('div', { class: 'conf-row' }, h('button', { class: 'btn primary sm', type: 'button', onclick: () => onSubmit(2) }, '提交'));
    }
    return h('div', { class: 'conf-row conf3' }, h('span', { class: 'lbl' }, '提交（你有幾肯定？）'),
      h('button', { class: 'btn sm', type: 'button', onclick: () => onSubmit(1) }, '估嘅'),
      h('button', { class: 'btn sm', type: 'button', onclick: () => onSubmit(2) }, '幾肯定'),
      h('button', { class: 'btn sm amber', type: 'button', onclick: () => onSubmit(3) }, '好肯定'));
  };

  if (q.type === 'mcq') {
    let sel = -1;
    const order = q.o.map((_, i) => i);
    const opts2 = h('div', { class: 'opts', role: 'group' });
    const btns = order.map((oi, k) => {
      const b = h('button', { class: 'opt', type: 'button', 'aria-pressed': 'false' }, h('span', { class: 'key' }, String.fromCharCode(65 + k)), h('span', { html: q.o[oi] }));
      b.addEventListener('click', () => {
        if (answered) return;
        sel = oi; btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        if (opts.compact) submit(2); else scrollNearest(cr);
      });
      opts2.appendChild(b);
      return b;
    });
    const submit = (conf) => {
      if (answered) return;
      if (sel < 0) { toast('先揀一個答案'); return; }
      const correct = sel === q.a - 1;
      btns.forEach((b, k) => {
        if (order[k] === q.a - 1) b.classList.add('right');
        else if (order[k] === sel) b.classList.add('wrong');
        b.disabled = true;
      });
      cr.remove();
      finish(correct, conf);
    };
    const cr = confRow(submit);
    area.append(opts2);
    if (!opts.compact) area.append(cr);
    wrap._keys = (e) => {
      if (answered) return false;
      const k = e.key.toUpperCase();
      const idx = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'ABCD'.indexOf(k);
      if (idx >= 0 && btns[idx]) { btns[idx].click(); return true; }
      return false;
    };
  } else if (q.type === 'num' || q.type === 'nums') {
    const answers = q.type === 'num' ? [q.a] : q.a;
    const labels = q.labels || ['答案'];
    const inputs = answers.map((_, i) => h('input', { type: 'text', inputmode: 'decimal', class: 'num', 'aria-label': labels[i] || '答案', autocomplete: 'off' }));
    const row = h('div', { class: 'num-inputs' }, ...inputs.map((inp, i) => h('label', {}, labels[i] || '答案', inp)));
    const submit = (conf) => {
      if (answered) return;
      const vals = inputs.map((i) => parseNum(i.value));
      if (vals.some((v) => !isFinite(v))) { toast('請輸入數字（可用 −、小數或分數 a/b）'); return; }
      let all = true;
      vals.forEach((v, i) => { const ok = numOk(v, answers[i], q.tol); inputs[i].classList.add(ok ? 'good' : 'badv'); inputs[i].disabled = true; if (!ok) all = false; });
      cr.remove();
      finish(all, conf, '<p class="mono">正確答案：' + answers.map((a, i) => (labels[i] && answers.length > 1 ? esc(labels[i]) + ' = ' : '') + minus(a)).join('；') + '</p>');
    };
    inputs.forEach((inp) => inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(2); } }));
    const cr = confRow(submit);
    area.append(row, cr);
  } else if (q.type === 'open') {
    const ta = h('textarea', { placeholder: '用英文寫低你的答案（寫出嚟先睇參考答案，效果最好）', 'aria-label': '你的答案' });
    const show = h('button', { class: 'btn primary sm', type: 'button', style: { marginTop: '8px' } }, '睇參考答案');
    show.addEventListener('click', () => {
      show.remove(); ta.readOnly = true;
      const model = h('div', { class: 'feedback' }, h('div', { class: 'verdict' }, '參考答案'), h('div', { html: q.a }));
      if (q.p && q.p.length) model.append(h('div', { class: 'small', style: { marginTop: '8px', fontWeight: 600 } }, '評分要點（逐點對）：'), h('ul', { class: 'small' }, ...q.p.map((p) => h('li', { html: p }))));
      const g = h('div', { class: 'conf-row' }, h('span', { class: 'lbl' }, '自評：'),
        h('button', { class: 'btn sm ok', type: 'button', onclick: () => { g.remove(); model.remove(); finish(true, 2, model.innerHTML); } }, '要點大致都有'),
        h('button', { class: 'btn sm bad', type: 'button', onclick: () => { g.remove(); model.remove(); finish(false, 2, model.innerHTML); } }, '漏咗要點'));
      area.append(model, g);
    });
    area.append(ta, show);
  }
  return wrap;
}

/* ---------- quiz view ---------- */
let quizSession = null;
function pickQuestions(mode, l, count) {
  let pool;
  if (mode === 'lecture') pool = DATA.quiz.filter((q) => q.l === l);
  else if (mode === 'wrong') pool = DATA.quiz.filter((q) => state.quiz[q.id] && state.quiz[q.id].last === 'w');
  else if (mode === 'hc') pool = DATA.quiz.filter((q) => state.hc[q.id]);
  else pool = DATA.quiz.slice();
  const rank = (q) => {
    const s = state.quiz[q.id];
    if (!s) return 0;
    if (s.last === 'w') return 1;
    if (!(s.sp || s.c >= 2)) return 2;
    return 3;
  };
  const groups = [0, 1, 2, 3].map((r) => shuffle(pool.filter((q) => rank(q) === r)));
  let chosen = [].concat(...groups).slice(0, count || pool.length);
  if (mode === 'lecture') {
    // keep a sensible order within a lecture: pretest-type easy ones first, then the rest shuffled
    chosen = shuffle(chosen);
  } else chosen = shuffle(chosen); // interleave
  return chosen.map((q) => q.id);
}

function renderQuiz(root) {
  const p = presets.quiz; presets.quiz = null;
  root.append(h('div', { class: 'page-head narrow' }, h('div', { class: 'eyebrow' }, 'Retrieval practice'), h('h1', {}, '測驗'),
    h('p', { class: 'lede' }, '每題提交時揀信心；答錯的題目會喺本輪尾再出一次（successive relearning）。混合模式會將 L1–L5 打亂（interleaving）。')));
  const body = h('div', { class: 'narrow' });
  root.appendChild(body);
  if (p) startQuiz(body, p.mode, p.l, p.count || (p.mode === 'lecture' ? 0 : 15));
  else quizSetup(body);
}

function quizSetup(body) {
  body.innerHTML = '';
  let count = 15;
  const segC = h('div', { class: 'seg', role: 'group', 'aria-label': '題數' });
  [[10, '10 題'], [15, '15 題'], [25, '25 題'], [0, '全部']].forEach(([n, lbl]) => {
    const b = h('button', { type: 'button', 'aria-pressed': String(n === count) }, lbl);
    b.addEventListener('click', () => { count = n; $$('button', segC).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); });
    segC.appendChild(b);
  });
  const wrongN = DATA.quiz.filter((q) => state.quiz[q.id] && state.quiz[q.id].last === 'w').length;
  const hcN = DATA.quiz.filter((q) => state.hc[q.id]).length;
  const lecBtns = LECTURES.map((L) => {
    const st = lectureStats(L.id);
    const qn = DATA.quiz.filter((q) => q.l === L.n).length;
    return h('div', { class: 'deck' }, h('span', { class: 'name' }, `${L.id} ${L.zh}`), h('span', { class: 'meta' }, `${qn} 題 · 已做 ${DATA.quiz.filter((q) => q.l === L.n && state.quiz[q.id]).length}`), bitsBar(st.mastery, st.attempted),
      h('button', { class: 'btn sm primary', type: 'button', onclick: () => startQuiz(body, 'lecture', L.n, count) }, '開始'));
  });
  body.append(
    h('div', { class: 'panel' }, h('h2', {}, '混合測驗（推薦）'), h('p', { class: 'small muted' }, '所有章節打亂，最似真考試；優先出未做過同答錯過的題目。'),
      h('div', { class: 'row' }, segC, h('button', { class: 'btn primary', type: 'button', onclick: () => startQuiz(body, 'mixed', null, count) }, '開始混合測驗'))),
    h('div', { class: 'panel' }, h('h2', {}, '按章節'), h('div', { class: 'deck-list' }, ...lecBtns)),
    h('div', { class: 'panel' }, h('h2', {}, '重做錯題'), h('div', { class: 'row' },
      h('button', { class: 'btn', type: 'button', disabled: wrongN ? null : true, onclick: () => startQuiz(body, 'wrong', null, 0) }, `上次答錯（${wrongN}）`),
      h('button', { class: 'btn amber', type: 'button', disabled: hcN ? null : true, onclick: () => startQuiz(body, 'hc', null, 0) }, `高信心錯題（${hcN}）`))));
}

function startQuiz(body, mode, l, count) {
  const ids = pickQuestions(mode, l, count);
  if (!ids.length) { body.innerHTML = ''; body.append(h('div', { class: 'empty' }, '呢個模式暫時冇題目 🎉'), h('div', { style: { marginTop: '12px' } }, h('button', { class: 'btn', type: 'button', onclick: () => quizSetup(body) }, '返回'))); return; }
  quizSession = { mode, l, queue: ids.slice(), done: [], requeued: new Set(), firstTry: {}, total: ids.length };
  nextQuestion(body);
}

function nextQuestion(body) {
  const S = quizSession;
  body.innerHTML = '';
  if (!S.queue.length) return quizSummary(body);
  const id = S.queue.shift();
  const q = DATA.quiz.find((x) => x.id === id);
  const answeredCount = S.done.length;
  const totalNow = S.done.length + S.queue.length + 1;
  const bar = h('div', { class: 'progress-line' }, h('i', { style: { width: `${(answeredCount / totalNow) * 100}%` } }));
  const head = h('div', { class: 'row', style: { justifyContent: 'space-between', marginBottom: '10px' } },
    h('span', { class: 'small muted' }, S.mode === 'lecture' ? `L${S.l} 測驗` : S.mode === 'mixed' ? '混合測驗' : S.mode === 'hc' ? '高信心錯題' : '錯題重做'),
    h('button', { class: 'btn sm ghost', type: 'button', onclick: () => quizSummary(body) }, '結束本輪'));
  const card = renderQuestion(q, {
    index: answeredCount + 1, total: totalNow, source: 'quiz',
    onAnswered: (correct) => {
      if (!(id in S.firstTry)) S.firstTry[id] = correct;
      if (!correct && !S.requeued.has(id)) { S.requeued.add(id); S.queue.push(id); }
    },
    onNext: () => { S.done.push(id); nextQuestion(body); },
  });
  body.append(head, bar, card);
  ensureTop(body);
  const onKey = (e) => {
    if (!body.isConnected || !card.isConnected) { document.removeEventListener('keydown', onKey); return; }
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (card._keys && card._keys(e)) e.preventDefault();
  };
  document.addEventListener('keydown', onKey);
}

function quizSummary(body) {
  const S = quizSession;
  body.innerHTML = '';
  const ids = Object.keys(S.firstTry);
  const ok = ids.filter((i) => S.firstTry[i]).length;
  const wrong = ids.filter((i) => !S.firstTry[i]);
  const panel = h('div', { class: 'panel' }, h('h2', {}, '本輪完成'),
    h('p', {}, `第一次就答啱：${ok} / ${ids.length}`),
    wrong.length ? h('div', {}, h('p', { class: 'small muted' }, '第一次答錯的題目（已重做一次）：'),
      h('ul', { class: 'small' }, ...wrong.map((i) => { const q = DATA.quiz.find((x) => x.id === i); return h('li', { html: `<span class="chip">L${q.l}</span> ` + q.q }); }))) : h('p', { class: 'small' }, '全部第一次就答啱！隔幾個鐘再做一次先算真正記得。'),
    h('div', { class: 'row', style: { marginTop: '10px' } },
      h('button', { class: 'btn primary', type: 'button', onclick: () => quizSetup(body) }, '再嚟一輪'),
      h('button', { class: 'btn', type: 'button', onclick: () => go('plan') }, '返今日計劃')));
  body.appendChild(panel);
}
