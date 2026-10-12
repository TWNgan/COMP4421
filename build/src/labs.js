/* ===================== interactive labs (canvas, FFT) ===================== */
const N_IMG = 256;
const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#2346c9';

/* ---------- procedural images ---------- */
function hash2(x, y, seed) {
  let h = x * 374761393 + y * 668265263 + seed * 2147483647;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function valueNoise(x, y, seed) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const s = (t) => t * t * (3 - 2 * t);
  const a = hash2(xi, yi, seed), b = hash2(xi + 1, yi, seed), c = hash2(xi, yi + 1, seed), d = hash2(xi + 1, yi + 1, seed);
  const u = s(xf), v = s(yf);
  return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
}
function fbm(x, y, seed, oct = 4) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < oct; i++) { s += a * valueNoise(x * f, y * f, seed + i); a *= 0.5; f *= 2; } return s; }

const imgCache = {};
function canvasToGray(cv) {
  const d = cv.getContext('2d').getImageData(0, 0, N_IMG, N_IMG).data;
  const out = new Float32Array(N_IMG * N_IMG);
  for (let i = 0; i < out.length; i++) out[i] = 0.299 * d[4 * i] + 0.587 * d[4 * i + 1] + 0.114 * d[4 * i + 2];
  return out;
}
function makeImage(kind) {
  if (imgCache[kind]) return imgCache[kind];
  const cv = document.createElement('canvas'); cv.width = cv.height = N_IMG;
  const g = cv.getContext('2d');
  let out;
  if (kind === 'pattern') {
    g.fillStyle = 'rgb(150,150,150)'; g.fillRect(0, 0, N_IMG, N_IMG);
    g.fillStyle = '#fff';
    [3, 5, 9, 15, 25].forEach((s, i) => { const x = 12 + i * 34; g.fillRect(x, 14, s, s); });
    g.fillStyle = '#000'; g.fillRect(185, 10, 40, 40);
    g.fillStyle = '#fff';
    for (let i = 0; i < 6; i++) g.fillRect(14 + i * 8, 70, 4, 60);
    for (let i = 0; i < 4; i++) g.fillRect(70 + i * 14, 70, 8, 60);
    g.font = 'bold 120px Georgia, "Times New Roman", serif'; g.fillStyle = '#fff'; g.fillText('a', 140, 150);
    [2, 4, 7, 11].forEach((r, i) => { g.beginPath(); g.arc(24 + i * 30, 175, r, 0, Math.PI * 2); g.fill(); });
    g.font = 'bold 22px Georgia, serif'; g.fillText('a a a a', 12, 236);
    out = canvasToGray(cv);
    for (let y = 165; y < 230; y++) for (let x = 150; x < 240; x++) out[y * N_IMG + x] = 40 + 180 * hash2(x, y, 7);
  } else {
    // natural-ish scene: sky, hills, textured ground, house, sun, text
    out = new Float32Array(N_IMG * N_IMG);
    for (let y = 0; y < N_IMG; y++) for (let x = 0; x < N_IMG; x++) {
      const hill1 = 120 + 18 * Math.sin(x / 23) + 10 * Math.sin(x / 9 + 1);
      const hill2 = 160 + 8 * Math.sin(x / 15 + 2);
      let v;
      if (y < hill1) v = 200 - y * 0.35 + 10 * fbm(x / 40, y / 40, 3, 3);
      else if (y < hill2) v = 95 + 50 * fbm(x / 18, y / 18, 11, 4);
      else v = 70 + 90 * fbm(x / 6, y / 6, 21, 4) + 25 * Math.sin(x / 3.2 + y / 7);
      out[y * N_IMG + x] = v;
    }
    const put = (x0, y0, w, hgt, val) => { for (let y = y0; y < y0 + hgt; y++) for (let x = x0; x < x0 + w; x++) if (x >= 0 && x < N_IMG && y >= 0 && y < N_IMG) out[y * N_IMG + x] = val; };
    put(150, 120, 70, 55, 215); put(158, 132, 14, 14, 40); put(196, 132, 14, 14, 40); put(178, 148, 16, 27, 60);
    for (let y = 92; y < 120; y++) { const half = (y - 92) * 1.35; for (let x = Math.round(185 - half); x <= Math.round(185 + half); x++) if (x >= 0 && x < N_IMG) out[y * N_IMG + x] = 55; }
    for (let y = 0; y < N_IMG; y++) for (let x = 0; x < N_IMG; x++) { const d = Math.hypot(x - 52, y - 40); if (d < 20) out[y * N_IMG + x] = 250; }
    g.fillStyle = '#000'; g.fillRect(0, 0, N_IMG, N_IMG); g.fillStyle = '#fff'; g.font = 'bold 26px "IBM Plex Mono", monospace'; g.fillText('COMP4421', 8, 238);
    const t = canvasToGray(cv);
    for (let i = 0; i < out.length; i++) if (t[i] > 128) out[i] = 245;
  }
  for (let i = 0; i < out.length; i++) out[i] = Math.max(0, Math.min(255, out[i]));
  imgCache[kind] = out;
  return out;
}
function variant(img, how) {
  const o = new Float32Array(img.length);
  for (let i = 0; i < img.length; i++) {
    const r = img[i] / 255;
    o[i] = how === 'dark' ? 255 * r ** 2.6 : how === 'bright' ? 255 * r ** 0.35 : how === 'low' ? 100 + 0.25 * img[i] : img[i];
  }
  return o;
}

