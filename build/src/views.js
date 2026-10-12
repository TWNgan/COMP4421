/* ===================== views: plan, notes, formulas, phrases, papers, labs ===================== */
const presets = { quiz: null, cards: null, drill: null };
function openQuiz(p) { presets.quiz = p; VIEWS.quiz.rendered = false; go('quiz'); }
function openCards(p) { presets.cards = p; VIEWS.cards.rendered = false; go('cards'); }
function openDrill(id) { presets.drill = id; VIEWS.drills.rendered = false; go('drills'); }

const A = {
  notes: (l, anchor, label) => [label || `${l} 筆記`, () => go(l, anchor)],
  quiz: (l, label) => [label || `${l ? 'L' + l + ' ' : ''}測驗`, () => openQuiz(l ? { mode: 'lecture', l } : { mode: 'mixed' })],
  mixed: (label = '混合測驗') => [label, () => openQuiz({ mode: 'mixed' })],
  wrong: (label = '高信心錯題') => [label, () => openQuiz({ mode: 'hc' })],
  cards: (l, label) => [label || `${l ? 'L' + l + ' ' : ''}閃卡`, () => openCards(l ? { l } : {})],
  phrases: (label = '答題金句') => [label, () => go('phrases')],
  drill: (id, label) => [label, () => openDrill(id)],
  view: (v, label) => [label, () => go(v)],
};

