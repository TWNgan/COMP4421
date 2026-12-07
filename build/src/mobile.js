/* ===================== phone & touch: tab bar, sheets, reading position, ± key, theme ===================== */
const NOTE_VIEWS = LECTURES.map((L) => L.id);
const HUB_VIEWS = new Set([...NOTE_VIEWS, 'cram3h', 'formulas', 'phrases', 'pastpaper', 'assignment', 'mock', 'labs', 'method']);
const READPOS_KEY = 'comp4421-final-readpos';
const THEME_KEY = 'comp4421-theme';
const ICON = {
  plan: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4M8.6 14.6l2.2 2.2 4.6-4.6"/></svg>',
  notes: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.8 5.6c2.7-1.3 5.4-1.2 8.2.6 2.8-1.8 5.5-1.9 8.2-.6v13.1c-2.7-1.3-5.4-1.2-8.2.6-2.8-1.8-5.5-1.9-8.2-.6z"/><path d="M12 6.2v13.1"/></svg>',
  drills: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8 7.6h8M8.6 12h.8M11.6 12h.8M14.6 12h.8M8.6 15.6h.8M11.6 15.6h.8M14.6 15.6h.8"/></svg>',
  quiz: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="M9.6 9.7a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1.1.8-1.1 1.5v.5M12 16.9v.1"/></svg>',
  cards: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="7.2" width="13" height="13" rx="2"/><path d="M7.6 4.2h11a2 2 0 0 1 2 2v11"/></svg>',
};
const BN = [
  { id: 'plan', label: '今日', act: () => go('plan'), match: (v) => v === 'plan' },
  { id: 'notes', label: '筆記', act: () => openNotesHub(), match: (v) => HUB_VIEWS.has(v) },
  { id: 'drills', label: '計數', act: () => go('drills'), match: (v) => v === 'drills' },
  { id: 'quiz', label: '測驗', act: () => go('quiz'), match: (v) => v === 'quiz' },
  { id: 'cards', label: '閃卡', act: () => go('cards'), match: (v) => v === 'cards' },
];
const isSmall = () => window.innerWidth <= 900;
const smoothOK = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- reading position (per chapter, survives reloads) ---------- */
function readPos() { try { return JSON.parse(localStorage.getItem(READPOS_KEY) || '{}') || {}; } catch (e) { return {}; } }
function headingsIn(view) {
  const root = $('#view-' + view);
  return root ? $$('.notes h2[id], .notes h3[id]', root).filter((el) => !el.closest('.answer-body')) : [];
}
function headingText(el) { return (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 70); }
function currentHeading(view) {
  const hs = headingsIn(view);
  const bar = $('.topbar');
  const limit = (bar ? bar.offsetHeight : 56) + 40;
  let cur = null;
  for (const el of hs) { if (el.getBoundingClientRect().top <= limit) cur = el; else break; }
  return cur;
}
function saveReadPos(view) {
  if (!NOTE_VIEWS.includes(view) || view !== currentView) return;
  const el = currentHeading(view);
  if (!el) return;
  const all = readPos();
  all[view] = { id: el.id, text: headingText(el), t: now() };
  try { localStorage.setItem(READPOS_KEY, JSON.stringify(all)); } catch (e) { /* ignore */ }
}
function lastReading() {
  const rp = readPos();
  return NOTE_VIEWS.map((v) => [v, rp[v]]).filter(([, r]) => r && r.id).sort((a, b) => b[1].t - a[1].t)[0] || null;
}
function showResumePill(view) {
  const root = $('#view-' + view);
  if (!root) return;
  const old = $('.resume-pill', root); if (old) old.remove();
  const r = readPos()[view];
  const hs = headingsIn(view);
  if (!r || !r.id || !hs.length || hs[0].id === r.id || !document.getElementById(r.id)) return;
  const pill = h('button', { class: 'resume-pill', type: 'button' }, h('span', { 'aria-hidden': 'true' }, '↩'),
    h('span', {}, '上次睇到呢度，撳一下繼續', h('small', {}, '§ ' + r.text)));
  pill.addEventListener('click', () => { pill.remove(); const t = document.getElementById(r.id); if (t) t.scrollIntoView({ block: 'start' }); });
  const col = $('.content-grid > div', root);
  if (col) col.insertBefore(pill, col.firstChild);
}