/* ---------- drawing ---------- */
function grayCanvas(cls = 'img') { const c = h('canvas', { class: cls, width: N_IMG, height: N_IMG }); return c; }
function drawGray(cv, arr, mode = 'clip') {
  const n = Math.round(Math.sqrt(arr.length));
  if (cv.width !== n) { cv.width = n; cv.height = n; }
  const ctx = cv.getContext('2d');
  const im = ctx.createImageData(n, n);
  let lo = 0, hi = 255;
  if (mode === 'minmax') { lo = Infinity; hi = -Infinity; for (const v of arr) { if (v < lo) lo = v; if (v > hi) hi = v; } if (hi - lo < 1e-9) hi = lo + 1; }
  for (let i = 0; i < arr.length; i++) {
    let v = mode === 'minmax' ? ((arr[i] - lo) / (hi - lo)) * 255 : arr[i];
    v = v < 0 ? 0 : v > 255 ? 255 : v;
    im.data[4 * i] = im.data[4 * i + 1] = im.data[4 * i + 2] = v; im.data[4 * i + 3] = 255;
  }
  ctx.putImageData(im, 0, 0);
}
function fig(cv, cap) { return h('figure', {}, cv, h('figcaption', {}, cap)); }
function plotCanvas(w = 420, hgt = 220) {
  const c = h('canvas', { class: 'plot' });
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = w * dpr; c.height = hgt * dpr; c._w = w; c._h = hgt; c._dpr = dpr;
  c.style.aspectRatio = `${w} / ${hgt}`;
  return c;
}
function plotBegin(c) {
  const ctx = c.getContext('2d'); ctx.setTransform(c._dpr, 0, 0, c._dpr, 0, 0);
  ctx.clearRect(0, 0, c._w, c._h);
  ctx.fillStyle = cssVar('--paper'); ctx.fillRect(0, 0, c._w, c._h);
  return ctx;
}
function histogram(arr, bins = 256) { const hst = new Float64Array(bins); for (const v of arr) { const b = Math.max(0, Math.min(bins - 1, Math.round((v / 255) * (bins - 1)))); hst[b]++; } return hst; }
function drawHist(c, hst, title) {
  const ctx = plotBegin(c), W = c._w, H = c._h, pad = 26;
  const mx = Math.max(...hst) || 1;
  ctx.fillStyle = cssVar('--accent');
  const bw = (W - pad - 8) / hst.length;
  hst.forEach((v, i) => { const hh = (v / mx) * (H - pad - 18); ctx.fillRect(pad + i * bw, H - pad - hh, Math.max(1, bw - (hst.length <= 16 ? 2 : 0)), hh); });
  ctx.strokeStyle = cssVar('--line'); ctx.beginPath(); ctx.moveTo(pad, H - pad); ctx.lineTo(W - 6, H - pad); ctx.stroke();
  ctx.fillStyle = cssVar('--ink-3'); ctx.font = '11px "IBM Plex Mono", monospace';
  ctx.fillText('0', pad, H - 10); ctx.fillText(hst.length <= 16 ? String(hst.length - 1) : '255', W - 30, H - 10);
  if (title) { ctx.fillStyle = cssVar('--ink-2'); ctx.fillText(title, pad, 13); }
}
function drawCurves(c, curves, opts = {}) {
  const ctx = plotBegin(c), W = c._w, H = c._h, l = 36, r = 10, t = 12, b = 26;
  const X = (x) => l + (x / (opts.xmax || 1)) * (W - l - r), Y = (y) => H - b - (y / (opts.ymax || 1)) * (H - t - b);
  ctx.strokeStyle = cssVar('--line'); ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(l, t); ctx.lineTo(l, H - b); ctx.lineTo(W - r, H - b); ctx.stroke();
  ctx.fillStyle = cssVar('--ink-3'); ctx.font = '11px "IBM Plex Mono", monospace';
  (opts.yticks || [0, opts.ymax || 1]).forEach((v) => { ctx.fillText(String(v), 4, Y(v) + 4); ctx.strokeStyle = cssVar('--line-2'); ctx.beginPath(); ctx.moveTo(l, Y(v)); ctx.lineTo(W - r, Y(v)); ctx.stroke(); });
  (opts.xticks || []).forEach(([v, lab]) => { ctx.fillText(lab, X(v) - 8, H - 8); });
  (opts.vlines || []).forEach(([v, lab]) => { ctx.setLineDash([4, 4]); ctx.strokeStyle = cssVar('--ink-3'); ctx.beginPath(); ctx.moveTo(X(v), t); ctx.lineTo(X(v), H - b); ctx.stroke(); ctx.setLineDash([]); if (lab) ctx.fillText(lab, X(v) + 3, t + 10); });
  curves.forEach((cv) => {
    ctx.strokeStyle = cv.color; ctx.lineWidth = cv.width || 2; ctx.beginPath();
    cv.pts.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)))); ctx.stroke();
    if (cv.label) { const last = cv.pts[Math.floor(cv.pts.length * (cv.labelAt || 0.7))]; ctx.fillStyle = cv.color; ctx.fillText(cv.label, X(last[0]) + 4, Y(last[1]) - 4); }
  });
  (opts.dots || []).forEach(([x, y, lab, col]) => { ctx.fillStyle = col || cssVar('--amber'); ctx.beginPath(); ctx.arc(X(x), Y(y), 4, 0, Math.PI * 2); ctx.fill(); if (lab) ctx.fillText(lab, X(x) + 6, Y(y) + 4); });
}
function slider(label, min, max, step, val, fmtv) {
  const inp = h('input', { type: 'range', min, max, step, value: val, 'aria-label': label });
  const out = h('span', { class: 'readout' }, fmtv ? fmtv(val) : String(val));
  inp.addEventListener('input', () => { out.textContent = fmtv ? fmtv(+inp.value) : inp.value; });
  return { el: h('label', {}, label, inp, out), inp };
}
function segCtrl(options, current, onChange, label) {
  const seg = h('div', { class: 'seg', role: 'group', 'aria-label': label || '' });
  options.forEach(([k, lbl]) => {
    const b = h('button', { type: 'button', 'aria-pressed': String(k === current) }, lbl);
    b.addEventListener('click', () => { $$('button', seg).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); onChange(k); });
    seg.appendChild(b);
  });
  return seg;
}
function demoHead(el, tag, title, sub) {
  el.appendChild(h('div', { class: 'demo-head' }, h('span', { class: 'tag' }, tag), h('h4', {}, title), sub ? h('span', { class: 'small muted' }, sub) : null));
}
function throttleRAF(fn) { let p = false; return (...a) => { if (p) return; p = true; requestAnimationFrame(() => { p = false; fn(...a); }); }; }

/* ---------- FFT ---------- */
function fft1(re, im, inv) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (2 * Math.PI / len) * (inv ? 1 : -1), wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = a + len / 2;
        const tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const ncr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = ncr;
      }
    }
  }
  if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
