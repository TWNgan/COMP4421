/* ===================== bootstrap ===================== */
function buildNav() {
  const nav = $('#sidebar');
  const group = (title, items) => h('div', { class: 'nav-group' }, h('h4', {}, title), ...items);
  const item = (view, label, code, extra) => {
    const b = h('button', { class: 'nav-link', type: 'button', 'data-view': view, 'aria-current': 'false', onclick: () => go(view) },
      code ? h('span', { class: 'code' }, code) : null, h('span', { class: 'lbl' }, label), extra || null);
    return b;
  };
  nav.innerHTML = '';
  nav.append(
    group('開始', [item('plan', '今日計劃', '▶'), item('cram3h', '3小時保底60%', '🔥'), item('method', '搶分攻略', '?')]),
    group('筆記 Notes', LECTURES.map((L) => item(L.id, L.zh, L.id, h('span', { class: 'stars', title: '考試比重' }, '★'.repeat(L.stars))))),
    group('練習 Practice', [item('drills', '計數操練', '∑'), item('quiz', '測驗', 'Q'), item('cards', '閃卡', '▢'), item('labs', '互動實驗', '◐')]),
    group('試前 Exam', [DATA.pastpaper ? item('pastpaper', '2022 真題', '22') : null, DATA.assignment ? item('assignment', 'Assignments 1–3', 'A1-3') : null, item('mock', 'Final 模擬卷', '90m'), item('formulas', '公式總表 / 默寫', 'ƒ'), item('phrases', '答題金句', 'EN')].filter(Boolean)),
  );
  const bits = h('div', { class: 'nav-group' }, h('h4', {}, '進度（L = 8）'));
  LECTURES.forEach((L) => { const st = lectureStats(L.id); bits.appendChild(h('div', { class: 'row', style: { gap: '8px', padding: '2px 8px' } }, h('span', { class: 'mono small', style: { width: '24px' } }, L.id), bitsBar(st.mastery, st.attempted))); });
  nav.appendChild(bits);
  if (currentView) $$('.nav-link', nav).forEach((a) => a.setAttribute('aria-current', a.dataset.view === currentView ? 'page' : 'false'));
}

function boot() {
  loadLocal();
  registerView('plan', renderPlan, { always: true });
  registerView('cram3h', renderPaper('cram3h', 'Zero-to-60% in 180 min · 10 High-ROI Recipes', 180));
  registerView('method', renderMethod);
  LECTURES.forEach((L) => registerView(L.id, renderNotes(L.id)));
  registerView('drills', renderDrills);
  registerView('quiz', renderQuiz);
  registerView('cards', renderCards);
  registerView('labs', renderLabs);
  registerView('pastpaper', renderPaper('pastpaper', '2022 Fall Midterm · 60 min', 60));
  registerView('assignment', renderPaper('assignment', 'Assignments 1–3 · 2026 Fall', 0));
  registerView('mock', renderPaper('mock', '2026 Final Mock Exam · 90 min · Closed Book', 90));
  registerView('formulas', renderFormulas);
  registerView('phrases', renderPhrases);
  const main = $('#main');
  Object.keys(VIEWS).forEach((id) => main.appendChild(h('section', { class: 'view', id: 'view-' + id, 'aria-label': id })));
  buildNav();
  const menuBtn = $('#menu-btn');
  const setNav = (open) => { document.body.classList.toggle('nav-open', open); menuBtn.setAttribute('aria-expanded', String(open)); };
  menuBtn.addEventListener('click', () => setNav(!document.body.classList.contains('nav-open')));
  $('#scrim').addEventListener('click', () => setNav(false));
  onView(() => menuBtn.setAttribute('aria-expanded', 'false'));
  setupMobile();
  onState(() => { buildNav(); updateTopChips(); });
  updateTopChips();
  const start = (location.hash || '').replace('#', '');
  const lmHash = start.match(/^(L\d+)-/);
  const viewFromHash = VIEWS[start] ? start : (lmHash ? lmHash[1] : 'plan');
  go(viewFromHash, VIEWS[start] ? null : start || null);
  window.addEventListener('hashchange', () => { const t = location.hash.replace('#', ''); if (VIEWS[t] && t !== currentView) go(t); });
  sync.setStatus('local');
  sync.init();
  setInterval(updateTopChips, 60000);
}

function updateTopChips() {
  const chip = $('#count-chip');
  const t = examTime();
  if (!t) { chip.textContent = '未設定考試時間'; chip.className = 'chip hide-sm'; return; }
  const ms = t - new Date();
  if (ms <= 0) { chip.textContent = '考試進行中 / 已完'; chip.className = 'chip hide-sm'; return; }
  const d = Math.floor(ms / 86400000), hr = Math.floor((ms % 86400000) / 3600000);
  chip.innerHTML = `<span class="cd-long">距離考試 ${d} 日 ${hr} 小時</span><span class="cd-short">⏳ ${d ? d + '日' : ''}${hr}時</span>`;
  chip.title = `距離考試 ${d} 日 ${hr} 小時`;
  chip.className = 'chip warn';
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
