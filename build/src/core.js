/* ===================== core: utilities, state, sync, router ===================== */
const DATA = JSON.parse(document.getElementById('app-data').textContent);
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') { for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith('--')) el.style.setProperty(sk, sv); else el.style[sk] = sv; } }
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    el.appendChild(typeof kid === 'string' || typeof kid === 'number' ? document.createTextNode(String(kid)) : kid);
  }
  return el;
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = (x, d = 3) => {
  if (!isFinite(x)) return String(x);
  const r = Math.round(x * 10 ** d) / 10 ** d;
  return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−');
};
const minus = (s) => String(s).replace(/-/g, '−');
const now = () => Date.now();
const LECTURES = [
  { id: 'L1', n: 1, title: 'Introduction', zh: '課程導論', stars: 1, mins: 10 },
  { id: 'L2', n: 2, title: 'Image Fundamentals', zh: '影像基礎', stars: 2, mins: 25 },
  { id: 'L3', n: 3, title: 'Image Transformations', zh: '強度轉換・直方圖', stars: 3, mins: 45 },
  { id: 'L4', n: 4, title: 'Spatial Filtering', zh: '空間濾波', stars: 3, mins: 45 },
  { id: 'L5', n: 5, title: 'Frequency Filtering', zh: '頻域濾波', stars: 3, mins: 45 },
  { id: 'L6', n: 6, title: 'Image Restoration', zh: '影像復原', stars: 3, mins: 50 },
  { id: 'L7', n: 7, title: 'Color Image Processing', zh: '彩色影像處理', stars: 2, mins: 35 },
  { id: 'L8', n: 8, title: 'Image Compression', zh: '影像壓縮', stars: 3, mins: 50 },
  { id: 'L9', n: 9, title: 'Morphological Processing', zh: '形態學處理', stars: 3, mins: 45 },
  { id: 'L10', n: 10, title: 'Image Segmentation', zh: '影像分割', stars: 3, mins: 50 },
  { id: 'L11', n: 11, title: 'Image Registration', zh: '影像配準', stars: 2, mins: 25 },
  { id: 'L12', n: 12, title: 'Feature Extraction', zh: '特徵提取', stars: 2, mins: 35 },
  { id: 'L13', n: 13, title: 'Image Classification & DL', zh: '影像分類・深度學習', stars: 2, mins: 35 },
];

/* ---------- state ---------- */
const STORE_KEY = 'comp4421-final-v1';
const defaultState = () => ({ v: 1, updatedAt: 0, examDate: '2026-12-08T09:00', planVariant: 'auto', plan: {}, checks: {}, cards: {}, quiz: {}, drills: {}, blurt: {}, hc: {} });
let state = defaultState();
function loadLocal() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) state = Object.assign(defaultState(), JSON.parse(raw));
  } catch (e) { /* storage unavailable: keep defaults */ }
}
function saveLocal() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
}
const listeners = new Set();
function onState(fn) { listeners.add(fn); }
let saveTimer = null;
function commit() {
  state.updatedAt = now();
  saveLocal();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => sync.push(), 1500);
  listeners.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
}

/* merge two states item-by-item so studying on two devices never loses progress */
function mergeStates(a, b) {
  const out = defaultState();
  const newer = (a.updatedAt || 0) >= (b.updatedAt || 0) ? a : b;
  out.examDate = newer.examDate || a.examDate || b.examDate || '';
  out.planVariant = newer.planVariant || 'auto';
  for (const k of ['plan', 'checks', 'blurt', 'hc']) out[k] = Object.assign({}, b[k] || {}, a[k] || {}, newer[k] || {});
  for (const k of ['cards', 'quiz', 'drills']) {
    const A = a[k] || {}, B = b[k] || {};
    const keys = new Set([...Object.keys(A), ...Object.keys(B)]);
    out[k] = {};
    for (const id of keys) {
      const x = A[id], y = B[id];
      if (!x) out[k][id] = y; else if (!y) out[k][id] = x;
      else out[k][id] = ((x.t || x.last || 0) >= (y.t || y.last || 0)) ? x : y;
    }
  }
  out.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0);
  return out;
}

/* ---------- account sync through the artifact's private per-user store ---------- */
const sync = {
  status: 'local', ref: null, writing: false, pending: false,
  async init() {
    try {
      if (!window.claude || typeof window.claude.use !== 'function') return this.setStatus('local');
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!db || !user) return this.setStatus('local');
      const uid = await user.id();
      if (!uid) return this.setStatus('local');
      this.ref = db.doc('data/users/' + uid + '/progress');
      await this.pull();
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') this.pull(); });
    } catch (e) { console.warn('sync init', e); this.setStatus('local'); }
  },
  async pull() {
    if (!this.ref) return;
    try {
      this.setStatus('syncing');
      const snap = await this.ref.get();
      if (snap.exists) {
        const remote = snap.data().state ? JSON.parse(snap.data().state) : null;
        if (remote) {
          const merged = mergeStates(state, remote);
          const changed = JSON.stringify(merged) !== JSON.stringify(state);
          state = merged; saveLocal();
          if (changed) listeners.forEach((fn) => fn());
          if ((remote.updatedAt || 0) < (state.updatedAt || 0)) await this.push();
        }
      } else if (state.updatedAt) {
        await this.push();
      }
      this.setStatus('synced');
    } catch (e) { console.warn('sync pull', e); this.setStatus('local'); }
  },
  async push() {
    if (!this.ref) return;
    if (this.writing) { this.pending = true; return; }
    this.writing = true;
    try {
      this.setStatus('syncing');
      await this.ref.set({ state: JSON.stringify(state), updatedAt: state.updatedAt });
      this.setStatus('synced');
    } catch (e) {
      console.warn('sync push', e);
      this.setStatus(e && e.code === 'invalid_argument' ? 'local' : 'error');
      if (e && e.code === 'invalid_argument') this.ref = null;
    } finally {
      this.writing = false;
      if (this.pending) { this.pending = false; this.push(); }
    }
  },
  setStatus(s) {
    this.status = s;
    const el = $('#sync-chip');
    if (!el) return;
    const map = { local: ['本機儲存', ''], syncing: ['同步中…', 'accent'], synced: ['已同步到帳戶', 'ok'], error: ['同步失敗，已存本機', 'warn'] };
    const [txt, cls] = map[s] || map.local;
    el.className = 'chip hide-sm ' + cls;
    el.innerHTML = '<span class="dot"></span>' + txt;
    el.title = s === 'synced' ? '進度儲存在你的 Claude 帳戶，手機同電腦都會同步' : '進度儲存在呢個瀏覽器';
  },
};