function fft2(re, im, n, inv) {
  const rr = new Float64Array(n), ri = new Float64Array(n);
  for (let y = 0; y < n; y++) { for (let x = 0; x < n; x++) { rr[x] = re[y * n + x]; ri[x] = im[y * n + x]; } fft1(rr, ri, inv); for (let x = 0; x < n; x++) { re[y * n + x] = rr[x]; im[y * n + x] = ri[x]; } }
  for (let x = 0; x < n; x++) { for (let y = 0; y < n; y++) { rr[y] = re[y * n + x]; ri[y] = im[y * n + x]; } fft1(rr, ri, inv); for (let y = 0; y < n; y++) { re[y * n + x] = rr[y]; im[y * n + x] = ri[y]; } }
}
/* centred spectrum via (-1)^(x+y) pre-multiplication */
function spectrumOf(img) {
  const n = N_IMG, re = new Float64Array(n * n), im = new Float64Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) re[y * n + x] = img[y * n + x] * ((x + y) & 1 ? -1 : 1);
  fft2(re, im, n, false);
  return { re, im };
}
function inverseCentered(re, im) {
  const n = N_IMG, r = Float64Array.from(re), i = Float64Array.from(im);
  fft2(r, i, n, true);
  const out = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) out[y * n + x] = r[y * n + x] * ((x + y) & 1 ? -1 : 1);
  return out;
}
function logMag(re, im) { const o = new Float32Array(re.length); for (let i = 0; i < re.length; i++) o[i] = Math.log(1 + Math.hypot(re[i], im[i])); return o; }
function Hfun(type, D, D0, n, W) {
  switch (type) {
    case 'ILPF': return D <= D0 ? 1 : 0;
    case 'GLPF': return Math.exp(-(D * D) / (2 * D0 * D0));
    case 'BLPF': return 1 / (1 + (D / D0) ** (2 * n));
    case 'IHPF': return D <= D0 ? 0 : 1;
    case 'GHPF': return 1 - Math.exp(-(D * D) / (2 * D0 * D0));
    case 'BHPF': return D === 0 ? 0 : 1 / (1 + (D0 / D) ** (2 * n));
    case 'BAND': return D >= D0 - W / 2 && D <= D0 + W / 2 ? 1 : 0;
    default: return 1;
  }
}
function filterImage(spec, type, D0, n, W, k1 = 0.5, k2 = 0.75) {
  const N = N_IMG, re = new Float64Array(N * N), im = new Float64Array(N * N), Hm = new Float32Array(N * N);
  for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) {
    const D = Math.hypot(u - N / 2, v - N / 2);
    let Hv = type === 'HFE' ? k1 + k2 * Hfun('GHPF', D, D0, n, W) : Hfun(type, D, D0, n, W);
    const i = v * N + u; Hm[i] = Hv; re[i] = spec.re[i] * Hv; im[i] = spec.im[i] * Hv;
  }
  return { out: inverseCentered(re, im), H: Hm };
}

/* ---------- spatial helpers ---------- */
function convolveImg(img, k, n = N_IMG) {
  const m = k.length, a = (m - 1) / 2, out = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let s = 0;
    for (let i = -a; i <= a; i++) for (let j = -a; j <= a; j++) {
      const yy = Math.min(n - 1, Math.max(0, y + i)), xx = Math.min(n - 1, Math.max(0, x + j));
      s += k[i + a][j + a] * img[yy * n + xx];
    }
    out[y * n + x] = s;
  }
  return out;
}
function medianImg(img, size, n = N_IMG) {
  const a = (size - 1) / 2, out = new Float32Array(n * n), buf = new Float32Array(size * size);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let c = 0;
    for (let i = -a; i <= a; i++) for (let j = -a; j <= a; j++) { const yy = Math.min(n - 1, Math.max(0, y + i)), xx = Math.min(n - 1, Math.max(0, x + j)); buf[c++] = img[yy * n + xx]; }
    buf.sort(); out[y * n + x] = buf[(c - 1) >> 1];
  }
  return out;
}
function gaussKernel(sigma) { const a = Math.ceil(3 * sigma), k = []; let s = 0; for (let i = -a; i <= a; i++) { const row = []; for (let j = -a; j <= a; j++) { const v = Math.exp(-(i * i + j * j) / (2 * sigma * sigma)); row.push(v); s += v; } k.push(row); } return k.map((r) => r.map((v) => v / s)); }
const boxKernel = (m) => Array.from({ length: m }, () => Array(m).fill(1 / (m * m)));

/* ===================== demos ===================== */
const DEMOS = {};

/* L2: 4/8/m path explorer */
DEMOS.paths = (el) => {
  demoHead(el, 'L2 · interactive', 'Path explorer：4 / 8 / m-path', '撳格仔改數值；揀 V；設定 p、q');
  let g = [[1, 0, 0, 2, 2, 3], [1, 2, 1, 1, 0, 3], [3, 1, 0, 1, 2, 2], [1, 3, 1, 0, 3, 2], [1, 3, 0, 2, 0, 2], [0, 0, 1, 2, 1, 2]];
  let V = new Set([1, 2]), p = [0, 0], q = [5, 4], mode = 'edit', show = 'm';
  const grid = h('div', { class: 'grid-editor', style: { gridTemplateColumns: 'repeat(6, max-content)' } });
  const res = h('div', { class: 'readout', style: { marginTop: '8px' } });
  const vBox = h('div', { class: 'row' }, h('span', { class: 'small' }, 'V ='), ...[0, 1, 2, 3].map((v) => {
    const cb = h('input', { type: 'checkbox', 'aria-label': 'V 包括 ' + v }); cb.checked = V.has(v);
    cb.addEventListener('change', () => { cb.checked ? V.add(v) : V.delete(v); draw(); });
    return h('label', { class: 'small' }, cb, String(v));
  }));
  const modeSeg = segCtrl([['edit', '改數值'], ['p', '設定 p'], ['q', '設定 q']], mode, (k) => { mode = k; }, '模式');
  const showSeg = segCtrl([[4, '顯示 4-path'], [8, '8-path'], ['m', 'm-path']], show, (k) => { show = k; draw(); }, '顯示');
  function draw() {
    grid.innerHTML = '';
    const path = shortestPath(g, V, p, q, show);
    const on = new Set((path || []).map(([r, c]) => r + ',' + c));
    g.forEach((row, r) => row.forEach((v, c) => {
      const isP = r === p[0] && c === p[1], isQ = r === q[0] && c === q[1];
      const b = h('button', { type: 'button', class: (V.has(v) ? 'inV ' : '') + (on.has(r + ',' + c) ? 'on4 ' : '') + (isP ? 'isP ' : '') + (isQ ? 'isQ' : ''), 'aria-label': `(${r + 1},${c + 1}) = ${v}` }, isP ? 'p' : isQ ? 'q' : String(v));
      b.addEventListener('click', () => {
        if (mode === 'edit') g[r][c] = (g[r][c] + 1) % 4;
        else if (mode === 'p') p = [r, c]; else q = [r, c];
        draw();
      });
      grid.appendChild(b);
    }));
    const L = [4, 8, 'm'].map((k) => { const pp = shortestPath(g, V, p, q, k); return pp ? pp.length - 1 : '冇'; });
    res.innerHTML = `p=(${p[0] + 1},${p[1] + 1}) 值 ${g[p[0]][p[1]]}，q=(${q[0] + 1},${q[1] + 1}) 值 ${g[q[0]][q[1]]}<br>最短長度：4-path <b>${L[0]}</b> · 8-path <b>${L[1]}</b> · m-path <b>${L[2]}</b>　｜ D₄=${Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1])}，D₈=${Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]))}`;
  }
  el.append(h('div', { class: 'ctrl' }, vBox, modeSeg), h('div', { class: 'ctrl' }, showSeg),
    h('div', { class: 'legend' }, h('span', { style: { '--c': 'var(--accent-2)' } }, '屬於 V'), h('span', { style: { '--c': 'var(--ok)' } }, '顯示中的最短 path'), h('span', { style: { '--c': 'var(--accent)' } }, 'p / q')),
    h('div', { style: { overflowX: 'auto', marginTop: '8px' } }, grid), res,
    h('p', { class: 'small muted' }, '預設 V = {1,2}：同一對點，4-path 11、8-path 5、m-path 7 —— 三種 adjacency 差好遠。試吓改 V 或者撳格仔改數值。'));
  draw();
};