/* ---------- bottom sheet ---------- */
let sheetReturn = null;
function openSheet(title, ...content) {
  const sheet = $('#sheet'), scrim = $('#sheet-scrim');
  sheet.innerHTML = '';
  const close = h('button', { class: 'icon-btn', type: 'button', 'aria-label': '關閉', onclick: closeSheet }, '✕');
  sheet.append(h('div', { class: 'grab', 'aria-hidden': 'true' }), h('div', { class: 'sheet-head' }, h('h2', { id: 'sheet-title' }, title), close), ...content);
  sheetReturn = document.activeElement;
  sheet.hidden = false; scrim.hidden = false;
  document.body.classList.add('sheet-open');
  document.body.classList.remove('chrome-hide');
  const cur = $('.sheet-item.current', sheet);
  sheet.scrollTop = cur ? Math.max(0, cur.offsetTop - sheet.clientHeight / 2) : 0;
  (cur || $('.sheet-item', sheet) || close).focus({ preventScroll: true });
}
function closeSheet() {
  const sheet = $('#sheet');
  if (!sheet || sheet.hidden) return;
  sheet.hidden = true; $('#sheet-scrim').hidden = true;
  document.body.classList.remove('sheet-open');
  if (sheetReturn && sheetReturn.isConnected && sheetReturn.focus) { try { sheetReturn.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  sheetReturn = null;
}
function sheetBtn(cls, onclick, ...kids) { return h('button', { class: 'sheet-item' + (cls ? ' ' + cls : ''), type: 'button', onclick: () => { closeSheet(); onclick(); } }, ...kids); }

function openNotesHub() {
  const rp = readPos();
  const items = [];
  const last = lastReading();
  if (last) {
    const [v, r] = last;
    const L = LECTURES.find((x) => x.id === v);
    items.push(h('div', { class: 'sheet-sec' }, '繼續閱讀'),
      sheetBtn('resume', () => go(v, r.id), h('span', { class: 'code' }, '↩'), h('span', { class: 't' }, `${v} ${L.zh}`, h('small', {}, '§ ' + r.text))));
  }
  items.push(h('div', { class: 'sheet-sec' }, '極速搶分'));
  items.push(h('div', { class: 'sheet-list' },
    sheetBtn(currentView === 'cram3h' ? 'current' : '', () => go('cram3h'),
      h('span', { class: 'code' }, '🔥'),
      h('span', { class: 't' }, '3 小時零基礎保底 60% 手冊', h('small', {}, '12 個必考套路 + 保姆級手算示範')))));
  items.push(h('div', { class: 'sheet-sec' }, '全學期筆記（L1–L13）'));
  items.push(h('div', { class: 'sheet-list' }, ...LECTURES.map((L) => {
    const st = lectureStats(L.id);
    const r = rp[L.id];
    return sheetBtn(currentView === L.id ? 'current' : '', () => go(L.id),
      h('span', { class: 'code' }, L.id),
      h('span', { class: 't' }, L.zh + ' ', h('span', { style: { color: 'var(--amber)', fontSize: '.72rem' } }, '★'.repeat(L.stars)),
        h('small', {}, r && r.text ? '上次：§ ' + r.text : `${L.title} · 約 ${L.mins} 分鐘`)),
      bitsBar(st.mastery, st.attempted));
  })));
  items.push(h('div', { class: 'sheet-sec' }, '試前資料'));
  items.push(h('div', { class: 'sheet-grid' }, ...[['formulas', 'ƒ', '公式總表 / 默寫'], ['phrases', 'EN', '答題金句'], ['mock', '90m', 'Final 模擬卷'], ['assignment', 'A1–3', 'Assignments 1–3'], ['pastpaper', '22', '2022 真題'], ['labs', '◐', '互動實驗'], ['method', '?', '搶分攻略']]
    .filter(([v]) => VIEWS[v] && DATA[v] !== null)
    .map(([v, code, label]) => sheetBtn(currentView === v ? 'current' : '', () => go(v), h('span', { class: 'code' }, code), h('span', { class: 't' }, label)))));
  openSheet('筆記 · 試前資料', ...items);
}

function openTocSheet() {
  const hs = headingsIn(currentView);
  if (!hs.length) return;
  const cur = currentHeading(currentView);
  const list = h('div', { class: 'sheet-list' }, ...hs.map((el) => sheetBtn((el.tagName === 'H3' ? 'lvl3' : '') + (el === cur ? ' current' : ''), () => {
    el.scrollIntoView({ block: 'start' });
    if (NOTE_VIEWS.includes(currentView)) setTimeout(() => saveReadPos(currentView), 50);
  }, h('span', { class: 't' }, headingText(el)))));
  const top = sheetBtn('', () => window.scrollTo(0, 0), h('span', { class: 'code' }, '↑'), h('span', { class: 't' }, '返去頁頂'));
  openSheet('本頁目錄', h('div', { class: 'sheet-list', style: { marginBottom: '8px' } }, top), list);
}

/* ---------- bottom tab bar ---------- */
function reviewsDue() { return DATA.cards.filter((c) => { const s = state.cards[c.id]; return s && s.due <= now(); }).length; }
function setupBottomNav() {
  const nav = $('#bottom-nav');
  nav.innerHTML = '';
  BN.forEach((it) => {
    const b = h('button', { class: 'bn-item', type: 'button', 'data-bn': it.id, 'aria-current': 'false' });
    b.innerHTML = ICON[it.id] + `<span>${it.label}</span>` + (it.id === 'cards' ? '<span class="badge" id="bn-due" hidden></span>' : '');
    b.addEventListener('click', () => {
      if (it.id !== 'notes' && it.match(currentView)) { window.scrollTo({ top: 0, behavior: smoothOK() ? 'smooth' : 'auto' }); return; }
      it.act();
    });
    nav.appendChild(b);
  });
  updateBottomNav();
}
function updateBottomNav() {
  $$('.bn-item').forEach((b) => { const it = BN.find((x) => x.id === b.dataset.bn); b.setAttribute('aria-current', it && it.match(currentView) ? 'page' : 'false'); });
  const badge = $('#bn-due');
  if (badge) { const n = reviewsDue(); badge.textContent = n > 99 ? '99+' : String(n); badge.hidden = !n; badge.title = `${n} 張閃卡到期`; }
}

/* ---------- scroll: progress bar, auto-hiding bars, reading position ---------- */
let lastY = 0, scrollTick = false, saveTimer2 = null;
function onScrollFrame() {
  scrollTick = false;
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const bar = $('#read-progress');
  if (bar) {
    const show = HUB_VIEWS.has(currentView) && max > 800;
    bar.style.transform = `scaleX(${show ? Math.min(1, Math.max(0, y / max)) : 0})`;
  }
  const body = document.body;
  if (!isSmall() || body.classList.contains('nav-open') || body.classList.contains('sheet-open')) { body.classList.remove('chrome-hide'); lastY = y; }
  else {
    const dy = y - lastY;
    if (Math.abs(dy) >= 6) {
      const nearBottom = y >= max - 40;
      body.classList.toggle('chrome-hide', dy > 0 && y > 140 && !nearBottom);
      lastY = y;
    }
    if (y < 60) body.classList.remove('chrome-hide');
  }
  if (NOTE_VIEWS.includes(currentView)) {
    const v = currentView;
    clearTimeout(saveTimer2);
    saveTimer2 = setTimeout(() => saveReadPos(v), 400);
  }
}

/* ---------- FAB: section list on phones / narrow windows ---------- */
function updateFab() {
  const fab = $('#toc-fab');
  if (!fab) return;
  fab.hidden = headingsIn(currentView).length < 3;
}

/* ---------- ± key above the keyboard (iOS decimal keypad has no minus) ---------- */
function setupSignKey() {
  const key = $('#sign-key');
  if (!key || !matchMedia('(pointer: coarse)').matches) return;
  let target = null, touched = false, raf = 0;
  key.style.left = '0px'; key.style.top = '0px'; key.style.right = 'auto'; key.style.bottom = 'auto';
  const place = () => {
    raf = 0;
    if (!target) return;
    const vv = window.visualViewport;
    const vw = vv ? vv.width : window.innerWidth, vh = vv ? vv.height : window.innerHeight;
    const ox = vv ? vv.offsetLeft : 0, oy = vv ? vv.offsetTop : 0;
    const kw = key.offsetWidth || 56, kh = key.offsetHeight || 44;
    const r = target.getBoundingClientRect();
    const left = r.right > vw - kw - 24 ? 10 : vw - kw - 10; // dodge an input sitting at the far right
    key.style.transform = `translate(${Math.round(ox + left)}px, ${Math.round(oy + vh - kh - 10)}px)`;
  };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(place); };
  document.addEventListener('focusin', (e) => {
    const t = e.target;
    if (t && t.matches && t.matches('input.num') && !t.disabled && !t.readOnly) { target = t; key.hidden = false; schedule(); setTimeout(schedule, 350); }
  });
  document.addEventListener('focusout', (e) => {
    if (e.target !== target) return;
    setTimeout(() => { if (document.activeElement !== target) { key.hidden = true; target = null; } }, 80);
  });
  const toggle = () => {
    if (!target) return;
    const v = target.value.trim();
    target.value = /^[-−]/.test(v) ? v.replace(/^[-−]\s*/, '') : '-' + v;
    target.dispatchEvent(new Event('input', { bubbles: true }));
    target.focus({ preventScroll: true });
    try { const n = target.value.length; target.setSelectionRange(n, n); } catch (e) { /* ignore */ }
  };
  key.addEventListener('touchstart', (e) => { e.preventDefault(); touched = true; setTimeout(() => { touched = false; }, 600); toggle(); }, { passive: false });
  key.addEventListener('mousedown', (e) => e.preventDefault());
  key.addEventListener('click', () => { if (!touched) toggle(); });
  if (window.visualViewport) { visualViewport.addEventListener('resize', schedule); visualViewport.addEventListener('scroll', schedule); }
  window.addEventListener('scroll', schedule, { passive: true });
}

/* ---------- theme: follow system / dark / light ---------- */
const HOST_THEME = document.documentElement.getAttribute('data-theme');
const THEME_ICON = {
  auto: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path class="fill" d="M12 4a8 8 0 0 1 0 16z"/></svg>',
  dark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z"/></svg>',
  light: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.8"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/></svg>',
};
function applyTheme(mode) {
  const root = document.documentElement;
  if (mode === 'dark' || mode === 'light') root.setAttribute('data-theme', mode);
  else if (HOST_THEME) root.setAttribute('data-theme', HOST_THEME);
  else root.removeAttribute('data-theme');
  const btn = $('#theme-btn');
  if (btn) {
    btn.innerHTML = THEME_ICON[mode] || THEME_ICON.auto;
    btn.setAttribute('aria-label', mode === 'dark' ? '而家：深色（撳轉淺色）' : mode === 'light' ? '而家：淺色（撳轉跟系統）' : '而家：跟系統（撳轉深色）');
  }
  const dark = root.getAttribute('data-theme') === 'dark' || (root.getAttribute('data-theme') !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  let meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) { meta = document.createElement('meta'); meta.name = 'theme-color'; (document.head || document.body).appendChild(meta); }
  meta.content = dark ? '#151a22' : '#ffffff';
}
function setupTheme() {
  let mode = 'auto';
  try { mode = localStorage.getItem(THEME_KEY) || 'auto'; } catch (e) { /* ignore */ }
  applyTheme(mode);
  const btn = $('#theme-btn');
  if (btn) btn.addEventListener('click', () => {
    mode = mode === 'auto' ? 'dark' : mode === 'dark' ? 'light' : 'auto';
    try { localStorage.setItem(THEME_KEY, mode); } catch (e) { /* ignore */ }
    applyTheme(mode);
    toast(mode === 'dark' ? '深色模式' : mode === 'light' ? '淺色模式' : '跟系統設定');
  });
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme(mode)); } catch (e) { /* old Safari */ }
}