const PLANS = {
  '1': {
    name: '聽日考（1 日衝刺）',
    days: [
      { label: '今日', sessions: [
        ['p1a', 'L3 ①：Histogram equalization（必考計數）', '讀 L3 §2.1–2.2 例題 → 自己做 2 題 HE 操練。', 25, [A.notes('L3', 'L3-s2'), A.drill('he', 'HE 操練')]],
        ['p1b', 'L3 ②：log / gamma 揀法 + histogram matching', 'L3 §1（γ<1 vs γ>1）、§2.3 連續 + 離散 matching。', 25, [A.notes('L3', 'L3-s1'), A.drill('spec', 'Matching 操練'), A.quiz(3)]],
        ['p1c', 'L4 ①：correlation / convolution / median / separable', 'L4 §2–3；convolution 記得 rotate 180°。', 25, [A.notes('L4', 'L4-s2'), A.drill('conv', 'Conv 操練'), A.drill('order', 'Median 操練')]],
        ['p1d', 'L4 ②：Laplacian、Sobel、unsharp masking', 'L4 §4；$c$ 的正負、highboost。', 25, [A.notes('L4', 'L4-s4'), A.drill('lap', 'Laplacian/Sobel 操練'), A.quiz(4)]],
        ['p1e', 'L5 ①：手計 DFT + spectrum / phase', 'L5 §1、§3；4-point 快捷公式；phase swap。', 25, [A.notes('L5', 'L5-s3'), A.drill('dft4', 'DFT 操練')]],
        ['p1f', 'L5 ②：ILPF / GLPF / BLPF / highpass + 認圖', 'L5 §4；ringing；D₀ 大細的效果。', 25, [A.notes('L5', 'L5-s4'), A.drill('hval', 'H 值操練'), A.quiz(5)]],
        ['p1g', 'L2：4/8/m-path + D₄/D₈', 'L2 §4（Assignment P2 題型）。', 25, [A.notes('L2', 'L2-s4'), A.drill('path', 'Path 操練'), A.quiz(2)]],
        ['p1h', '2022 真題（計時 60 分鐘）', '閉卷做完先睇答案，錯處記低。', 60, [A.view('pastpaper', '2022 真題')]],
        ['p1i', '混合測驗 + 高信心錯題', 'Interleaving：L2–L5 隨機混合。', 25, [A.mixed(), A.wrong()]],
        ['p1j', '瞓前 10 分鐘閃卡 → 瞓足 7 小時', '唔好通頂；瞓覺會幫你鞏固今日學嘅嘢。', 15, [A.cards(null, '閃卡')]],
      ] },
      { label: '考試當朝', sessions: [
        ['p1k', '公式默寫（blurting）', '白紙寫晒所有公式，再對答案。', 20, [A.view('formulas', '公式總表')]],
        ['p1l', '閃卡（到期）+ 答題金句', '唔好再學新嘢，只溫錯過嘅。', 15, [A.cards(null, '閃卡'), A.phrases()]],
      ] },
    ],
  },
  '2': {
    name: '後日考（2 日計劃）',
    days: [
      { label: '第 1 日：L1 + L3 + L4', sessions: [
        ['p2a', '熱身：學習方法 + L1', '5 分鐘睇點樣用呢個網站，再快速讀 L1（定義、EM spectrum）。', 25, [A.view('method', '學習方法'), A.notes('L1'), A.cards(1)]],
        ['p2b', 'L3 ①：intensity transformations', 'Pretest → §1（negative、log、gamma、contrast stretching、bit-plane）→ 互動 gamma 曲線。', 25, [A.notes('L3', 'L3-s1'), A.drill('gamma', 'γ / log 操練'), A.drill('bit', 'Bit-plane 操練')]],
        ['p2c', 'L3 ②：histogram equalization', '§2.1–2.2 三個例題 → HE 操練 2–3 題（必考）。', 25, [A.notes('L3', 'L3-s2'), A.drill('he', 'HE 操練')]],
        ['p2d', 'L3 ③：histogram matching + local HE', '§2.3–2.4：連續（積分）同離散（G(z) 最接近）。', 25, [A.notes('L3', 'L3-s2'), A.drill('spec', 'Matching 操練')]],
        ['p2e', 'L3 ④：arithmetic、interpolation、affine', '§3–4：averaging σ/√K、bilinear、由 3 對點解 affine。', 25, [A.notes('L3', 'L3-s3'), A.drill('bilinear', 'Bilinear 操練'), A.drill('affine', 'Affine 操練')]],
        ['p2f', 'L3 測驗 + 閃卡', '答錯嘅會自動再出。', 25, [A.quiz(3), A.cards(3)]],
        ['p2g', 'L4 ①：correlation vs convolution', 'Pretest → §1–2；用 convolution 互動格仔睇清楚 rotate 180°。', 25, [A.notes('L4', 'L4-s2'), A.drill('conv', 'Conv 操練')]],
        ['p2h', 'L4 ②：smoothing + order-statistic', '§3：box、Gaussian、median；iterative filtering。', 25, [A.notes('L4', 'L4-s3'), A.drill('order', 'Median 操練')]],
        ['p2i', 'L4 ③：sharpening', '§4：derivatives、Sobel、Laplacian、unsharp / highboost。', 25, [A.notes('L4', 'L4-s4'), A.drill('lap', 'Laplacian/Sobel 操練')]],
        ['p2j', 'L4 測驗 + 閃卡', '', 25, [A.quiz(4), A.cards(4)]],
        ['p2k', '晚上：L3 + L4 混合測驗', 'Interleaving 練分辨題型。', 20, [A.mixed()]],
        ['p2l', '瞓前 10 分鐘閃卡', '瞓覺前做 retrieval，記憶鞏固最好。', 10, [A.cards(null, '閃卡')]],
      ] },
      { label: '第 2 日：L5 + L2 + 真題', sessions: [
        ['p2m', '起身：閃卡 + 公式默寫（L3/L4）', 'Spaced retrieval：琴日學嘅嘢今朝再諗一次。', 20, [A.cards(null, '閃卡'), A.view('formulas', '公式默寫')]],
        ['p2n', 'L5 ①：complex numbers、FT、convolution theorem', 'Pretest → §1–2。', 25, [A.notes('L5', 'L5-s1')]],
        ['p2o', 'L5 ②：DFT 手計', '§3.1–3.2：4-point 快捷公式、2×2 2D DFT。', 25, [A.notes('L5', 'L5-s3'), A.drill('dft4', 'DFT 操練')]],
        ['p2p', 'L5 ③：properties、spectrum vs phase', '§3.3–3.6：translation、rotation、centering、phase swap。', 25, [A.notes('L5', 'L5-s3'), A.view('labs', '互動實驗')]],
        ['p2q', 'L5 ④：lowpass / highpass filters', '§4：ILPF/GLPF/BLPF、ringing、highpass、high-frequency emphasis；FFT lab 認圖。', 25, [A.notes('L5', 'L5-s4'), A.drill('hval', 'H 值操練')]],
        ['p2r', 'L5 測驗 + 閃卡', '', 25, [A.quiz(5), A.cards(5)]],
        ['p2s', 'L2 ①：HVS、acquisition、representation', 'Pretest → §1–3（cones/rods、f=i·r、sampling、false contouring）。', 25, [A.notes('L2', 'L2-s1'), A.drill('storage', 'Storage 操練')]],
        ['p2t', 'L2 ②：adjacency、paths、distances', '§4：4/8/m-path（Assignment P2 題型）。', 25, [A.notes('L2', 'L2-s4'), A.drill('path', 'Path 操練'), A.drill('dist', 'Distance 操練')]],
        ['p2u', 'L2 測驗 + 閃卡', '', 20, [A.quiz(2), A.cards(2)]],
        ['p2v', '2022 真題（計時 60 分鐘）', '閉卷做，做完對答案；錯處加入閃卡溫習。', 60, [A.view('pastpaper', '2022 真題')]],
        ['p2w', 'Assignment 1 重做（唔睇答案）', '今年 TA 出題風格。', 30, [A.view('assignment', 'Assignment 1')]],
        ['p2x', '晚上：全部混合測驗 + 高信心錯題', '', 25, [A.mixed(), A.wrong()]],
        ['p2y', '瞓前閃卡 → 瞓足 7–8 小時', '唔好通頂。', 10, [A.cards(null, '閃卡')]],
      ] },
      { label: '考試當朝', sessions: [
        ['p2z', '公式默寫（全部）', '', 20, [A.view('formulas', '公式總表')]],
        ['p2z2', '閃卡（到期）+ 答題金句', '', 15, [A.cards(null, '閃卡'), A.phrases()]],
        ['p2z3', '睇返高信心錯題', '唔好學新嘢。', 10, [A.wrong()]],
      ] },
    ],
  },
  '3': {
    name: '大後日考（3 日計劃）',
    days: [
      { label: '第 1 日：L1 + L2 + L3 前半', sessions: [
        ['p3a', '熱身：學習方法 + L1', '', 25, [A.view('method', '學習方法'), A.notes('L1'), A.cards(1)]],
        ['p3b', 'L2 ①：HVS、acquisition、representation', '', 25, [A.notes('L2', 'L2-s1'), A.drill('storage', 'Storage 操練')]],
        ['p3c', 'L2 ②：adjacency、paths、distances', '', 25, [A.notes('L2', 'L2-s4'), A.drill('path', 'Path 操練'), A.drill('dist', 'Distance 操練')]],
        ['p3d', 'L2 測驗 + 閃卡', '', 20, [A.quiz(2), A.cards(2)]],
        ['p3e', 'L3 ①：intensity transformations', '', 25, [A.notes('L3', 'L3-s1'), A.drill('gamma', 'γ / log 操練'), A.drill('bit', 'Bit-plane 操練')]],
        ['p3f', 'L3 ②：histogram equalization', '', 25, [A.notes('L3', 'L3-s2'), A.drill('he', 'HE 操練')]],
        ['p3g', '晚上：L2 + L3 混合測驗 → 瞓前閃卡', '', 25, [A.mixed(), A.cards(null, '閃卡')]],
      ] },
      { label: '第 2 日：L3 後半 + L4', sessions: [
        ['p3h', '起身：閃卡 + 公式默寫（L2/L3）', '', 20, [A.cards(null, '閃卡'), A.view('formulas', '公式默寫')]],
        ['p3i', 'L3 ③：histogram matching + local HE', '', 25, [A.notes('L3', 'L3-s2'), A.drill('spec', 'Matching 操練')]],
        ['p3j', 'L3 ④：arithmetic、interpolation、affine', '', 25, [A.notes('L3', 'L3-s3'), A.drill('bilinear', 'Bilinear 操練'), A.drill('affine', 'Affine 操練')]],
        ['p3k', 'L3 測驗 + 閃卡', '', 25, [A.quiz(3), A.cards(3)]],
        ['p3l', 'L4 ①：correlation vs convolution', '', 25, [A.notes('L4', 'L4-s2'), A.drill('conv', 'Conv 操練')]],
        ['p3m', 'L4 ②：smoothing + order-statistic', '', 25, [A.notes('L4', 'L4-s3'), A.drill('order', 'Median 操練')]],
        ['p3n', 'L4 ③：sharpening', '', 25, [A.notes('L4', 'L4-s4'), A.drill('lap', 'Laplacian/Sobel 操練')]],
        ['p3o', 'L4 測驗 + 閃卡', '', 25, [A.quiz(4), A.cards(4)]],
        ['p3p', 'Assignment 1 重做', '', 30, [A.view('assignment', 'Assignment 1')]],
        ['p3q', '晚上：混合測驗 → 瞓前閃卡', '', 25, [A.mixed(), A.cards(null, '閃卡')]],
      ] },
      { label: '第 3 日：L5 + 真題 + 模擬卷', sessions: [
        ['p3r', '起身：閃卡 + 公式默寫（L3/L4）', '', 20, [A.cards(null, '閃卡'), A.view('formulas', '公式默寫')]],
        ['p3s', 'L5 ①：complex、FT、convolution theorem', '', 25, [A.notes('L5', 'L5-s1')]],
        ['p3t', 'L5 ②：DFT 手計', '', 25, [A.notes('L5', 'L5-s3'), A.drill('dft4', 'DFT 操練')]],
        ['p3u', 'L5 ③：spectrum vs phase、properties', '', 25, [A.notes('L5', 'L5-s3'), A.view('labs', '互動實驗')]],
        ['p3v', 'L5 ④：frequency filters + 認圖', '', 25, [A.notes('L5', 'L5-s4'), A.drill('hval', 'H 值操練')]],
        ['p3w', 'L5 測驗 + 閃卡', '', 25, [A.quiz(5), A.cards(5)]],
        ['p3x', '2022 真題（計時 60 分鐘）', '', 60, [A.view('pastpaper', '2022 真題')]],
        ['p3y', '2026 模擬卷（計時 60 分鐘）', '', 60, [A.view('mock', '模擬試卷')]],
        ['p3z', '晚上：高信心錯題 + 瞓前閃卡', '瞓足 7–8 小時。', 20, [A.wrong(), A.cards(null, '閃卡')]],
      ] },
      { label: '考試當朝', sessions: [
        ['p3z1', '公式默寫（全部）', '', 20, [A.view('formulas', '公式總表')]],
        ['p3z2', '閃卡（到期）+ 答題金句', '', 15, [A.cards(null, '閃卡'), A.phrases()]],
      ] },
    ],
  },
};

