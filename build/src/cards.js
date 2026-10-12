/* ===================== flashcards (Leitner boxes, crash-mode intervals) ===================== */
const BOX_MS = { 1: 0, 2: 20 * 60e3, 3: 2 * 3600e3, 4: 8 * 3600e3, 5: 20 * 3600e3 };
const TAGS = { def: '定義', formula: '公式', compare: '比較', phrase: '金句', calc: '計數' };
function cardState(id) { return state.cards[id] || null; }
function isDue(c) { const s = cardState(c.id); return !s || s.due <= now(); }
function dueCards(list) { return list.filter(isDue); }
function gradeCard(c, g) {
  const s = Object.assign({ b: 1, n: 0, lapses: 0 }, cardState(c.id) || {});
  if (g === 0) { s.b = 1; s.lapses += 1; }
  else if (g === 2) { s.b = Math.min(5, s.b + 1); }
  s.n += 1; s.last = now();
  s.due = now() + (g === 1 ? 10 * 60e3 : BOX_MS[s.b]);
  state.cards[c.id] = s; commit();
}

let cardSession = null;
function renderCards(root) {
  const p = presets.cards; presets.cards = null;
  root.append(h('div', { class: 'page-head narrow' }, h('div', { class: 'eyebrow' }, 'Leitner flashcards'), h('h1', {}, '閃卡'),
    h('p', { class: 'lede' }, '先喺心入面（或者寫低）講出答案，再翻卡。答錯 → 返 Box 1、本輪會再出；答啱 → 升一個 box（間隔：Box 2 = 20 分鐘、3 = 2 小時、4 = 8 小時、5 = 20 小時）。')));
  const body = h('div', { class: 'narrow' });
  root.appendChild(body);
  if (p) startCards(body, p); else cardsHome(body);
}

function deckFilter(p) {
  return DATA.cards.filter((c) => (!p.l || c.l === p.l) && (!p.tag || c.tag === p.tag));
}

function cardsHome(body) {
  body.innerHTML = '';
  const boxCounts = [0, 0, 0, 0, 0, 0];
  DATA.cards.forEach((c) => { const s = cardState(c.id); boxCounts[s ? s.b : 0] += 1; });
  const pills = h('div', { class: 'box-pills' }, h('span', { class: 'box-pill' }, `未學 ${boxCounts[0]}`), ...[1, 2, 3, 4, 5].map((b) => h('span', { class: 'box-pill' }, `Box ${b}: ${boxCounts[b]}`)));
  const allDue = dueCards(DATA.cards).length;
  const decks = [{ name: '全部', p: {} }, ...LECTURES.map((L) => ({ name: `${L.id} ${L.zh}`, p: { l: L.n } })), ...Object.entries(TAGS).map(([k, v]) => ({ name: `只睇「${v}」`, p: { tag: k } }))];
  const list = h('div', { class: 'deck-list' }, ...decks.map((d) => {
    const cs = deckFilter(d.p);
    const due = dueCards(cs).length;
    return h('div', { class: 'deck' }, h('span', { class: 'name' }, d.name), h('span', { class: 'meta' }, `${cs.length} 張 · ${due} 張到期`),
      h('button', { class: 'btn sm' + (due ? ' primary' : ''), type: 'button', onclick: () => startCards(body, d.p) }, due ? '開始' : '提早溫'));
  }));
  body.append(h('div', { class: 'panel' }, h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('h2', { style: { margin: 0 } }, `${allDue} 張到期`), pills)),
    h('div', { class: 'panel' }, list));
}

function startCards(body, p) {
  const pool = deckFilter(p);
  let due = shuffle(dueCards(pool));
  // new cards in lecture order after due reviews
  const reviews = due.filter((c) => cardState(c.id));
  const fresh = due.filter((c) => !cardState(c.id)).sort((a, b) => a.id.localeCompare(b.id));
  let queue = reviews.concat(fresh).slice(0, 25);
  if (!queue.length) {
    // nothing due: offer early review of the least-known cards
    queue = pool.slice().sort((a, b) => ((cardState(a.id) || {}).b || 0) - ((cardState(b.id) || {}).b || 0)).slice(0, 15);
    toast('冇到期閃卡：而家提早溫最弱的 15 張');
  }
  cardSession = { p, queue: queue.map((c) => c.id), seen: 0, again: new Set(), stats: { 0: 0, 1: 0, 2: 0 } };
  showCard(body);
}