/* L3: intensity transformation explorer */
DEMOS.transform = (el) => {
  demoHead(el, 'L3 · interactive', 'Intensity transformation explorer', '揀 T(r)，睇曲線、圖像同 histogram 點變');
  let base = 'dark', type = 'gamma', gam = 0.5, T = 128, r1 = 60, r2 = 190;
  const src = () => variant(makeImage('scene'), base);
  const cvIn = grayCanvas(), cvOut = grayCanvas(), curve = plotCanvas(260, 220), hIn = plotCanvas(260, 110), hOut = plotCanvas(260, 110);
  const gS = slider('γ', 0.1, 5, 0.05, gam, (v) => v.toFixed(2)), tS = slider('T', 0, 255, 1, T), r1S = slider('r₁ (→0)', 0, 254, 1, r1), r2S = slider('r₂ (→255)', 1, 255, 1, r2);
  const ctrlBox = h('div', { class: 'ctrl' });
  const Tfun = (r) => {
    if (type === 'neg') return 255 - r;
    if (type === 'log') return (255 / Math.log(256)) * Math.log(1 + r);
    if (type === 'gamma') return 255 * (r / 255) ** gam;
    if (type === 'thr') return r < T ? 0 : 255;
    if (type === 'stretch') return r <= r1 ? 0 : r >= r2 ? 255 : ((r - r1) / (r2 - r1)) * 255;
    return r;
  };
  const render = throttleRAF(() => {
    gam = +gS.inp.value; T = +tS.inp.value; r1 = Math.min(+r1S.inp.value, +r2S.inp.value - 1); r2 = +r2S.inp.value;
    ctrlBox.innerHTML = '';
    if (type === 'gamma') ctrlBox.append(gS.el, h('span', { class: 'small muted' }, gam < 1 ? 'γ<1：拉闊暗部（變光）' : gam > 1 ? 'γ>1：拉闊亮部（變暗、對比↑）' : 'identity'));
    if (type === 'thr') ctrlBox.append(tS.el);
    if (type === 'stretch') ctrlBox.append(r1S.el, r2S.el);
    if (type === 'log') ctrlBox.append(h('span', { class: 'small muted' }, 's = c·log(1+r)，c = 255 / log 256'));
    if (type === 'neg') ctrlBox.append(h('span', { class: 'small muted' }, 's = L − 1 − r'));
    const a = src(), b = new Float32Array(a.length); const lut = []; for (let r = 0; r < 256; r++) lut.push(Tfun(r));
    for (let i = 0; i < a.length; i++) b[i] = lut[Math.round(a[i])];
    drawGray(cvIn, a); drawGray(cvOut, b);
    drawCurves(curve, [{ pts: lut.map((s, r) => [r, s]), color: cssVar('--accent') }, { pts: [[0, 0], [255, 255]], color: cssVar('--line'), width: 1 }], { xmax: 255, ymax: 255, yticks: [0, 128, 255], xticks: [[0, '0'], [128, '128'], [240, '255']] });
    drawHist(hIn, histogram(a, 64), 'input histogram'); drawHist(hOut, histogram(b, 64), 'output histogram');
  });
  [gS, tS, r1S, r2S].forEach((s) => s.inp.addEventListener('input', render));
  el.append(
    h('div', { class: 'ctrl' }, segCtrl([['dark', '暗圖'], ['bright', '光圖（washed-out）'], ['low', 'low contrast']], base, (k) => { base = k; render(); }, '原圖')),
    h('div', { class: 'ctrl' }, segCtrl([['neg', 'Negative'], ['log', 'Log'], ['gamma', 'Gamma'], ['stretch', 'Contrast stretch'], ['thr', 'Threshold']], type, (k) => { type = k; render(); }, '轉換')),
    ctrlBox,
    h('div', { class: 'canvas-row' }, fig(cvIn, 'input r'), fig(cvOut, 'output s = T(r)'), fig(curve, 'T(r)')),
    h('div', { class: 'canvas-row' }, fig(hIn, ''), fig(hOut, '')),
    h('p', { class: 'small muted' }, '試：暗圖 → γ = 0.4 或 log；光圖 → γ = 3；low contrast → contrast stretch r₁=100、r₂=165。'));
  render();
};