function examTime() {
  if (!state.examDate) return null;
  const t = new Date(state.examDate.length <= 10 ? state.examDate + 'T09:00' : state.examDate);
  return isNaN(t) ? null : t;
}
function autoVariant() {
  const t = examTime();
  if (!t) return '2';
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const ed = new Date(t); ed.setHours(0, 0, 0, 0);
  const days = Math.round((ed - today) / 86400000);
  if (days <= 1) return '1';
  if (days === 2) return '2';
  return '3';
}
function dayDateLabel(variant, idx, total) {
  const t = examTime();
  if (!t) return '';
  const d = new Date(t); d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - (total - 1 - idx));
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const diff = Math.round((d - today) / 86400000);
  const tag = diff === 0 ? '（今日）' : diff === 1 ? '（聽日）' : diff === -1 ? '（琴日）' : '';
  return `${d.getMonth() + 1}月${d.getDate()}日${tag}`;
}

function sessionLinks(links) {
  return h('div', { class: 's-links' }, links.map(([label, fn]) => h('button', { class: 'btn sm', type: 'button', onclick: fn }, label)));
}

function renderPlan(root) {
  const variant = state.planVariant === 'auto' ? autoVariant() : state.planVariant;
  const plan = PLANS[variant];
  const t = examTime();
  const head = h('div', { class: 'page-head' },
    h('div', { class: 'eyebrow' }, 'Midterm sprint · L1 → L5'),
    h('h1', {}, 'COMP4421 中期試衝刺'),
    h('p', { class: 'lede' }, '由零開始、用最短時間攞最多分：先睇高分題型（HE、convolution、DFT、filters），每一節都係「先試 → 例題 → 自己做 → 測驗」。進度會自動儲存。'));

  // countdown + settings
  const cd = h('div', { class: 'countdown' });
  const updateCd = () => {
    cd.innerHTML = '';
    const tt = examTime();
    if (!tt) { cd.appendChild(h('span', { class: 'muted' }, '輸入考試日期時間，計劃會自動按日數調整。')); return; }
    let ms = tt - new Date();
    if (ms <= 0) { cd.appendChild(h('span', { class: 'big' }, '考試時間到 · 加油！')); return; }
    const d = Math.floor(ms / 86400000); ms -= d * 86400000;
    const hr = Math.floor(ms / 3600000); ms -= hr * 3600000;
    const mi = Math.floor(ms / 60000);
    cd.append(h('span', {}, h('span', { class: 'big tnum' }, d), h('span', { class: 'unit' }, '日')),
      h('span', {}, h('span', { class: 'big tnum' }, hr), h('span', { class: 'unit' }, '小時')),
      h('span', {}, h('span', { class: 'big tnum' }, mi), h('span', { class: 'unit' }, '分鐘')),
      h('span', { class: 'muted small' }, '距離考試'));
  };
  updateCd();
  const dt = h('input', { type: 'datetime-local', id: 'exam-dt', value: state.examDate && state.examDate.length > 10 ? state.examDate : (state.examDate ? state.examDate + 'T09:00' : ''), 'aria-label': '考試日期時間' });
  dt.addEventListener('change', () => { state.examDate = dt.value; commit(); VIEWS.plan.rendered = false; go('plan'); });
  const seg = h('div', { class: 'seg', role: 'group', 'aria-label': '計劃長度' });
  [['auto', '自動'], ['1', '聽日考'], ['2', '後日考'], ['3', '大後日考']].forEach(([k, lbl]) => {
    seg.appendChild(h('button', { type: 'button', 'aria-pressed': String(state.planVariant === k), onclick: () => { state.planVariant = k; commit(); VIEWS.plan.rendered = false; go('plan'); } }, lbl));
  });
  const settings = h('div', { class: 'panel' },
    h('div', { class: 'row', style: { justifyContent: 'space-between', alignItems: 'flex-start' } },
      cd,
      h('div', { class: 'stack', style: { gap: '8px' } },
        h('label', { class: 'small muted', for: 'exam-dt' }, '考試日期時間（2022 年係 09:00–10:00）'), dt)),
    h('div', { class: 'row', style: { marginTop: '12px' } }, h('span', { class: 'small muted' }, '計劃：'), seg, h('span', { class: 'chip accent' }, plan.name)));

  // mastery
  const mast = h('div', { class: 'panel' }, h('h2', {}, '各章掌握度'),
    h('p', { class: 'small muted', style: { margin: '-4px 0 8px' } }, '3-bit 進度條（L = 8 格）：深色 = 隔一段時間仍答對（穩陣）；淺色 = 做過。'));
  for (const L of LECTURES) {
    const st = lectureStats(L.id);
    mast.appendChild(h('div', { class: 'chapter-row' },
      h('span', { class: 'code' }, L.id),
      h('div', { class: 't' }, h('div', {}, `${L.zh} · ${L.title} `, h('span', { class: 'stars', style: { color: 'var(--amber)', fontSize: '.8rem' } }, '★'.repeat(L.stars))),
        h('small', {}, `約 ${L.mins} 分鐘 · 閃卡 ${st.cm}/${st.cards} 穩陣 · 測驗 ${st.qm}/${st.qs} 穩陣`)),
      h('div', { class: 'row', style: { gap: '8px', justifyContent: 'flex-end' } }, bitsBar(st.mastery, st.attempted),
        h('button', { class: 'btn sm', type: 'button', onclick: () => go(L.id) }, '筆記'))));
  }

  // quick actions
  let last = null; try { last = localStorage.getItem('comp4421-lastview'); } catch (e) { /* ignore */ }
  const lastNames = { L1: 'L1 筆記', L2: 'L2 筆記', L3: 'L3 筆記', L4: 'L4 筆記', L5: 'L5 筆記', drills: '計數操練', quiz: '測驗', cards: '閃卡', labs: '互動實驗', pastpaper: '2022 真題', assignment: 'Assignment 1', mock: '2026 模擬卷', formulas: '公式總表', phrases: '答題金句', method: '學習方法' };
  const due = dueCards(DATA.cards).length;
  const hcCount = Object.keys(state.hc || {}).filter((k) => state.hc[k]).length;
  const quick = h('div', { class: 'panel' }, h('h2', {}, '快捷'),
    h('div', { class: 'row' },
      last && lastNames[last] ? h('button', { class: 'btn', type: 'button', onclick: () => { const r = NOTE_VIEWS.includes(last) ? readPos()[last] : null; go(last, r && r.id ? r.id : undefined); } }, `繼續上次：${lastNames[last]}`) : null,
      h('button', { class: 'btn primary', type: 'button', onclick: () => openCards({}) }, `閃卡（${due} 張到期）`),
      h('button', { class: 'btn', type: 'button', onclick: () => openQuiz({ mode: 'mixed' }) }, '混合測驗'),
      h('button', { class: 'btn', type: 'button', onclick: () => openQuiz({ mode: 'hc' }), disabled: hcCount ? null : true }, `高信心錯題（${hcCount}）`),
      h('button', { class: 'btn', type: 'button', onclick: () => go('drills') }, '計數操練'),
      h('button', { class: 'btn', type: 'button', onclick: () => go('formulas') }, '公式默寫')));

  // plan days
  const planBox = h('div', {});
  plan.days.forEach((day, di) => {
    const done = day.sessions.filter((s) => state.plan[s[0]]).length;
    const mins = day.sessions.reduce((a, s) => a + s[3], 0);
    const block = h('section', { class: 'day-block' },
      h('div', { class: 'day-head' }, h('h3', {}, day.label), h('span', { class: 'chip' }, dayDateLabel(variant, di, plan.days.length) || `第 ${di + 1} 段`),
        h('span', { class: 'small muted' }, `${done}/${day.sessions.length} 完成 · 約 ${Math.floor(mins / 60)} 小時 ${mins % 60} 分`)));
    for (const [id, title, desc, m, links] of day.sessions) {
      const cb = h('input', { type: 'checkbox', id: 'plan-' + id, 'aria-label': title });
      cb.checked = !!state.plan[id];
      const row = h('div', { class: 'session' + (cb.checked ? ' done' : '') }, cb,
        h('div', {}, h('label', { class: 's-title', for: 'plan-' + id, html: inlineMath(title) }), desc ? h('div', { class: 's-desc', html: inlineMath(desc) }) : null, sessionLinks(links)),
        h('span', { class: 's-time' }, `${m} min`));
      cb.addEventListener('change', () => { state.plan[id] = cb.checked; row.classList.toggle('done', cb.checked); commit(); });
      block.appendChild(row);
    }
    planBox.appendChild(block);
  });

  const strategy = h('div', { class: 'panel' }, h('h2', {}, '考場策略（60 分鐘、5 題）'),
    h('ul', { class: 'small', style: { margin: 0, paddingLeft: '1.2em' } },
      ...[
        '每題約 11 分鐘，留 5 分鐘檢查；先做最有把握的計數題。',
        '先寫公式，再代數字：method marks 好重要；HE / matching 表格每一欄都要寫。',
        'HE：檢查 $\\sum n_k = MN$、CDF 最後一行 = 1，最後合併相同 $s_k$ 的數量。',
        'Convolution 先 rotate kernel 180°；correlation 唔使。Symmetric kernel 兩者一樣。',
        'DFT：用 $F(1)=(f_0-f_2)-j(f_1-f_3)$，再用 $F(3)=F^*(1)$ 檢查。',
        '認圖題：lowpass = 模糊；highpass = 黑底 edges；band-pass = 灰底波紋；$D_0$ 細 → 更模糊 / highpass 保留更多。',
        '解釋題用英文關鍵句（見「答題金句」），例如 “No. HE may increase the contrast of background noise…”',
        '唔識都要寫：定義、公式、方向性答案都有分。',
      ].map((t) => h('li', { html: inlineMath(t) }))));

  root.append(head, h('div', { class: 'grid-2' }, h('div', { class: 'stack' }, settings, quick), mast), planBox, h('div', { style: { height: '14px' } }), strategy);
}

