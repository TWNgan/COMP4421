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
  '3h': {
    name: '🔥 3 小時零基礎保底 60%（180 分鐘極限通關）',
    days: [
      { label: '180 分鐘高回報搶分路線（10 個必考套路 → 目標 60–75%）', sessions: [
        ['c3a', 'Block 1 (0:00–0:35) · L6 濾波器 + Inverse / Wiener', '讀速成手冊套路 1–2（$Q>0$ 去 Pepper、Adaptive Median、$S_g=|H|^2S_f+S_n$），即做 Restoration + Wiener 各 1 題。', 35, [A.view('cram3h', '🔥 速成手冊'), A.drill('restoration', 'Restoration 操練'), A.drill('wiener', 'Wiener 操練')]],
        ['c3b', 'Block 2 (0:35–1:10) · L8 Entropy / Huffman + Delta Modulation', '讀套路 3–4（$\\hat{H}$、Huffman prefix-free、DM 表 + Slope overload / Granular noise），即做 Entropy + DM 各 1 題。', 35, [A.view('cram3h', '🔥 速成手冊'), A.drill('huffman', 'Entropy/CR 操練'), A.drill('dm', 'DM 操練')]],
        ['c3c', 'Block 3 (1:10–1:40) · L9 形態學 + L10 Otsu / Canny / Ncut', '讀套路 5–6（非對稱 SE、Hole filling $\\cap I^c$、Top-Hat、Otsu 3 行證明 + 手計、Canny 4 步），即做 Otsu 1 題。', 30, [A.view('cram3h', '🔥 速成手冊'), A.drill('otsu', 'Otsu 操練'), A.quiz(9), A.quiz(10)]],
        ['c3d', 'Block 4 (1:40–2:10) · L7 RGB→HSI + L11–L13 必執公式', '讀套路 7–9（$B>G \\Rightarrow 360^\\circ-\\theta$、MI 多模態、PCA MSE、SIFT 26/0.03/10/128、Min-Dist/CNN），各做 1 題。', 30, [A.view('cram3h', '🔥 速成手冊'), A.drill('hsi', 'RGB→HSI'), A.drill('pca', 'PCA/Euler'), A.drill('cnn', 'Classifier/CNN')]],
        ['c3e', 'Block 5 (2:10–2:35) · L3–L5 高頻期中套路（HE / Conv / 4-pt DFT）', '讀套路 10（HE 合併表、Conv rotate 180°、4-pt DFT 快捷式、Phase swap、Ringing），即做 HE + DFT 各 1 題。', 25, [A.view('cram3h', '🔥 速成手冊'), A.drill('he', 'HE 操練'), A.drill('dft4', 'DFT 操練')]],
        ['c3f', 'Block 6 (2:35–3:00) · 25 分鐘鎖分（混合測驗 15 題 + 金句 + 公式默寫）', '訓練「一見題目即認套路」，遮住默寫 10 條核心公式 + 背 12 句英文滿分句！', 25, [A.mixed('全卷混合測驗'), A.phrases('答題金句'), A.view('formulas', '公式默寫')]],
      ] },
    ],
  },
  '1': {
    name: '24 小時極限搶分（1 日衝刺）',
    days: [
      { label: '第一段：Tier 1 必考大題（L6・L8・L9・L10）', sessions: [
        ['p1a', 'L6 影像復原：Mean / Contraharmonic / Adaptive Median + Wiener', '先讀 L6 核心公式（$Q>0$ 去 pepper、$Q<0$ 去 salt、$S_g=|H|^2S_f+S_n$），再做 2 題操練。', 45, [A.notes('L6'), A.drill('restoration', 'Restoration 操練'), A.drill('wiener', 'Wiener 操練'), A.quiz(6)]],
        ['p1b', 'L8 影像壓縮：Entropy / Huffman + Delta Modulation', 'A3 佔 50 分！練熟 $\\hat{H}$、Huffman 樹、DM 表同 Slope overload / Granular noise。', 45, [A.notes('L8'), A.drill('huffman', 'Entropy/CR 操練'), A.drill('dm', 'DM 操練'), A.quiz(8)]],
        ['p1c', 'L9 形態學：非對稱 SE Erosion / Dilation / Opening / Closing', '手畫非對稱 SE、記熟 Duality、Hole filling ($\\cap I^c$)、Top-Hat ($f - f\\circ b$)。', 40, [A.notes('L9'), A.quiz(9), A.cards(9)]],
        ['p1d', 'L10 影像分割：Otsu 推導與計算 + Canny + Quadtree + Ncut', '必背 Otsu $\\sigma_B^2 = P_1P_2(m_1-m_2)^2$、Canny 4 步、Normalized Cut 原因。', 45, [A.notes('L10'), A.drill('otsu', 'Otsu 操練'), A.quiz(10)]],
      ] },
      { label: '第二段：Tier 2 高性價比執分（L7・L11–L13）+ L3–L5 快溫', sessions: [
        ['p1e', 'L7 彩色處理：RGB → HSI 轉換 + HSI 分割與 HE', '注意 $B>G \\Rightarrow 360^\\circ-\\theta$ 同 RGB 等比例縮放性質！', 30, [A.notes('L7'), A.drill('hsi', 'RGB→HSI 操練'), A.quiz(7)]],
        ['p1f', 'L11 配準 + L12 特徵提取（MI / Euler / GLCM / PCA / SIFT）', '記熟 SSD/SAD/CC/MI、PCA $\\text{MSE}=\\sum_{j=k+1}^n\\lambda_j$、SIFT 4 步 (26, 0.03, 10, 128)。', 40, [A.notes('L11'), A.notes('L12'), A.drill('pca', 'PCA/Euler 操練'), A.quiz(11), A.quiz(12)]],
        ['p1g', 'L13 影像分類：Min-Distance 邊界 / Perceptron / CNN', '秒計 $d_1-d_2=0$、Perceptron 3 規則 + XOR、CNN 尺寸公式與 Overfitting 兩招。', 35, [A.notes('L13'), A.drill('cnn', 'Classifier/CNN 操練'), A.quiz(13)]],
        ['p1h', 'L2–L5 期中核心極速重溫（HE・Conv・4-pt DFT・Filters）', '快速重溫 HE、Convolution rotate 180°、4-pt DFT、Phase swap、Butterworth。', 45, [A.drill('he', 'HE 操練'), A.drill('conv', 'Conv 操練'), A.drill('dft4', 'DFT 操練'), A.drill('hval', 'H 值操練')]],
        ['p1i', '2026 Final 模擬卷（計時 90 分鐘 · Closed Book）', '全程閉卷帶計數機做晒 6 大題，做完即對答案改錯！', 90, [A.view('mock', 'Final 模擬卷')]],
        ['p1j', '全卷混合測驗 + 高信心錯題 + 瞓前閃卡', '唔好通頂！瞓覺係最強記憶鞏固。', 30, [A.mixed(), A.wrong(), A.cards(null, '閃卡')]],
      ] },
      { label: 'Dec 8 考前當朝（08:45 到達 Rm 5404）', sessions: [
        ['p1k', 'L1–L13 公式總表遮住默寫', '白紙默寫高頻公式（Otsu、Wiener、HSI、DM、PCA、SIFT、DFT）。', 20, [A.view('formulas', '公式總表')]],
        ['p1l', '到期閃卡 + Exam-ready English 答題金句', '只溫錯題同英文關鍵字，保持清醒入考場！', 15, [A.cards(null, '閃卡'), A.phrases()]],
      ] },
    ],
  },
  '2': {
    name: '2 日完整衝刺（L6–L13 + L1–L5）',
    days: [
      { label: '第 1 日：L6–L10 核心重災區 + A2/A3', sessions: [
        ['p2a', '熱身：24 小時搶分攻略 + L6 影像復原', '讀 L6 + 操練 Restoration & Wiener + 測驗。', 60, [A.view('method', '搶分攻略'), A.notes('L6'), A.drill('restoration', 'Restoration'), A.drill('wiener', 'Wiener'), A.quiz(6)]],
        ['p2b', 'L7 彩色影像處理（RGB→HSI・CMYK・HSI HE/Seg）', '操練 RGB→HSI 至零失誤。', 40, [A.notes('L7'), A.drill('hsi', 'RGB→HSI'), A.quiz(7), A.cards(7)]],
        ['p2c', 'L8 影像壓縮（Entropy・Huffman・Delta Modulation）', '練熟 Huffman + DM 表 + 兩大失真。', 55, [A.notes('L8'), A.drill('huffman', 'Entropy/CR'), A.drill('dm', 'DM 操練'), A.quiz(8)]],
        ['p2d', 'L9 形態學（Binary + Grayscale）', '重做 A3-P2 非對稱 SE + 記熟 4 條二值 & 3 條灰階公式。', 50, [A.notes('L9'), A.quiz(9), A.cards(9)]],
        ['p2e', 'L10 影像分割（Canny・Otsu・Quadtree・Ncut）', '手證 Otsu $\\sigma_B^2$ + 練 Otsu 操練。', 55, [A.notes('L10'), A.drill('otsu', 'Otsu 操練'), A.quiz(10)]],
        ['p2f', '晚上：重做 Assignment 2 & 3（唔睇答案）', '驗證今日學嘅全部考點。', 45, [A.view('assignment', 'Assignments 1–3'), A.cards(null, '閃卡')]],
      ] },
      { label: '第 2 日：L11–L13 + L1–L5 重溫 + 90 分鐘模擬卷', sessions: [
        ['p2g', 'L11 配準 + L12 特徵提取（MI・GLCM・PCA・SIFT）', '', 60, [A.notes('L11'), A.notes('L12'), A.drill('pca', 'PCA/Euler'), A.quiz(11), A.quiz(12)]],
        ['p2h', 'L13 影像分類與深度學習（Min-Dist・Perceptron・CNN）', '', 45, [A.notes('L13'), A.drill('cnn', 'Classifier/CNN'), A.quiz(13)]],
        ['p2i', 'L1–L5 期中重溫（HE・Conv・DFT・Filters・Paths）', '', 60, [A.drill('he', 'HE'), A.drill('conv', 'Conv'), A.drill('dft4', 'DFT'), A.drill('path', 'Path')]],
        ['p2j', '2026 Final 模擬卷（計時 90 分鐘）', '', 90, [A.view('mock', 'Final 模擬卷')]],
        ['p2k', '全卷混合測驗 + 高信心錯題 + 閃卡', '', 35, [A.mixed(), A.wrong(), A.cards(null, '閃卡')]],
      ] },
      { label: 'Dec 8 考前當朝', sessions: [
        ['p2z', '公式默寫（L1–L13 全部）+ 答題金句', '', 30, [A.view('formulas', '公式總表'), A.phrases()]],
      ] },
    ],
  },
  '3': {
    name: '3 日全面複習（全學期 L1–L13）',
    days: [
      { label: '第 1 日：L1–L5 穩固基礎', sessions: [
        ['p3a', 'L1–L2 基礎 + Path / Distance 操練', '', 45, [A.notes('L1'), A.notes('L2'), A.drill('path', 'Path'), A.quiz(2)]],
        ['p3b', 'L3 強度轉換・HE・Matching・Affine', '', 60, [A.notes('L3'), A.drill('he', 'HE'), A.drill('spec', 'Matching'), A.drill('affine', 'Affine')]],
        ['p3c', 'L4 空間濾波 + L5 頻域濾波', '', 75, [A.notes('L4'), A.notes('L5'), A.drill('conv', 'Conv'), A.drill('dft4', 'DFT'), A.drill('hval', 'H 值')]],
        ['p3d', '2022 真題 + A1 重溫', '', 60, [A.view('pastpaper', '2022 真題'), A.view('assignment', 'Assignments 1–3')]],
      ] },
      { label: '第 2 日：L6–L9 深度攻克', sessions: [
        ['p3e', 'L6 影像復原 + L7 彩色影像處理', '', 80, [A.notes('L6'), A.notes('L7'), A.drill('restoration', 'Restoration'), A.drill('wiener', 'Wiener'), A.drill('hsi', 'RGB→HSI')]],
        ['p3f', 'L8 影像壓縮 + L9 形態學', '', 80, [A.notes('L8'), A.notes('L9'), A.drill('huffman', 'Entropy/CR'), A.drill('dm', 'DM'), A.quiz(8), A.quiz(9)]],
      ] },
      { label: '第 3 日：L10–L13 + 90 分鐘 Final 模擬卷', sessions: [
        ['p3g', 'L10 影像分割 + L11 影像配準', '', 70, [A.notes('L10'), A.notes('L11'), A.drill('otsu', 'Otsu'), A.quiz(10), A.quiz(11)]],
        ['p3h', 'L12 特徵提取 + L13 影像分類與深度學習', '', 70, [A.notes('L12'), A.notes('L13'), A.drill('pca', 'PCA/Euler'), A.drill('cnn', 'Classifier/CNN')]],
        ['p3i', '2026 Final 模擬卷（計時 90 分鐘）+ 混合測驗', '', 110, [A.view('mock', 'Final 模擬卷'), A.mixed(), A.wrong()]],
      ] },
      { label: 'Dec 8 考前當朝', sessions: [
        ['p3z', '公式默寫 + 閃卡 + 答題金句', '', 35, [A.view('formulas', '公式總表'), A.cards(null, '閃卡'), A.phrases()]],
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
    h('div', { class: 'eyebrow' }, 'Final exam sprint · L1 → L13 · Dec 8, 09:00–10:30 · Rm 5404 (Closed Book)'),
    h('h1', {}, 'COMP4421 Final 極速搶分'),
    h('p', { class: 'lede' }, '全學期 L1–L13 閉卷考試（可帶計數機）：按 80/20 法則先搶最高分嘅 Tier 1 必考計算大題（Restoration、Huffman/DM、Morphology、Otsu、HSI、HE/DFT），每節即學即練，進度自動儲存。'));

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
  [['3h', '🔥 3小時保底60%'], ['auto', '自動'], ['1', '1日衝刺'], ['2', '2日計劃'], ['3', '3日計劃']].forEach(([k, lbl]) => {
    seg.appendChild(h('button', { type: 'button', 'aria-pressed': String(state.planVariant === k), onclick: () => { state.planVariant = k; commit(); VIEWS.plan.rendered = false; go('plan'); } }, lbl));
  });
  const settings = h('div', { class: 'panel' },
    h('div', { class: 'row', style: { justifyContent: 'space-between', alignItems: 'flex-start' } },
      cd,
      h('div', { class: 'stack', style: { gap: '8px' } },
        h('label', { class: 'small muted', for: 'exam-dt' }, '考試日期時間（Dec 8, 09:00–10:30 · Rm 5404）'), dt)),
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
  const lastNames = Object.fromEntries([
    ...LECTURES.map((L) => [L.id, `${L.id} 筆記`]),
    ['cram3h', '🔥 3小時保底60%'], ['drills', '計數操練'], ['quiz', '測驗'], ['cards', '閃卡'], ['labs', '互動實驗'],
    ['pastpaper', '2022 真題'], ['assignment', 'Assignments 1–3'], ['mock', 'Final 模擬卷'],
    ['formulas', '公式總表'], ['phrases', '答題金句'], ['method', '搶分攻略'],
  ]);
  const due = dueCards(DATA.cards).length;
  const hcCount = Object.keys(state.hc || {}).filter((k) => state.hc[k]).length;
  const quick = h('div', { class: 'panel' }, h('h2', {}, '快捷'),
    h('div', { class: 'row' },
      h('button', { class: 'btn primary', type: 'button', onclick: () => go('cram3h') }, '🔥 3 小時保底 60% 手冊'),
      last && lastNames[last] ? h('button', { class: 'btn', type: 'button', onclick: () => { const r = NOTE_VIEWS.includes(last) ? readPos()[last] : null; go(last, r && r.id ? r.id : undefined); } }, `繼續上次：${lastNames[last]}`) : null,
      h('button', { class: 'btn', type: 'button', onclick: () => openCards({}) }, `閃卡（${due} 張到期）`),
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

  const strategy = h('div', { class: 'panel' }, h('h2', {}, '考場策略（Dec 8 · 90 分鐘 · Rm 5404 · Closed Book）'),
    h('ul', { class: 'small', style: { margin: 0, paddingLeft: '1.2em' } },
      ...[
        '08:45 提早 15 分鐘到 Rm 5404（Lift 17–18），帶齊科學計數機（確認識撳 $\\log_2 x = \\ln x / \\ln 2$ 同 $\\arccos$ DEG 模式）。',
        '先做最有把握嘅計算大題（Huffman、Delta Modulation、Otsu、RGB→HSI、Mean/Adaptive Median、HE），每題寫齊公式同中間表攞足 method marks！',
        'L6 防錯：Contraharmonic $Q>0$ 去 Pepper（P 對 P）、$Q<0$ 去 Salt；Mixed S&P 用 Median；Wiener $K=0$ 退化為 Inverse。',
        'L7 防錯：RGB→HSI 計完 $\\theta$ 必 check $B > G$（要 $360^\\circ - \\theta$）；等比例縮放 RGB 唔變 $H, S$，只變 $I$。',
        'L8 防錯：Huffman 必滿足 $L_{\\text{avg}} \\ge \\hat{H}$；DM 預測用重建值 $\\dot{f}(n-1)$；急升滯後＝Slope overload（$\\zeta$ 太細），平緩震盪＝Granular noise（$\\zeta$ 太大）。',
        'L9 防錯：非對稱 SE 做 Closing 要喺全平面先做 dilation 再 erosion；Hole filling 交 $I^c$，Connected components 交 $I$。',
        'L10–L13 防錯：Otsu 最大化 $\\sigma_B^2 = P_1P_2(m_1-m_2)^2$；Multi-modal 配準必選 Mutual Information；PCA MSE $=$ 被丟棄特徵值之和；CNN 尺寸 $\\lfloor(N-F+2P)/S\\rfloor+1$。',
        '解釋題直接套用「答題金句」英文關鍵字；唔識都要寫定義同公式，千祈唔好留白！',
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
  for (const L of LECTURES) {
    const n = L.n;
    const items = list.filter((c) => c.l === n);
    const oq = opens.filter((q) => q.l === n);
    if (!items.length && !oq.length) continue;
    wrap.appendChild(h('h2', { style: { margin: '22px 0 8px', fontSize: '1.15rem' } }, `L${n} ${L.zh}`));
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
    root.append(h('div', { class: 'content-grid' }, h('div', {}, h('div', { class: 'eyebrow' }, eyebrow), timed ? timerWidget(typeof timed === 'number' ? timed : 60) : null, h('div', { class: 'row', style: { marginBottom: '6px' } }, openAll), art), toc));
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