/* L3: histogram equalization calculator + image demo */
DEMOS.he = (el) => {
  demoHead(el, 'L3 · interactive', 'Histogram equalization 計算機', '改 n_k，即刻見到每一步；亦可以睇真實圖像效果');
  const n0 = [790, 1023, 850, 656, 329, 245, 122, 81]; // textbook example, MN = 4096
  const inputs = n0.map((v, k) => h('input', { type: 'text', class: 'num sm', value: v, inputmode: 'numeric', 'aria-label': 'n' + k }));
  const tbl = h('div', {});
  const hb = plotCanvas(260, 120), ha = plotCanvas(260, 120);
  const calc = () => {
    const n = inputs.map((i) => Math.max(0, Math.round(parseNum(i.value) || 0)));
    const MN = n.reduce((a, b) => a + b, 0) || 1;
    let cum = 0;
    const rows = n.map((nk, k) => { cum += nk; const cdf = cum / MN; return [k, nk, fmt(nk / MN, 4), fmt(cdf, 4), fmt(cdf * 7, 3), Math.round(cdf * 7 + 1e-9)]; });
    const hist = Array(8).fill(0); rows.forEach((r) => { hist[r[5]] += r[1]; });
    tbl.innerHTML = `<p class="small">MN = ${MN}</p>` + rowsTable(['r<sub>k</sub>', 'n<sub>k</sub>', 'p<sub>r</sub>', 'CDF', 'CDF×7', 's<sub>k</sub>'], rows) + rowsTable(['s', 0, 1, 2, 3, 4, 5, 6, 7], [['n', ...hist]]);
    drawHist(hb, Float64Array.from(n), 'before'); drawHist(ha, Float64Array.from(hist), 'after');
  };
  inputs.forEach((i) => i.addEventListener('input', calc));
  // image part
  const cvA = grayCanvas(), cvB = grayCanvas(), hiA = plotCanvas(260, 110), hiB = plotCanvas(260, 110);
  const imgPart = () => {
    const a = variant(makeImage('scene'), 'dark');
    const hst = histogram(a, 256); const MN = a.length; let cum = 0; const lut = [];
    for (let k = 0; k < 256; k++) { cum += hst[k]; lut.push(Math.round((255 * cum) / MN)); }
    const b = a.map((v) => lut[Math.round(v)]);
    drawGray(cvA, a); drawGray(cvB, b); drawHist(hiA, histogram(a, 64), 'dark input'); drawHist(hiB, histogram(b, 64), 'equalized');
  };
  el.append(h('div', { class: 'num-inputs' }, ...inputs.map((inp, k) => h('label', {}, 'n' + k, inp))),
    h('div', { class: 'canvas-row', style: { marginTop: '8px' } }, fig(hb, 'input histogram (3-bit)'), fig(ha, 'equalized')), tbl,
    h('details', { class: 'answer', style: { marginTop: '10px' } }, h('summary', {}, '睇 8-bit 真實圖像的 HE 效果'),
      h('div', { class: 'answer-body' }, h('div', { class: 'canvas-row' }, fig(cvA, 'dark image'), fig(cvB, 'after HE')), h('div', { class: 'canvas-row' }, fig(hiA, ''), fig(hiB, '')),
        h('p', { class: 'small muted' }, '留意：HE 後 histogram 拉闊咗但唔係完全平；暗部 noise / texture 都被放大。'))));
  calc();
  $('details', el).addEventListener('toggle', function once(e) { if (e.target.open) { imgPart(); } }, { once: true });
};

/* L3: bit planes with hidden LSB watermark */
DEMOS.bitplane = (el) => {
  demoHead(el, 'L3 · interactive', 'Bit-plane slicing（隱藏 watermark）', 'Plane 8 = MSB；watermark 藏喺 plane 1');
  const base = makeImage('scene');
  const wm = document.createElement('canvas'); wm.width = wm.height = N_IMG;
  const g = wm.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, N_IMG, N_IMG); g.fillStyle = '#fff'; g.font = 'bold 54px Georgia, serif'; g.textAlign = 'center'; g.fillText('4421', N_IMG / 2, 140);
  const w = canvasToGray(wm);
  const img = new Uint8Array(base.length);
  for (let i = 0; i < img.length; i++) img[i] = (Math.round(base[i]) & 0xfe) | (w[i] > 128 ? 1 : 0);
  const planes = h('div', { class: 'canvas-row' });
  for (let k = 8; k >= 1; k--) {
    const cv = grayCanvas(); cv.style.maxWidth = '120px';
    const arr = new Float32Array(img.length); for (let i = 0; i < img.length; i++) arr[i] = ((img[i] >> (k - 1)) & 1) * 255;
    drawGray(cv, arr); planes.appendChild(fig(cv, 'plane ' + k + (k === 8 ? ' (MSB)' : k === 1 ? ' (LSB)' : '')));
  }
  const rec = grayCanvas(); const kS = slider('保留高位 planes 數', 1, 8, 1, 4);
  const info = h('span', { class: 'readout' });
  const draw = () => { const k = +kS.inp.value; const mask = (0xff << (8 - k)) & 0xff; const arr = new Float32Array(img.length); for (let i = 0; i < img.length; i++) arr[i] = img[i] & mask; drawGray(rec, arr); info.textContent = `storage = ${k}/8 = ${(k / 8).toFixed(3)}`; };
  kS.inp.addEventListener('input', draw);
  const orig = grayCanvas(); drawGray(orig, Float32Array.from(img));
  el.append(h('div', { class: 'canvas-row' }, fig(orig, '原圖（肉眼睇唔到 watermark）'), fig(rec, '只用高位 planes 重建')), h('div', { class: 'ctrl' }, kS.el, info), planes,
    h('p', { class: 'small muted' }, '高位 planes 有主要視覺資訊；低位似 noise —— 但 plane 1（LSB）藏住一個 watermark，肉眼喺原圖完全睇唔到。'));
  draw();
};