/* inline math for UI strings */
function inlineMath(s) { return texToHtml(esc(s)); }

/* ---------- notes ---------- */
function renderNotes(lid) {
  return (root) => {
    const L = LECTURES.find((x) => x.id === lid);
    const N = DATA.notes[lid];
    const st = lectureStats(lid);
    const tools = h('div', { class: 'chapter-tools' },
      h('button', { class: 'btn primary sm', type: 'button', onclick: () => openQuiz({ mode: 'lecture', l: L.n }) }, '本章測驗'),
      h('button', { class: 'btn sm', type: 'button', onclick: () => openCards({ l: L.n }) }, '本章閃卡'),
      ...(DRILLS_BY_L[L.n] || []).map((d) => h('button', { class: 'btn sm', type: 'button', onclick: () => openDrill(d.id) }, d.short + ' 操練')));
    const pre = renderPretest(L.n);
    const notes = h('article', { class: 'notes', html: N.html });
    // bind checklist
    $$('input[data-check]', notes).forEach((cb) => {
      cb.checked = !!state.checks[cb.dataset.check];
      cb.addEventListener('change', () => { state.checks[cb.dataset.check] = cb.checked; commit(); });
    });
    $$('.demo[data-demo]', notes).forEach((el) => mountDemo(el, el.dataset.demo));
    const end = h('div', { class: 'panel', style: { marginTop: '28px' } },
      h('h2', {}, '讀完？即刻做 retrieval'),
      h('p', { class: 'small muted' }, '研究顯示：讀完即刻測驗（有 feedback）比再讀一次有效得多。'),
      h('div', { class: 'row' },
        h('button', { class: 'btn primary', type: 'button', onclick: () => openQuiz({ mode: 'lecture', l: L.n }) }, `L${L.n} 測驗`),
        h('button', { class: 'btn', type: 'button', onclick: () => openCards({ l: L.n }) }, `L${L.n} 閃卡`)));
    const idx = LECTURES.indexOf(L);
    const prevL = LECTURES[idx - 1], nextL = LECTURES[idx + 1];
    const chapNav = h('nav', { class: 'chapter-nav', 'aria-label': '上一章 / 下一章' },
      prevL ? h('button', { class: 'btn prev', type: 'button', onclick: () => go(prevL.id) }, h('span', {}, h('small', {}, '← 上一章'), `${prevL.id} ${prevL.zh}`)) : null,
      nextL ? h('button', { class: 'btn next', type: 'button', onclick: () => go(nextL.id) }, h('span', {}, h('small', {}, '下一章 →'), `${nextL.id} ${nextL.zh}`)) : null);
    const toc = h('nav', { class: 'toc', 'aria-label': '本章目錄' }, h('h4', {}, '本章目錄'),
      ...N.toc.map((t) => h('a', { href: '#' + t.id, onclick: (e) => { e.preventDefault(); const el = document.getElementById(t.id); if (el) el.scrollIntoView({ block: 'start' }); } }, t.text)));
    const head = h('div', { class: 'page-head' },
      h('div', { class: 'eyebrow' }, h('span', {}, `${L.id} · ${'★'.repeat(L.stars)}${'☆'.repeat(3 - L.stars)} · 約 ${L.mins} 分鐘`), bitsBar(st.mastery, st.attempted)));
    root.append(h('div', { class: 'content-grid' }, h('div', {}, head, tools, pre, notes, end, chapNav), toc));
  };
}