function showCard(body) {
  const S = cardSession;
  body.innerHTML = '';
  if (!S.queue.length) {
    body.append(h('div', { class: 'panel' }, h('h2', {}, '本輪完成'),
      h('p', {}, `記得 ${S.stats[2]} · 勉強 ${S.stats[1]} · 唔記得 ${S.stats[0]}`),
      h('p', { class: 'small muted' }, '隔一段時間再嚟，到期的卡會自動出現（spacing）。'),
      h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', onclick: () => cardsHome(body) }, '返閃卡主頁'), h('button', { class: 'btn', type: 'button', onclick: () => go('plan') }, '返今日計劃'))));
    return;
  }
  const id = S.queue.shift();
  const c = DATA.cards.find((x) => x.id === id);
  const s = cardState(id);
  const back = h('div', { class: 'fc-back', html: c.b, hidden: true });
  const draft = h('textarea', { placeholder: '（可選）寫低你的答案，寫完先翻卡', 'aria-label': '你的答案', style: { minHeight: '64px' } });
  const flip = h('button', { class: 'btn primary', type: 'button' }, '翻卡', h('span', { class: 'kbd-hint' }, '（空白鍵）'));
  const grades = h('div', { class: 'row grades', hidden: true },
    h('button', { class: 'btn bad', type: 'button', onclick: () => grade(0) }, '唔記得', h('span', { class: 'kbd-hint' }, '（1）')),
    h('button', { class: 'btn amber', type: 'button', onclick: () => grade(1) }, '勉強', h('span', { class: 'kbd-hint' }, '（2）')),
    h('button', { class: 'btn ok', type: 'button', onclick: () => grade(2) }, '記得', h('span', { class: 'kbd-hint' }, '（3）')));
  const tapHint = h('span', { class: 'small muted', style: { marginLeft: 'auto' } }, '撳卡面都可以翻');
  const doFlip = () => { if (!back.hidden) return; back.hidden = false; flip.hidden = true; grades.hidden = false; tapHint.textContent = ''; scrollNearest(grades); };
  flip.addEventListener('click', doFlip);
  const grade = (g) => {
    gradeCard(c, g);
    S.stats[g] += 1; S.seen += 1;
    if (g === 0 && !S.again.has(id)) { S.again.add(id); S.queue.splice(Math.min(3, S.queue.length), 0, id); }
    document.removeEventListener('keydown', onKey);
    showCard(body);
    ensureTop(body);
  };
  const onKey = (e) => {
    if (!body.isConnected) { document.removeEventListener('keydown', onKey); return; }
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === ' ' && back.hidden) { e.preventDefault(); doFlip(); }
    else if (!back.hidden && ['1', '2', '3'].includes(e.key)) { e.preventDefault(); grade(+e.key - 1); }
  };
  document.addEventListener('keydown', onKey);
  const left = S.queue.length;
  body.append(
    h('div', { class: 'row', style: { justifyContent: 'space-between', marginBottom: '10px' } },
      h('span', { class: 'small muted' }, `尚餘 ${left + 1} 張`),
      h('button', { class: 'btn sm ghost', type: 'button', onclick: () => { document.removeEventListener('keydown', onKey); cardsHome(body); } }, '結束')),
    h('div', { class: 'fc', onclick: (e) => { if (back.hidden && !e.target.closest('textarea, button, a, input')) doFlip(); } },
      h('div', { class: 'q-meta' }, h('span', { class: 'chip accent' }, 'L' + c.l), h('span', { class: 'chip' }, TAGS[c.tag] || c.tag), h('span', {}, s ? `Box ${s.b}` : '新卡'), tapHint),
      h('div', { class: 'fc-front', html: c.f }), draft, back, h('div', { class: 'row fc-actions' }, flip, grades)));
}