/* L4: correlation / convolution stepper */
DEMOS.conv = (el) => {
  demoHead(el, 'L4 · interactive', 'Correlation vs convolution 逐格睇', '撳 output 任何一格，睇點計');
  const f = [[1, 2, 3, 4, 5, 6], [2, 4, 6, 8, 6, 4], [3, 6, 9, 9, 6, 3], [0, 0, 9, 9, 0, 0], [5, 5, 5, 1, 1, 1], [9, 0, 9, 0, 9, 0]];
  const KS = { sobel: [[1, 2, 1], [0, 0, 0], [-1, -2, -1]], diag: [[0, 1, 2], [-1, 0, 1], [-2, -1, 0]], lap: [[0, 1, 0], [1, -4, 1], [0, 1, 0]], box: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], sharp: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]] };
  let kname = 'sobel', op = 'corr', sel = [2, 2];
  const outBox = h('div', {}), detail = h('div', { class: 'readout', style: { marginTop: '8px' } });
  const pad = (r, c) => (r < 0 || c < 0 || r >= 6 || c >= 6 ? 0 : f[r][c]);
  const draw = () => {
    const k = KS[kname], kk = op === 'conv' ? rot180(k) : k;
    const out = f.map((row, r) => row.map((_, c) => { let s = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) s += kk[i + 1][j + 1] * pad(r + i, c + j); return s; }));
    outBox.innerHTML = '';
    const mats = h('div', { class: 'mats' });
    mats.appendChild(h('div', { html: '<div class="small muted">f（zero padding）</div>' + matHTML(f, { cls: (r, c) => (Math.abs(r - sel[0]) <= 1 && Math.abs(c - sel[1]) <= 1 ? (r === sel[0] && c === sel[1] ? 'hl2' : 'hl') : '') }) }));
    mats.appendChild(h('div', { html: `<div class="small muted">${op === 'conv' ? 'kernel rotate 180°' : 'kernel（原樣）'}</div>` + matHTML(kk) }));
    const ot = h('div', { html: `<div class="small muted">output（撳一格）</div>` + matHTML(out, { cls: (r, c) => (r === sel[0] && c === sel[1] ? 'hl2' : '') }) });
    $$('td', ot).forEach((td, i) => { td.style.cursor = 'pointer'; td.addEventListener('click', () => { sel = [Math.floor(i / 6), i % 6]; draw(); }); });
    mats.appendChild(ot);
    outBox.appendChild(mats);
    const terms = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) terms.push(`${pad(sel[0] + i, sel[1] + j)}×${kk[i + 1][j + 1]}`);
    detail.innerHTML = `(${sel[0] + 1},${sel[1] + 1})：${minus(terms.join(' + '))} = <b>${minus(out[sel[0]][sel[1]])}</b>`;
  };
  el.append(h('div', { class: 'ctrl' }, segCtrl([['corr', 'Correlation'], ['conv', 'Convolution']], op, (k) => { op = k; draw(); }, '運算'),
    segCtrl([['sobel', 'Sobel x'], ['diag', '斜 edge'], ['lap', 'Laplacian'], ['box', 'Box（未除 9）'], ['sharp', 'Sharpen']], kname, (k) => { kname = k; draw(); }, 'kernel')),
    outBox, detail, h('p', { class: 'small muted' }, 'Symmetric kernel（Laplacian、box、sharpen）兩者一樣；Sobel / 斜 edge 就差一個負號。'));
  draw();
};

/* L4: spatial filters on an image with noise */
DEMOS.spatial = (el) => {
  demoHead(el, 'L4 · interactive', 'Spatial filter playground', '加 noise，比較 box、Gaussian、median、sharpening');
  let noise = 'sp', filt = 'median', dens = 0.08, size = 3, sigma = 1.2, kU = 1.5;
  const cvN = grayCanvas(), cvF = grayCanvas();
  const dS = slider('noise 強度', 0, 0.3, 0.01, dens, (v) => v.toFixed(2)), sS = slider('size', 3, 7, 2, size), gS = slider('σ', 0.5, 3, 0.1, sigma, (v) => v.toFixed(1)), kS = slider('k', 0, 4, 0.1, kU, (v) => v.toFixed(1));
  const extra = h('div', { class: 'ctrl' });
  let noisy = null;
  const makeNoisy = () => {
    const a = makeImage('scene'); const o = new Float32Array(a.length); dens = +dS.inp.value;
    let seed = 12345; const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    for (let i = 0; i < a.length; i++) {
      if (noise === 'sp') { const u = rand(); o[i] = u < dens / 2 ? 0 : u < dens ? 255 : a[i]; }
      else if (noise === 'gauss') { const u1 = rand() || 1e-9, u2 = rand(); o[i] = a[i] + dens * 300 * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); }
      else o[i] = a[i];
    }
    noisy = o;
  };
  const render = throttleRAF(() => {
    size = +sS.inp.value; sigma = +gS.inp.value; kU = +kS.inp.value;
    makeNoisy();
    extra.innerHTML = '';
    let out, mode = 'clip';
    if (filt === 'box') { extra.append(sS.el); out = convolveImg(noisy, boxKernel(size)); }
    else if (filt === 'gauss') { extra.append(gS.el); out = convolveImg(noisy, gaussKernel(sigma)); }
    else if (filt === 'median') { extra.append(sS.el); out = medianImg(noisy, size); }
    else if (filt === 'lap') { const lap = convolveImg(noisy, [[1, 1, 1], [1, -8, 1], [1, 1, 1]]); out = noisy.map((v, i) => v - lap[i]); extra.append(h('span', { class: 'small muted' }, 'g = f − ∇²f（K8）')); }
    else if (filt === 'unsharp') { extra.append(kS.el, gS.el); const bl = convolveImg(noisy, gaussKernel(sigma)); out = noisy.map((v, i) => v + kU * (v - bl[i])); }
    else if (filt === 'sobel') { const gx = convolveImg(noisy, [[-1, -2, -1], [0, 0, 0], [1, 2, 1]]), gy = convolveImg(noisy, [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]); out = gx.map((v, i) => Math.abs(v) + Math.abs(gy[i])); mode = 'minmax'; }
    drawGray(cvN, noisy); drawGray(cvF, out, mode);
  });
  [dS, sS, gS, kS].forEach((s) => s.inp.addEventListener('input', render));
  el.append(h('div', { class: 'ctrl' }, segCtrl([['sp', 'Salt & pepper'], ['gauss', 'Gaussian noise'], ['none', '冇 noise']], noise, (k) => { noise = k; render(); }, 'noise'), dS.el),
    h('div', { class: 'ctrl' }, segCtrl([['box', 'Box'], ['gauss', 'Gaussian'], ['median', 'Median'], ['lap', 'Laplacian sharpen'], ['unsharp', 'Unsharp / highboost'], ['sobel', 'Sobel |∇f|']], filt, (k) => { filt = k; render(); }, 'filter')),
    extra, h('div', { class: 'canvas-row' }, fig(cvN, 'input'), fig(cvF, 'output')),
    h('p', { class: 'small muted' }, 'Salt & pepper：median 幾乎完全清走、box/Gaussian 只係攤開成灰點。Sharpening 對有 noise 的圖會放大 noise。'));
  render();
};