function renderPretest(n) {
  const qs = DATA.quiz.filter((q) => q.l === n && q.pre);
  if (!qs.length) return null;
  const box = h('section', { class: 'pretest', 'aria-label': 'Pretest' },
    h('h3', {}, '先試 3 題（pretest）'),
    h('p', { class: 'small muted', style: { margin: '2px 0 0' } }, '未讀都照答——答錯都冇問題，先試會令之後讀得更入腦。'));
  qs.forEach((q, i) => box.appendChild(h('div', { class: 'pre-q' }, renderQuestion(q, { compact: true, index: i + 1, source: 'pre' }))));
  return box;
}

/* ---------- formulas (blurt) ---------- */
function renderFormulas(root) {
  const sheet = h('div', { class: 'notes formula-sheet', html: DATA.formulas });
  let items = $$('li', sheet);
  items.forEach((li, i) => {
    li.dataset.fid = 'f' + i;
    li.addEventListener('click', () => {
      if (!root.classList.contains('blurt-on') || li.classList.contains('shown')) return;
      li.classList.add('shown');
      const mark = h('span', { class: 'row', style: { display: 'inline-flex', gap: '4px', marginLeft: '8px' } },
        h('button', { class: 'btn sm ok', type: 'button', onclick: (e) => { e.stopPropagation(); state.blurt[li.dataset.fid] = 1; commit(); mark.remove(); updateScore(); } }, '我寫到'),
        h('button', { class: 'btn sm bad', type: 'button', onclick: (e) => { e.stopPropagation(); state.blurt[li.dataset.fid] = 0; commit(); mark.remove(); updateScore(); } }, '未寫到'));
      li.appendChild(mark);
    });
  });
  const score = h('span', { class: 'chip' });
  const updateScore = () => {
    const vals = items.map((li) => state.blurt[li.dataset.fid]);
    const done = vals.filter((v) => v !== undefined).length;
    const ok = vals.filter((v) => v === 1).length;
    score.textContent = `默寫紀錄：${ok}/${done} 寫到（共 ${items.length} 條）`;
  };
  updateScore();
  const toggle = h('button', { class: 'btn primary', type: 'button' }, '開始默寫模式');
  toggle.addEventListener('click', () => {
    const on = !root.classList.contains('blurt-on');
    root.classList.toggle('blurt-on', on);
    items.forEach((li) => { li.classList.remove('shown'); const m = li.querySelector('.row'); if (m) m.remove(); });
    toggle.textContent = on ? '結束默寫模式' : '開始默寫模式';
  });
  const pad = h('textarea', { id: 'blurt-pad', placeholder: '喺度（或者白紙）寫低你記得的所有公式，寫完先撳上面每一條對答案…', 'aria-label': '默寫草稿' });
  root.append(
    h('div', { class: 'page-head narrow' }, h('div', { class: 'eyebrow' }, 'Formula sheet · blurting'), h('h1', {}, '公式總表 / 默寫'),
      h('p', { class: 'lede' }, '閉卷考試要背公式。默寫模式會遮住全部公式：先自己寫，再逐條撳開對答案，並標記「寫到 / 未寫到」。')),
    h('div', { class: 'narrow' }, h('div', { class: 'row', style: { marginBottom: '12px' } }, toggle, score), pad, sheet));
}