function setTopbarVar() { const t = $('.topbar'); if (t) document.documentElement.style.setProperty('--topbar-h', t.offsetHeight + 'px'); }

function setupMobile() {
  setupTheme();
  setTopbarVar();
  window.addEventListener('resize', setTopbarVar);
  setupBottomNav();
  $('#toc-fab').addEventListener('click', openTocSheet);
  $('#sheet-scrim').addEventListener('click', closeSheet);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!$('#sheet').hidden) { closeSheet(); e.preventDefault(); }
    else if (document.body.classList.contains('nav-open')) { document.body.classList.remove('nav-open'); $('#menu-btn').setAttribute('aria-expanded', 'false'); }
  });
  window.addEventListener('scroll', () => { if (!scrollTick) { scrollTick = true; requestAnimationFrame(onScrollFrame); } }, { passive: true });
  const typingSel = 'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, select';
  document.addEventListener('focusin', (e) => { if (e.target && e.target.matches && e.target.matches(typingSel)) document.body.classList.add('typing'); });
  document.addEventListener('focusout', () => setTimeout(() => { const a = document.activeElement; if (!(a && a.matches && a.matches(typingSel))) document.body.classList.remove('typing'); }, 60));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveReadPos(currentView); });
  setupSignKey();
  onView((id, info) => {
    closeSheet();
    document.body.classList.remove('chrome-hide');
    lastY = window.scrollY;
    updateBottomNav();
    updateFab();
    onScrollFrame();
    if (NOTE_VIEWS.includes(id) && !info.anchor && (info.fresh || scrollMem[id] == null || scrollMem[id] < 200)) showResumePill(id);
  });
  onState(updateBottomNav);
  setInterval(updateBottomNav, 60000);
}