/* L5: 4-point DFT calculator */
DEMOS.dft4 = (el) => {
  demoHead(el, 'L5 · interactive', '4-point DFT 計算機', 'e^{−j2πux/4} = (−j)^{ux}');
  const f0 = [1, 2, 4, 4];
  const inputs = f0.map((v, i) => h('input', { type: 'text', class: 'num sm', value: v, 'aria-label': 'f(' + i + ')' }));
  const out = h('div', {}); const plot = plotCanvas(260, 200);
  const calc = () => {
    const f = inputs.map((i) => parseNum(i.value) || 0);
    const F = [0, 1, 2, 3].map((u) => { let re = 0, im = 0; for (let x = 0; x < 4; x++) { const a = (-2 * Math.PI * u * x) / 4; re += f[x] * Math.cos(a); im += f[x] * Math.sin(a); } return [(Math.round(re * 1e9) / 1e9) || 0, (Math.round(im * 1e9) / 1e9) || 0]; });
    const cstr = ([re, im]) => `${fmt(re, 3)} ${im < 0 ? '−' : '+'} ${fmt(Math.abs(im), 3)}j`;
    out.innerHTML = rowsTable(['u', 'F(u)', '|F(u)|', 'phase (°)'], F.map((c, u) => [u, cstr(c), fmt(Math.hypot(c[0], c[1]), 3), Math.hypot(c[0], c[1]) < 1e-9 ? '—' : fmt((Math.atan2(c[1], c[0]) * 180) / Math.PI, 2)])) +
      `<p class="small mono">F(1) = (f0 − f2) − j(f1 − f3) = (${fmt(f[0])} − ${fmt(f[2])}) − j(${fmt(f[1])} − ${fmt(f[3])})；F(3) = F*(1) ✓</p>`;
    const mx = Math.max(1, ...F.map((c) => Math.max(Math.abs(c[0]), Math.abs(c[1]))));
    const ctx = plotBegin(plot), W = plot._w, H = plot._h, cx = W / 2, cy = H / 2, sc = (Math.min(W, H) / 2 - 20) / mx;
    ctx.strokeStyle = cssVar('--line'); ctx.beginPath(); ctx.moveTo(10, cy); ctx.lineTo(W - 10, cy); ctx.moveTo(cx, 10); ctx.lineTo(cx, H - 10); ctx.stroke();
    ctx.font = '11px "IBM Plex Mono", monospace'; ctx.fillStyle = cssVar('--ink-3'); ctx.fillText('Re', W - 26, cy - 4); ctx.fillText('Im', cx + 4, 18);
    F.forEach(([re, im], u) => { ctx.fillStyle = u === 0 ? cssVar('--amber') : cssVar('--accent'); ctx.beginPath(); ctx.arc(cx + re * sc, cy - im * sc, 5, 0, Math.PI * 2); ctx.fill(); ctx.fillText('F(' + u + ')', cx + re * sc + 7, cy - im * sc - 6); });
  };
  inputs.forEach((i) => i.addEventListener('input', calc));
  el.append(h('div', { class: 'num-inputs' }, ...inputs.map((inp, i) => h('label', {}, 'f(' + i + ')', inp))), h('div', { class: 'canvas-row', style: { marginTop: '8px' } }, h('div', { style: { flex: '1 1 260px', minWidth: 0 } }, out), fig(plot, 'complex plane')),
    h('p', { class: 'small muted' }, '預設 = slides 例子 f = [1, 2, 4, 4]：F(0)=11、F(1)=−3+2j。改數字即刻重計。'));
  calc();
};

/* L5: magnitude / phase swap */
DEMOS.phase = (el) => {
  demoHead(el, 'L5 · interactive', 'Spectrum vs phase：交換實驗', '邊個決定「睇落似邊張」？');
  const cv = [grayCanvas(), grayCanvas(), grayCanvas(), grayCanvas(), grayCanvas(), grayCanvas()];
  const compute = () => {
    const A = makeImage('pattern'), B = makeImage('scene');
    const FA = spectrumOf(A), FB = spectrumOf(B);
    const mix = (mag, ph) => { const re = new Float64Array(mag.re.length), im = new Float64Array(mag.re.length); for (let i = 0; i < re.length; i++) { const m = Math.hypot(mag.re[i], mag.im[i]), p = Math.atan2(ph.im[i], ph.re[i]); re[i] = m * Math.cos(p); im[i] = m * Math.sin(p); } return inverseCentered(re, im); };
    drawGray(cv[0], A); drawGray(cv[1], B); drawGray(cv[2], logMag(FA.re, FA.im), 'minmax'); drawGray(cv[3], logMag(FB.re, FB.im), 'minmax');
    drawGray(cv[4], mix(FB, FA), 'minmax'); drawGray(cv[5], mix(FA, FB), 'minmax');
  };
  const btn = h('button', { class: 'btn primary sm', type: 'button' }, '計算（FFT）');
  const area = h('div', { hidden: true }, h('div', { class: 'canvas-row' }, fig(cv[0], 'A'), fig(cv[1], 'B')), h('div', { class: 'canvas-row' }, fig(cv[2], 'log|F_A|（centred）'), fig(cv[3], 'log|F_B|')),
    h('div', { class: 'canvas-row' }, fig(cv[4], '|F_B| + phase of A'), fig(cv[5], '|F_A| + phase of B')),
    h('p', { class: 'small muted' }, '結果似 phase 的來源 → phase 決定物件位置同形狀（image phase matters）。'));
  btn.addEventListener('click', () => { area.hidden = false; btn.remove(); setTimeout(compute, 20); });
  el.append(btn, area);
};

/* L5: H(D) profiles */
DEMOS.profiles = (el) => {
  demoHead(el, 'L5 · interactive', 'Filter transfer function 剖面 H(D)', '比較 ideal、Gaussian、Butterworth');
  let hp = false;
  const c = plotCanvas(440, 240);
  const dS = slider('D₀', 10, 100, 1, 40), nS = slider('n', 1, 10, 1, 2);
  const draw = throttleRAF(() => {
    const D0 = +dS.inp.value, n = +nS.inp.value;
    const xs = Array.from({ length: 301 }, (_, i) => (i / 300) * 150);
    const mk = (t) => xs.map((D) => [D, Hfun(hp ? t.replace('L', 'H') : t, D, D0, n)]);
    drawCurves(c, [
      { pts: mk('ILPF'), color: cssVar('--bad'), label: hp ? 'IHPF' : 'ILPF', labelAt: 0.75 },
      { pts: mk('GLPF'), color: cssVar('--accent'), label: hp ? 'GHPF' : 'GLPF', labelAt: 0.55 },
      { pts: mk('BLPF'), color: cssVar('--tip'), label: (hp ? 'BHPF' : 'BLPF') + ' n=' + n, labelAt: 0.35 },
    ], { xmax: 150, ymax: 1, yticks: [0, 0.5, 1], xticks: [[0, '0'], [D0, 'D₀'], [145, 'D']], vlines: [[D0, '']], dots: hp ? [[D0, 1 - 0.6065, '0.393'], [D0, 0.5, '0.5']] : [[D0, 0.6065, '0.607'], [D0, 0.5, '0.5']] });
  });
  [dS, nS].forEach((s) => s.inp.addEventListener('input', draw));
  el.append(h('div', { class: 'ctrl' }, segCtrl([['lp', 'Lowpass'], ['hp', 'Highpass']], 'lp', (k) => { hp = k === 'hp'; draw(); }, 'type'), dS.el, nS.el), c,
    h('p', { class: 'small muted' }, '喺 D = D₀：Gaussian LPF = 0.607、Butterworth = 0.5（任何 n）。n 越大越似 ideal（ringing 越明顯）。'));
  draw();
};