/* ---------- phrases ---------- */
function renderPhrases(root) {
  const list = DATA.cards.filter((c) => c.tag === 'phrase');
  const opens = DATA.quiz.filter((q) => q.type === 'open');
  const wrap = h('div', { class: 'narrow' });
  const cover = h('button', { class: 'btn primary', type: 'button' }, '遮住英文（自測）');
  cover.addEventListener('click', () => {
    const on = !wrap.classList.contains('cover');
    wrap.classList.toggle('cover', on);
    $$('.en', wrap).forEach((e) => e.classList.remove('shown'));
    cover.textContent = on ? '顯示全部英文' : '遮住英文（自測）';
  });
  wrap.append(h('div', { class: 'row', style: { marginBottom: '12px' } }, cover, h('button', { class: 'btn', type: 'button', onclick: () => openCards({ tag: 'phrase' }) }, '用閃卡模式練')));
  const mk = (zh, en, l) => {
    const enEl = h('div', { class: 'en', html: en });
    enEl.addEventListener('click', () => enEl.classList.add('shown'));
    return h('div', { class: 'phrase' }, h('div', { class: 'zh' }, h('span', { class: 'chip', style: { marginRight: '8px' } }, 'L' + l), h('span', { html: zh })), enEl);
  };
  for (const n of [1, 2, 3, 4, 5]) {
    const items = list.filter((c) => c.l === n);
    const oq = opens.filter((q) => q.l === n);
    if (!items.length && !oq.length) continue;
    wrap.appendChild(h('h2', { style: { margin: '22px 0 8px', fontSize: '1.15rem' } }, `L${n} ${LECTURES[n - 1].zh}`));
    items.forEach((c) => wrap.appendChild(mk(c.f, c.b, n)));
    oq.forEach((q) => wrap.appendChild(mk(q.q, q.a, n)));
  }
  root.append(h('div', { class: 'page-head narrow' }, h('div', { class: 'eyebrow' }, 'Exam-ready English'), h('h1', {}, '答題金句'),
    h('p', { class: 'lede' }, '解釋題直接用呢啲英文句子作答。自測：遮住英文，睇住中文提示講出答案，再撳開核對。')), wrap);
}