/* ---------- 3-bit progress bar ---------- */
function bitsBar(frac, attempted = 0, lg = false) {
  const el = h('span', { class: 'bits' + (lg ? ' lg' : ''), role: 'img', 'aria-label': `掌握 ${Math.round(frac * 100)}%` });
  const filled = Math.round(Math.max(0, Math.min(1, frac)) * 8);
  const tried = Math.round(Math.max(0, Math.min(1, attempted)) * 8);
  for (let i = 0; i < 8; i++) {
    const cell = h('i');
    if (i < filled) cell.style.background = `color-mix(in srgb, var(--accent) ${40 + i * 8.5}%, var(--paper))`;
    else if (i < tried) cell.style.background = `color-mix(in srgb, var(--accent) 18%, var(--paper))`;
    cell.title = `level ${i}`;
    el.appendChild(cell);
  }
  return el;
}

/* ---------- mastery ---------- */
const CARD_MASTER_BOX = 3;
function lectureStats(lid) {
  const n = +lid.slice(1);
  const cards = DATA.cards.filter((c) => c.l === n);
  const qs = DATA.quiz.filter((q) => q.l === n);
  const cm = cards.filter((c) => (state.cards[c.id] || {}).b >= CARD_MASTER_BOX).length;
  const cs = cards.filter((c) => state.cards[c.id]).length;
  const qm = qs.filter((q) => { const s = state.quiz[q.id]; return s && s.last === 'c' && (s.sp || s.c >= 2); }).length;
  const qa = qs.filter((q) => state.quiz[q.id]).length;
  const total = cards.length + qs.length || 1;
  return { mastery: (cm + qm) / total, attempted: (cs + qa) / total, cards: cards.length, qs: qs.length, cm, qm, cs, qa };
}

/* ---------- toast ---------- */
let toastTimer;
function toast(msg) {
  let el = $('.toast');
  if (!el) { el = h('div', { class: 'toast', role: 'status' }); document.body.appendChild(el); }
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 2200);
}

/* ---------- router ---------- */
const VIEWS = {};
let currentView = null;
const scrollMem = {}; // per-view scroll position for this session (tab-bar style switching)
const viewListeners = new Set();
function onView(fn) { viewListeners.add(fn); }
function registerView(id, render, opts = {}) { VIEWS[id] = { render, rendered: false, opts }; }
function go(id, anchor) {
  if (!VIEWS[id]) id = 'plan';
  const prev = currentView;
  if (prev && prev !== id) scrollMem[prev] = window.scrollY;
  document.body.classList.remove('nav-open');
  $$('.view').forEach((v) => v.classList.toggle('active', v.id === 'view-' + id));
  $$('.nav-link').forEach((a) => a.setAttribute('aria-current', a.dataset.view === id ? 'page' : 'false'));
  const v = VIEWS[id];
  const root = $('#view-' + id);
  let fresh = false;
  if (!v.rendered || v.opts.always) { root.innerHTML = ''; v.render(root); v.rendered = true; fresh = true; }
  else if (v.opts.refresh) v.opts.refresh(root);
  currentView = id;
  document.body.dataset.view = id;
  if (id !== 'plan') { try { localStorage.setItem('comp4421-lastview', id); } catch (e) { /* ignore */ } }
  try { history.replaceState(null, '', '#' + id); } catch (e) { /* ignore */ }
  let target = anchor ? document.getElementById(anchor) : null;
  if (target) target.scrollIntoView({ block: 'start' });
  else if (prev !== id && !fresh && scrollMem[id] != null) window.scrollTo(0, scrollMem[id]);
  else window.scrollTo(0, 0);
  viewListeners.forEach((fn) => { try { fn(id, { fresh, prev, anchor: !!target }); } catch (e) { console.error(e); } });
}
/* bring a freshly swapped panel (next question / next card / new drill) back into view */
function ensureTop(el) {
  if (!el || !el.getBoundingClientRect) return;
  const top = el.getBoundingClientRect().top;
  const bar = $('.topbar');
  const offset = (bar && !document.body.classList.contains('chrome-hide') ? bar.offsetHeight : 0) + 10;
  if (top < offset || top > window.innerHeight * 0.5) window.scrollTo(0, Math.max(0, window.scrollY + top - offset));
}
function scrollNearest(el) {
  if (!el || !el.scrollIntoView) return;
  const r = el.getBoundingClientRect();
  const bottomLimit = window.innerHeight - (window.innerWidth <= 900 ? 90 : 16);
  if (r.bottom > bottomLimit || r.top < 60) {
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollBy({ top: r.bottom > bottomLimit ? Math.min(r.bottom - bottomLimit, r.top - 70) : r.top - 70, behavior: smooth ? 'smooth' : 'auto' });
  }
}
function link(label, view, cls = 'btn sm', anchor) {
  return h('button', { class: cls, type: 'button', onclick: () => go(view, anchor) }, label);
}