/* L5: frequency filtering lab + filter-to-result matching challenge */
DEMOS.freqlab = (el) => {
  demoHead(el, 'L5 · interactive', 'Frequency-domain filtering lab', 'g = IDFT{ H(u,v) F(u,v) }');
  let imgKind = 'pattern', type = 'ILPF', disp = 'clip';
  let spec = null;
  const cvIn = grayCanvas(), cvS = grayCanvas(), cvH = grayCanvas(), cvOut = grayCanvas();
  const dS = slider('D₀', 2, 120, 1, 30), nS = slider('n', 1, 10, 1, 2), wS = slider('band 闊度', 4, 60, 1, 16);
  const extra = h('div', { class: 'ctrl' });
  const area = h('div', { hidden: true });
  const ensure = () => { if (!spec) { const img = makeImage(imgKind); drawGray(cvIn, img); spec = spectrumOf(img); drawGray(cvS, logMag(spec.re, spec.im), 'minmax'); } };
  const render = throttleRAF(() => {
    ensure();
    extra.innerHTML = '';
    extra.append(dS.el);
    if (type[0] === 'B' && type !== 'BAND') extra.append(nS.el);
    if (type === 'BAND') extra.append(wS.el);
    if (type === 'HFE') extra.append(h('span', { class: 'small muted' }, 'k₁ = 0.5、k₂ = 0.75，用 GHPF'));
    const { out, H } = filterImage(spec, type, +dS.inp.value, +nS.inp.value, +wS.inp.value);
    drawGray(cvH, H.map((v) => v * 255)); drawGray(cvOut, out, disp);
  });
  [dS, nS, wS].forEach((s) => s.inp.addEventListener('input', render));
  const start = h('button', { class: 'btn primary sm', type: 'button' }, '開始（計 FFT）');
  start.addEventListener('click', () => { area.hidden = false; start.remove(); setTimeout(render, 20); });
  area.append(
    h('div', { class: 'ctrl' }, segCtrl([['pattern', 'Test pattern'], ['scene', 'Scene']], imgKind, (k) => { imgKind = k; spec = null; render(); }, 'image'),
      segCtrl([['clip', '顯示：clip'], ['minmax', '顯示：min–max scale']], disp, (k) => { disp = k; render(); }, '顯示')),
    h('div', { class: 'ctrl' }, segCtrl([['ILPF', 'ILPF'], ['GLPF', 'GLPF'], ['BLPF', 'BLPF'], ['IHPF', 'IHPF'], ['GHPF', 'GHPF'], ['BHPF', 'BHPF'], ['BAND', 'Band-pass'], ['HFE', 'High-freq emphasis']], type, (k) => { type = k; render(); }, 'filter')),
    extra,
    h('div', { class: 'canvas-row' }, fig(cvIn, 'f(x,y)'), fig(cvS, 'log|F(u,v)| centred'), fig(cvH, 'H(u,v)'), fig(cvOut, 'g(x,y)')),
    h('p', { class: 'small muted' }, '試：ILPF D₀ = 10 → 好模糊 + 明顯 ringing；換 GLPF 同一 D₀ → 冇 ringing。Highpass 用 clip 顯示會好似考試圖咁黑底白 edges。'),
    matchChallenge());
  el.append(start, area);

  function matchChallenge() {
    const box = h('div', { class: 'panel', style: { marginTop: '12px' } }, h('h3', {}, '配對挑戰（考試常見認圖題）'),
      h('p', { class: 'small muted' }, '5 張濾波結果亂序排列，揀返每張用咗邊個 filter。'));
    const btn = h('button', { class: 'btn sm', type: 'button' }, '出一題');
    const stage = h('div', {});
    btn.addEventListener('click', () => {
      ensure();
      const specs = [['ILPF', 20, 'ILPF D₀=20'], ['ILPF', 40, 'ILPF D₀=40'], ['IHPF', 10, 'IHPF D₀=10'], ['IHPF', 40, 'IHPF D₀=40'], ['BAND', 30, 'Band-pass']];
      const order = shuffle(specs.map((_, i) => i));
      stage.innerHTML = '';
      const row = h('div', { class: 'canvas-row' });
      const sels = [];
      order.forEach((si, k) => {
        const [t, d0] = specs[si];
        const { out } = filterImage(spec, t, d0, 2, 14);
        const cv = grayCanvas(); cv.style.maxWidth = '150px'; drawGray(cv, out, t === 'BAND' ? 'minmax' : 'clip');
        const sel = h('select', { 'aria-label': '圖 ' + String.fromCharCode(98 + k) + ' 的 filter' }, h('option', { value: '' }, '揀 filter'), ...specs.map((s, j) => h('option', { value: String(j) }, s[2])));
        sels.push([sel, si]);
        row.appendChild(h('figure', {}, cv, h('figcaption', {}, '(' + String.fromCharCode(98 + k) + ')'), sel));
      });
      const res = h('div', { class: 'result-line', hidden: true });
      const chk = h('button', { class: 'btn primary sm', type: 'button' }, '檢查');
      chk.addEventListener('click', () => {
        let ok = 0; sels.forEach(([s, si]) => { const good = s.value === String(si); s.classList.toggle('good', good); s.classList.toggle('badv', !good); if (good) ok++; });
        res.hidden = false; res.className = 'result-line ' + (ok === 5 ? 'ok' : 'bad'); res.textContent = `${ok}/5 正確。` + (ok < 5 ? '提示：lowpass 模糊（D₀ 細更模糊）；highpass 黑底（D₀ 細保留更多）；band-pass 灰底波紋。' : '');
      });
      stage.append(row, h('div', { class: 'row', style: { marginTop: '8px' } }, chk), res);
    });
    box.append(btn, stage);
    return box;
  }
};

function mountDemo(el, name) {
  const fn = DEMOS[name];
  if (!fn || el.dataset.mounted) return;
  el.dataset.mounted = '1';
  el.innerHTML = '';
  try { fn(el); } catch (e) { console.error(e); el.textContent = '互動示範載入失敗。'; }
}