/* ---------- papers ---------- */
function timerWidget(mins = 60) {
  let left = mins * 60, tId = null;
  const disp = h('span', { class: 'big tnum', style: { fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 700 } });
  const show = () => { const m = Math.floor(left / 60), s = left % 60; disp.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`; };
  show();
  const start = h('button', { class: 'btn primary sm', type: 'button' }, '開始計時');
  let panel;
  start.addEventListener('click', () => {
    if (tId) { clearInterval(tId); tId = null; start.textContent = '繼續'; panel.classList.remove('running'); return; }
    start.textContent = '暫停'; panel.classList.add('running');
    tId = setInterval(() => { left = Math.max(0, left - 1); show(); if (!left) { clearInterval(tId); tId = null; panel.classList.remove('running'); toast('時間到！停筆對答案。'); } }, 1000);
  });
  const reset = h('button', { class: 'btn sm', type: 'button', onclick: () => { clearInterval(tId); tId = null; left = mins * 60; show(); start.textContent = '開始計時'; panel.classList.remove('running'); } }, '重設');
  panel = h('div', { class: 'panel row timer-panel', style: { justifyContent: 'space-between', marginBottom: '16px' } },
    h('div', { class: 'row' }, disp, h('span', { class: 'small muted' }, `${mins} 分鐘 · 閉卷 · 可用計數機`)), h('div', { class: 'row' }, start, reset));
  return panel;
}
function renderPaper(key, eyebrow, timed) {
  return (root) => {
    if (!DATA[key]) {
      root.append(h('div', { class: 'page-head narrow' }, h('div', { class: 'eyebrow' }, eyebrow), h('h1', {}, key === 'pastpaper' ? '2022 真題' : 'Assignment 1')),
        h('div', { class: 'panel narrow' },
          h('p', {}, '公開版本冇收錄呢一部分：2022 試卷標明「Academic use within HKUST only」，而 Assignment 1 係今個學期的功課，兩樣都唔適合放上公開網站。'),
          h('p', { class: 'small muted' }, '用「2026 模擬卷」（原創、同樣 60 分鐘格式）同「計數操練」代替。'),
          h('div', { class: 'row' }, link('2026 模擬卷', 'mock', 'btn primary'), link('計數操練', 'drills', 'btn'))));
      return;
    }
    const art = h('article', { class: 'notes', html: DATA[key].html });
    $$('img', art).forEach((im) => im.classList.add('paper-img'));
    const toc = h('nav', { class: 'toc', 'aria-label': '題目' }, h('h4', {}, '題目'),
      ...DATA[key].toc.map((t) => h('a', { href: '#' + t.id, onclick: (e) => { e.preventDefault(); const el = document.getElementById(t.id); if (el) el.scrollIntoView({ block: 'start' }); } }, t.text)));
    const openAll = h('button', { class: 'btn sm', type: 'button', onclick: () => $$('details.answer', art).forEach((d) => { d.open = !d.open; }) }, '展開 / 收埋全部答案');
    root.append(h('div', { class: 'content-grid' }, h('div', {}, h('div', { class: 'eyebrow' }, eyebrow), timed ? timerWidget(60) : null, h('div', { class: 'row', style: { marginBottom: '6px' } }, openAll), art), toc));
  };
}

/* ---------- labs page ---------- */
function renderLabs(root) {
  root.append(h('div', { class: 'page-head narrow' }, h('div', { class: 'eyebrow' }, 'Interactive labs'), h('h1', {}, '互動實驗'),
    h('p', { class: 'lede' }, '自己郁參數睇結果（dual coding）：每個實驗都對應考試常見題型。圖像全部由瀏覽器即時生成同計算。')));
  const list = [['paths', 'L2'], ['transform', 'L3'], ['he', 'L3'], ['bitplane', 'L3'], ['conv', 'L4'], ['spatial', 'L4'], ['dft4', 'L5'], ['phase', 'L5'], ['profiles', 'L5'], ['freqlab', 'L5']];
  const wrap = h('div', { class: 'narrow' });
  list.forEach(([d]) => { const el = h('div', { class: 'demo', 'data-demo': d }); wrap.appendChild(el); mountDemo(el, d); });
  root.appendChild(wrap);
}

function renderMethod(root) {
  root.append(h('div', { class: 'page-head narrow' }, h('div', { class: 'eyebrow' }, 'Evidence-based study'), h('h1', {}, '學習方法'),
    h('p', { class: 'lede' }, '點解呢個網站要你「先答後睇」：每個設計都有研究支持。')),
  h('article', { class: 'notes narrow', html: DATA.method }));
}
