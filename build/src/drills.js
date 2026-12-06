/* ===================== calculation drills (worked steps + progressive hints) ===================== */
function matHTML(m, o = {}) {
  const rows = m.length, cols = m[0].length;
  let s = '<table class="mat">';
  if (o.colLabels) s += '<tr><th>' + (o.corner || '') + '</th>' + o.colLabels.map((c) => `<th>${c}</th>`).join('') + '</tr>';
  for (let r = 0; r < rows; r++) {
    s += '<tr>';
    if (o.rowLabels) s += `<th>${o.rowLabels[r]}</th>`;
    for (let c = 0; c < cols; c++) {
      const key = r + ',' + c;
      const cls = o.cls ? (o.cls(r, c) || '') : '';
      s += `<td class="${cls}">${minus(m[r][c])}</td>`;
    }
    s += '</tr>';
  }
  return s + '</table>';
}
const rowsTable = (head, rows) => '<div class="table-wrap"><table><tr>' + head.map((x) => `<th>${x}</th>`).join('') + '</tr>' + rows.map((r) => '<tr>' + r.map((x) => `<td class="mono">${minus(x)}</td>`).join('') + '</tr>').join('') + '</table></div>';
const nearHalf = (x) => Math.abs((x % 1) - 0.5) < 0.012;
const r2 = (x) => Math.round(x * 100) / 100;
const r3 = (x) => Math.round(x * 1000) / 1000;

/* ---------- shortest 4 / 8 / m path (BFS) ---------- */
function shortestPath(g, V, p, q, kind) {
  const R = g.length, C = g[0].length;
  const inV = (r, c) => r >= 0 && r < R && c >= 0 && c < C && V.has(g[r][c]);
  if (!inV(p[0], p[1]) || !inV(q[0], q[1])) return null;
  const key = (r, c) => r * C + c;
  const prev = new Map([[key(p[0], p[1]), -1]]);
  const dq = [p];
  while (dq.length) {
    const [r, c] = dq.shift();
    if (r === q[0] && c === q[1]) break;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr, nc = c + dc;
      if (!inV(nr, nc) || prev.has(key(nr, nc))) continue;
      const diag = dr && dc;
      if (kind === 4 && diag) continue;
      if (kind === 'm' && diag && (inV(r, nc) || inV(nr, c))) continue;
      prev.set(key(nr, nc), key(r, c)); dq.push([nr, nc]);
    }
  }
  if (!prev.has(key(q[0], q[1]))) return null;
  const path = []; let k = key(q[0], q[1]);
  while (k !== -1) { path.push([Math.floor(k / C), k % C]); k = prev.get(k); }
  return path.reverse();
}

/* ---------- generators ---------- */
function genHE() {
  for (let tries = 0; tries < 400; tries++) {
    const sizes = [[40, 25], [50, 20], [30, 20], [40, 30], [50, 40], [20, 20], [25, 40], [40, 50]];
    const [M, N] = pick(sizes);
    const MN = M * N;
    const unit = MN % 100 === 0 ? (MN >= 1000 ? 10 : 5) : (MN % 16 === 0 ? 16 : 1);
    const w = Array.from({ length: 8 }, () => Math.random() ** 1.6 + 0.05);
    const shape = pick(['dark', 'bright', 'mid', 'any']);
    if (shape === 'dark') w.forEach((x, i) => { w[i] = x * (8 - i) ** 1.3; });
    if (shape === 'bright') w.forEach((x, i) => { w[i] = x * (i + 1) ** 1.3; });
    if (shape === 'mid') w.forEach((x, i) => { w[i] = x * (4 - Math.abs(3.5 - i)) ** 1.5; });
    const sw = w.reduce((a, b) => a + b, 0);
    let n = w.map((x) => Math.max(unit, Math.round((x / sw) * MN / unit) * unit));
    let diff = MN - n.reduce((a, b) => a + b, 0);
    const big = n.indexOf(Math.max(...n));
    n[big] += diff;
    if (n.some((x) => x <= 0)) continue;
    let cum = 0;
    const rows = n.map((nk, k) => { cum += nk; const cdf = cum / MN; return { k, nk, p: nk / MN, cdf, x7: cdf * 7 }; });
    if (rows.some((r) => nearHalf(r.x7))) continue;
    rows.forEach((r) => { r.s = Math.round(r.x7); });
    const hist = Array(8).fill(0); rows.forEach((r) => { hist[r.s] += r.nk; });
    if (new Set(rows.map((r) => r.s)).size > 7) continue; // want at least one merge
    return { M, N, MN, n, rows, hist };
  }
  return genHE();
}

function genSpec() {
  for (let tries = 0; tries < 500; tries++) {
    const MN = pick([1000, 2000]);
    const w = Array.from({ length: 8 }, (_, i) => (Math.random() + 0.2) * (8 - i));
    const sw = w.reduce((a, b) => a + b, 0);
    let n = w.map((x) => Math.max(10, Math.round((x / sw) * MN / 10) * 10));
    n[0] += MN - n.reduce((a, b) => a + b, 0);
    if (n.some((x) => x <= 0)) continue;
    // specified histogram: zeros at the start, mass in the upper half (like the slides)
    const zeros = rnd(1, 3);
    const pzRaw = Array.from({ length: 8 }, (_, i) => (i < zeros ? 0 : rnd(1, 6)));
    const sp = pzRaw.reduce((a, b) => a + b, 0);
    let pz = pzRaw.map((x) => Math.round((x / sp) * 100) / 100);
    const fix = r2(1 - pz.reduce((a, b) => a + b, 0)); pz[7] = r2(pz[7] + fix);
    if (pz[7] < 0) continue;
    let cum = 0; const s = n.map((nk) => { cum += nk; return (cum / MN) * 7; });
    if (s.some(nearHalf)) continue;
    let cz = 0; const G = pz.map((p) => { cz += p; return cz * 7; });
    if (G.some(nearHalf)) continue;
    const sR = s.map(Math.round), GR = G.map(Math.round);
    const z = sR.map((sk) => { let best = 0, bd = 1e9; GR.forEach((gq, q) => { const d = Math.abs(gq - sk); if (d < bd) { bd = d; best = q; } }); return best; });
    if (new Set(z).size < 4) continue;
    return { MN, n, pz, s, G, sR, GR, z };
  }
  return genSpec();
}

const KERNELS = [
  { name: 'Sobel (x / rows)', k: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]] },
  { name: 'Sobel (y / cols)', k: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]] },
  { name: '2022 Q3 h', k: [[1, 2, 1], [0, 0, 0], [-1, -2, -1]] },
  { name: 'Laplacian K4', k: [[0, 1, 0], [1, -4, 1], [0, 1, 0]] },
  { name: 'diagonal edge', k: [[0, 1, 2], [-1, 0, 1], [-2, -1, 0]] },
  { name: 'random', k: null },
];
function genConv() {
  const f = Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => rnd(0, 9)));
  let K = pick(KERNELS);
  let k = K.k;
  if (!k) {
    do { k = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => rnd(-2, 2))); }
    while (JSON.stringify(k) === JSON.stringify(rot180(k)));
    K = { name: 'random', k };
  }
  const r = rnd(1, 3), c = rnd(1, 3); // 0-based centre
  const win = [-1, 0, 1].map((dr) => [-1, 0, 1].map((dc) => f[r + dr][c + dc]));
  const kr = rot180(k);
  const corr = sum2(win, k), conv = sum2(win, kr);
  return { f, k, kr, r, c, win, corr, conv, kname: K.name };
}
function rot180(k) { return k.slice().reverse().map((row) => row.slice().reverse()); }
function sum2(a, b) { let s = 0; for (let i = 0; i < a.length; i++) for (let j = 0; j < a[0].length; j++) s += a[i][j] * b[i][j]; return s; }

function genOrder() {
  const noisy = Math.random() < 0.5;
  const f = Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => (noisy && Math.random() < 0.25 ? pick([0, 9]) : rnd(1, 8))));
  const type = pick(['median', 'median', 'median', 'max', 'min']);
  const out = [], sorted = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
    const w = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) w.push(f[r + i][c + j]);
    const sw = w.slice().sort((a, b) => a - b);
    sorted.push(sw);
    out.push(type === 'median' ? sw[4] : type === 'max' ? sw[8] : sw[0]);
  }
  return { f, type, out, sorted };
}

function genPath() {
  const Vs = [[1, 2], [2, 3], [0, 1, 2], [1, 2, 3], [1, 3]];
  for (let tries = 0; tries < 2000; tries++) {
    const n = pick([5, 5, 6]);
    const g = Array.from({ length: n }, () => Array.from({ length: n }, () => rnd(0, 3)));
    const V = new Set(pick(Vs));
    const cells = []; g.forEach((row, r) => row.forEach((v, c) => { if (V.has(v)) cells.push([r, c]); }));
    if (cells.length < 6) continue;
    const p = pick(cells), q = pick(cells);
    if (Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])) < 3) continue;
    const P4 = shortestPath(g, V, p, q, 4), P8 = shortestPath(g, V, p, q, 8), Pm = shortestPath(g, V, p, q, 'm');
    if (!P8) continue;
    const L = [P4 ? P4.length - 1 : null, P8.length - 1, Pm ? Pm.length - 1 : null];
    if (new Set(L.map(String)).size < 2) continue;
    return { g, V, p, q, P4, P8, Pm, L };
  }
  return genPath();
}

function genDFT() {
  const f = Array.from({ length: 4 }, () => rnd(0, 9));
  const F0 = f[0] + f[1] + f[2] + f[3];
  const re1 = f[0] - f[2], im1 = -(f[1] - f[3]);
  const F2 = f[0] - f[1] + f[2] - f[3];
  return { f, F0, re1, im1, F2, re3: re1, im3: -im1, mag1: Math.hypot(re1, im1) };
}

function genH() {
  const types = ['ILPF', 'GLPF', 'BLPF', 'IHPF', 'GHPF', 'BHPF'];
  const type = pick(types);
  const D0 = pick([10, 20, 30, 40, 50, 60]);
  const useCoord = Math.random() < 0.5;
  let D, u, v;
  if (useCoord) {
    const trip = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [15, 20, 25], [18, 24, 30], [20, 21, 29], [24, 32, 40], [30, 40, 50], [36, 48, 60]]);
    const sgn = () => (Math.random() < 0.5 ? -1 : 1);
    u = 128 + sgn() * trip[0]; v = 128 + sgn() * trip[1]; D = trip[2];
  } else D = Math.round(D0 * pick([0.5, 1, 1.5, 2, 3]));
  const n = pick([1, 2, 3]);
  let H;
  if (type === 'ILPF') H = D <= D0 ? 1 : 0;
  if (type === 'IHPF') H = D <= D0 ? 0 : 1;
  if (type === 'GLPF') H = Math.exp(-(D * D) / (2 * D0 * D0));
  if (type === 'GHPF') H = 1 - Math.exp(-(D * D) / (2 * D0 * D0));
  if (type === 'BLPF') H = 1 / (1 + (D / D0) ** (2 * n));
  if (type === 'BHPF') H = 1 / (1 + (D0 / D) ** (2 * n));
  return { type, D0, D, u, v, n, H, useCoord };
}

function genBit() {
  const v = rnd(1, 255);
  const k = rnd(1, 8);
  const keep = rnd(2, 5);
  const bits = []; for (let i = 8; i >= 1; i--) bits.push((v >> (i - 1)) & 1);
  const mask = (0xff << (8 - keep)) & 0xff;
  return { v, k, keep, bits, bk: (v >> (k - 1)) & 1, kept: v & mask, frac: keep / 8 };
}

function genGamma() {
  const t = pick(['gamma', 'gamma', 'log', 'stretch', 'neg']);
  if (t === 'gamma') {
    const r = rnd(10, 245), g = pick([0.3, 0.4, 0.5, 0.6, 1.5, 2, 2.5, 3]);
    return { t, r, g, s: 255 * (r / 255) ** g };
  }
  if (t === 'log') { const r = rnd(5, 250); const c = 255 / Math.log10(256); return { t, r, c, s: c * Math.log10(1 + r) }; }
  if (t === 'stretch') { const rmin = rnd(20, 80), rmax = rnd(140, 220), r = rnd(rmin, rmax); return { t, rmin, rmax, r, s: ((r - rmin) / (rmax - rmin)) * 255 }; }
  const L = pick([8, 16, 256]); const r = rnd(0, L - 1); return { t, L, r, s: L - 1 - r };
}

function genBilinear() {
  const A = rnd(0, 20) * 5, B = rnd(0, 20) * 5, C = rnd(0, 20) * 5, D = rnd(0, 20) * 5;
  const a = pick([0.2, 0.25, 0.4, 0.6, 0.75, 0.8]), b = pick([0.2, 0.25, 0.4, 0.6, 0.75, 0.8]);
  const R1 = (1 - a) * A + a * B, R2 = (1 - a) * C + a * D;
  const P = (1 - b) * R1 + b * R2;
  const nn = [[A, C], [B, D]][Math.round(a)][Math.round(b)];
  return { A, B, C, D, a, b, R1, R2, P, nn };
}

function genAffine() {
  let a;
  do { a = [rnd(-2, 3), rnd(-2, 3), rnd(-5, 5), rnd(-2, 3), rnd(-2, 3), rnd(-5, 5)]; } while (a[0] * a[4] - a[1] * a[3] === 0);
  const x0 = rnd(0, 3), y0 = rnd(0, 3), d1 = pick([1, 2, 3]), d2 = pick([1, 2, 3]);
  const src = [[x0, y0], [x0 + d1, y0], [x0, y0 + d2]];
  const T = ([x, y]) => [a[0] * x + a[1] * y + a[2], a[3] * x + a[4] * y + a[5]];
  const dst = src.map(T);
  const test = [rnd(0, 5), rnd(0, 5)];
  return { a, src, dst, d1, d2, test, testOut: T(test) };
}

function genLap() {
  const t = pick(['lap4', 'lap8', 'sobel', 'roberts']);
  const edge = Math.random() < 0.5;
  let w;
  if (edge) { const lo = rnd(0, 4) * 5, hi = lo + rnd(4, 12) * 5; const dir = pick(['h', 'v']); w = [0, 1, 2].map((i) => [0, 1, 2].map((j) => ((dir === 'h' ? i : j) >= rnd(1, 2) ? hi : lo))); }
  else w = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => rnd(0, 9)));
  const z = [w[0][0], w[0][1], w[0][2], w[1][0], w[1][1], w[1][2], w[2][0], w[2][1], w[2][2]];
  const K4 = [[0, 1, 0], [1, -4, 1], [0, 1, 0]], K8 = [[1, 1, 1], [1, -8, 1], [1, 1, 1]];
  const lap = sum2(w, t === 'lap8' ? K8 : K4);
  const gx = (z[6] + 2 * z[7] + z[8]) - (z[0] + 2 * z[1] + z[2]);
  const gy = (z[2] + 2 * z[5] + z[8]) - (z[0] + 2 * z[3] + z[6]);
  const rob = Math.abs(z[8] - z[4]) + Math.abs(z[7] - z[5]);
  return { t, w, z, lap, g: w[1][1] - lap, gx, gy, M: Math.abs(gx) + Math.abs(gy), rob };
}

function genQuick() {
  const t = pick(['storage', 'storage', 'levels', 'sep', 'size', 'avg', 'retina']);
  if (t === 'storage') { const M = pick([256, 512, 640, 800, 1024]), N = pick([256, 480, 512, 600, 768, 1024]), k = pick([1, 4, 6, 8]); return { t, M, N, k, ans: [M * N * k, M * N * k / 8], labels: ['bits', 'bytes'] }; }
  if (t === 'levels') { const k = rnd(1, 10); return { t, k, ans: [2 ** k, 2 ** k - 1], labels: ['L', '最大 intensity'] }; }
  if (t === 'sep') { const m = pick([3, 5, 7, 9, 11, 15]); return { t, m, ans: [r3((m * m) / (2 * m))], labels: ['advantage'] }; }
  if (t === 'size') { const M = rnd(8, 20), N = rnd(8, 20), m = pick([3, 5, 7]); const a = (m - 1) / 2; return { t, M, N, m, ans: [M - m + 1, N - m + 1, a, M + 2 * a], labels: ['valid rows', 'valid cols', '每邊 padding', 'full rows'] }; }
  if (t === 'avg') { const s = pick([4, 6, 8, 12, 16, 20]), K = pick([4, 9, 16, 25, 64, 100]); return { t, s, K, ans: [r3(s / Math.sqrt(K))], labels: ['σ'] }; }
  const H = pick([10, 15, 20, 30]), d = pick([50, 100, 150, 200]); return { t, H, d, ans: [r3((H / d) * 17)], labels: ['h (mm)'] };
}

/* ---------- drill definitions ---------- */
const DRILLS = [
  { id: 'restoration', l: 6, short: 'Restoration', title: 'Harmonic / Contraharmonic / Alpha-Trimmed', desc: 'A2 Q2/Q3 題型：3×3 窗口手計 Harmonic、Contraharmonic ($Q=+1$) 同 Alpha-Trimmed ($d=4$)。' },
  { id: 'wiener', l: 6, short: 'Wiener/Inv', title: 'Power Spectrum / Inverse / Wiener Filter', desc: 'A2 Q4(2) 題型：計 $S_g$、Inverse 雜訊功率 $S_n/|H|^2$ 同 Wiener 增益。' },
  { id: 'hsi', l: 7, short: 'RGB→HSI', title: 'RGB → HSI 色彩空間轉換', desc: 'A2 Q4(1) 題型：計 $H$（留意 $B>G$！）、$S$、$I$。' },
  { id: 'dm', l: 8, short: 'Delta Mod', title: 'Delta Modulation (DM) 表格', desc: 'A3 Q3 題型：逐步計 $\\dot{f}(1)\\dots\\dot{f}(4)$。' },
  { id: 'huffman', l: 8, short: 'Entropy/CR', title: 'Entropy / Compression Ratio / Redundancy', desc: 'A3 Q1 題型：計 $\\hat{H}$、$L_{\\text{avg}}$、$CR$、$R_D$。' },
  { id: 'otsu', l: 10, short: 'Otsu', title: "Otsu's Method 類間方差 $\\sigma_B^2(k)$", desc: 'A3 Q4/Q5 題型：計 $m_G$、各 $k$ 嘅 $\\sigma_B^2(k)$ 同最佳門檻 $k^*$。' },
  { id: 'pca', l: 12, short: 'PCA/Euler', title: 'PCA 重建誤差 & Region Descriptors', desc: 'L12 題型：計 PCA MSE、保留方差 %、Euler number $E=C-H$。' },
  { id: 'cnn', l: 13, short: 'Classifier/CNN', title: 'Min-Distance 決策邊界 & CNN 輸出尺寸', desc: 'L13 題型：計 $d_{12}(\\mathbf{x})=0$ 邊界常數同 CNN Conv+Pool 尺寸。' },
  { id: 'he', l: 3, short: 'HE', title: 'Histogram equalization', desc: '3-bit 圖：計 $s_k$，再寫 equalized histogram。2022 Q1 / A1 P5 題型。' },
  { id: 'spec', l: 3, short: 'Matching', title: 'Histogram matching（離散）', desc: '計 $s_k$、$G(z_q)$，再 map $r_k\\to z_q$。' },
  { id: 'gamma', l: 3, short: 'γ / log', title: 'Gamma / log / negative / contrast stretching', desc: '代公式計 $s$。' },
  { id: 'bit', l: 3, short: 'Bit-plane', title: 'Bit-plane slicing', desc: '某 plane 的 bit、保留高位 planes 的值同 storage。' },
  { id: 'bilinear', l: 3, short: 'Bilinear', title: 'Bilinear / nearest neighbor', desc: '單位格 interpolation。' },
  { id: 'affine', l: 3, short: 'Affine', title: 'Affine transformation（3 對點）', desc: 'A1 P4 題型：解 6 個參數。' },
  { id: 'conv', l: 4, short: 'Conv', title: 'Correlation vs convolution', desc: '5×5 圖、3×3 kernel，計某位置的 correlation 同 convolution。' },
  { id: 'order', l: 4, short: 'Median', title: 'Median / max / min（valid 2×2）', desc: '4×4 圖做 3×3 order-statistic filter。' },
  { id: 'lap', l: 4, short: 'Laplacian/Sobel', title: 'Laplacian / Sobel / Roberts', desc: '計 $\\nabla^2 f$、sharpened $g$、gradient。' },
  { id: 'dft4', l: 5, short: 'DFT', title: '4-point DFT', desc: '2022 Q4(3) 題型：$F(0)$–$F(3)$。' },
  { id: 'hval', l: 5, short: 'H 值', title: 'Filter transfer function $H(u,v)$', desc: 'ILPF / GLPF / BLPF / IHPF / GHPF / BHPF。' },
  { id: 'path', l: 2, short: 'Path', title: 'Shortest 4 / 8 / m-path', desc: 'A1 P2 題型；冇 path 就輸入 x。' },
  { id: 'dist', l: 2, short: 'Distance', title: '$D_4$ / $D_8$ / $D_e$', desc: '座標距離。' },
  { id: 'storage', l: 2, short: '快計', title: '快計：storage、levels、size、separable、averaging', desc: '一兩步就計到的小題。' },
];
const DRILLS_BY_L = {};
DRILLS.forEach((d) => { (DRILLS_BY_L[d.l] = DRILLS_BY_L[d.l] || []).push(d); });

/* builds {statement, fields:[{label, ans, tol, none}], steps:[{t, html}]} */
function buildDrill(id) {
  if (id === 'he') {
    const P = genHE();
    const st = `<p>3-bit image（$L=8$），size $${P.M}\\times${P.N}$。Intensity distribution：</p>` +
      rowsTable(['r<sub>k</sub>', ...[0, 1, 2, 3, 4, 5, 6, 7]], [['n<sub>k</sub>', ...P.n]]) + '<p>求每個 $r_k$ 經 histogram equalization 後的 $s_k$，再寫出 equalized histogram。</p>';
    const fields = P.rows.map((r) => ({ label: `s(r=${r.k})`, ans: r.s, tol: 0, group: 'A' }))
      .concat(P.hist.map((c, s) => ({ label: `n(s=${s})`, ans: c, tol: 0, group: 'B' })));
    const steps = [
      { t: 'Step 1 · MN', html: `<p>$MN = ${P.M}\\times${P.N} = ${P.MN}$；檢查 $\\sum n_k = ${P.n.reduce((a, b) => a + b, 0)}$ ✓；$L-1=7$。</p>` },
      { t: 'Step 2 · p_r = n_k / MN', html: rowsTable(['r', 'n<sub>k</sub>', 'p<sub>r</sub>'], P.rows.map((r) => [r.k, r.nk, fmt(r.p, 4)])) },
      { t: 'Step 3 · CDF（累加）× 7', html: rowsTable(['r', 'CDF', 'CDF×7'], P.rows.map((r) => [r.k, fmt(r.cdf, 4), fmt(r.x7, 3)])) },
      { t: 'Step 4 · Round → s_k', html: rowsTable(['r', 'CDF×7', 's<sub>k</sub>'], P.rows.map((r) => [r.k, fmt(r.x7, 3), r.s])) },
      { t: 'Step 5 · 合併相同 s 的 n_k', html: rowsTable(['s', ...[0, 1, 2, 3, 4, 5, 6, 7]], [['n', ...P.hist]]) + `<p class="small">例如 ${P.rows.filter((r, i, a) => a.some((o) => o !== r && o.s === r.s)).map((r) => 'r=' + r.k).join('、')} 被合併（唔會完全 uniform）。</p>` },
    ];
    return { statement: st, fields, steps, groups: { A: 'Part A：s<sub>k</sub>', B: 'Part B：equalized histogram' } };
  }
  if (id === 'spec') {
    const P = genSpec();
    const st = `<p>3-bit image，$MN=${P.MN}$。Input histogram 同 specified histogram：</p>` +
      rowsTable(['k', ...[0, 1, 2, 3, 4, 5, 6, 7]], [['n<sub>k</sub>', ...P.n], ['p<sub>z</sub>(z<sub>k</sub>)', ...P.pz.map((x) => x.toFixed(2))]]) + '<p>用 discrete histogram matching，求每個 $r_k$ 最後 map 去邊個 $z$。（$G(z_q)$ 最接近 $s_k$；多個就揀最細。）</p>';
    const fields = P.z.map((z, k) => ({ label: `z(r=${k})`, ans: z, tol: 0 }));
    const steps = [
      { t: 'Step 1 · Equalize input → s_k', html: rowsTable(['r', '(L−1)·CDF', 's<sub>k</sub>'], P.s.map((x, k) => [k, fmt(x, 3), P.sR[k]])) },
      { t: 'Step 2 · Equalize specified → G(z_q)', html: rowsTable(['q', 'p<sub>z</sub>', '7·Σp<sub>z</sub>', 'G(z<sub>q</sub>)'], P.G.map((x, q) => [q, P.pz[q].toFixed(2), fmt(x, 2), P.GR[q]])) },
      { t: 'Step 3 · 每個 s_k 搵最接近的 G(z_q)', html: rowsTable(['r<sub>k</sub>', 's<sub>k</sub>', '→ z'], P.z.map((z, k) => [k, P.sR[k], z])) },
    ];
    return { statement: st, fields, steps };
  }
  if (id === 'gamma') {
    const P = genGamma();
    let st, steps;
    if (P.t === 'gamma') {
      st = `<p>8-bit image，用 normalized power-law：$s = 255\\,(r/255)^{\\gamma}$。$r=${P.r}$、$\\gamma=${P.g}$，求 $s$（取整數）。</p>`;
      steps = [{ t: 'Step 1', html: `<p>$r/255 = ${fmt(P.r / 255, 4)}$</p>` }, { t: 'Step 2', html: `<p>$(${fmt(P.r / 255, 4)})^{${P.g}} = ${fmt((P.r / 255) ** P.g, 4)}$</p>` }, { t: 'Step 3', html: `<p>$s = 255\\times${fmt((P.r / 255) ** P.g, 4)} = ${fmt(P.s, 2)} \\approx ${Math.round(P.s)}$（γ ${P.g < 1 ? '< 1 → 變光' : '> 1 → 變暗'}）</p>` }];
    } else if (P.t === 'log') {
      st = `<p>8-bit image，$s = c\\log_{10}(1+r)$，$c = 255/\\log_{10}256 \\approx ${fmt(P.c, 3)}$（令輸出填滿 [0,255]）。$r=${P.r}$，求 $s$（取整數）。</p>`;
      steps = [{ t: 'Step 1', html: `<p>$\\log_{10}(1+${P.r}) = ${fmt(Math.log10(1 + P.r), 4)}$</p>` }, { t: 'Step 2', html: `<p>$s = ${fmt(P.c, 3)}\\times${fmt(Math.log10(1 + P.r), 4)} = ${fmt(P.s, 2)}\\approx${Math.round(P.s)}$</p>` }];
    } else if (P.t === 'stretch') {
      st = `<p>Contrast stretching：原圖 $r_{\\min}=${P.rmin}$、$r_{\\max}=${P.rmax}$，拉到 $[0,255]$。$r=${P.r}$，求 $s$（取整數）。</p>`;
      steps = [{ t: 'Step 1', html: `<p>$s = \\dfrac{r-r_{\\min}}{r_{\\max}-r_{\\min}}\\times255 = \\dfrac{${P.r}-${P.rmin}}{${P.rmax}-${P.rmin}}\\times255$</p>` }, { t: 'Step 2', html: `<p>$= ${fmt((P.r - P.rmin) / (P.rmax - P.rmin), 4)}\\times255 = ${fmt(P.s, 2)}\\approx${Math.round(P.s)}$</p>` }];
    } else {
      st = `<p>$L=${P.L}$ 的圖做 negative transformation，$r=${P.r}$，求 $s$。</p>`;
      steps = [{ t: 'Step 1', html: `<p>$s = L-1-r = ${P.L - 1}-${P.r} = ${P.s}$</p>` }];
    }
    return { statement: st, fields: [{ label: 's', ans: P.t === 'neg' ? P.s : Math.round(P.s), tol: P.t === 'neg' ? 0 : 1 }], steps };
  }
  if (id === 'bit') {
    const P = genBit();
    const st = `<p>8-bit pixel 值 $= ${P.v}$。(1) Bit plane ${P.k} 的值（plane 8 = MSB）？(2) 只保留 planes 8 至 ${9 - P.keep}（共 ${P.keep} 個高位 planes），重建值？(3) Storage 係原本幾多（小數）？</p>`;
    const fields = [{ label: `plane ${P.k}`, ans: P.bk, tol: 0 }, { label: '重建值', ans: P.kept, tol: 0 }, { label: 'storage', ans: P.frac, tol: 0.001 }];
    const steps = [
      { t: 'Step 1 · 轉二進制', html: `<p class="mono">${P.v} = ${P.bits.join('')}₂</p>` + rowsTable(['plane', 8, 7, 6, 5, 4, 3, 2, 1], [['bit', ...P.bits]]) },
      { t: 'Step 2 · 保留高位', html: `<p>保留 ${P.keep} 個高位：${P.bits.map((b, i) => (i < P.keep ? b : 0)).join('')}₂ = ${P.kept}</p>` },
      { t: 'Step 3 · Storage', html: `<p>${P.keep}/8 = ${fmt(P.frac, 3)}</p>` },
    ];
    return { statement: st, fields, steps };
  }
  if (id === 'bilinear') {
    const P = genBilinear();
    const st = `<p>單位格四角：$f(0,0)=${P.A}$、$f(1,0)=${P.B}$、$f(0,1)=${P.C}$、$f(1,1)=${P.D}$。求點 $(${P.a}, ${P.b})$ 的 (1) bilinear 值（2 位小數）(2) nearest neighbor 值。</p>`;
    const fields = [{ label: 'bilinear', ans: r2(P.P), tol: 0.01 }, { label: 'nearest', ans: P.nn, tol: 0 }];
    const steps = [
      { t: 'Step 1 · x 方向（y=0）', html: `<p>$R_1 = (1-${P.a})(${P.A}) + ${P.a}(${P.B}) = ${fmt(P.R1, 3)}$</p>` },
      { t: 'Step 2 · x 方向（y=1）', html: `<p>$R_2 = (1-${P.a})(${P.C}) + ${P.a}(${P.D}) = ${fmt(P.R2, 3)}$</p>` },
      { t: 'Step 3 · y 方向', html: `<p>$f = (1-${P.b})(${fmt(P.R1, 3)}) + ${P.b}(${fmt(P.R2, 3)}) = ${fmt(P.P, 3)}$</p>` },
      { t: 'Step 4 · Nearest neighbor', html: `<p>最近的角係 $(${Math.round(P.a)}, ${Math.round(P.b)})$ → ${P.nn}</p>` },
    ];
    return { statement: st, fields, steps };
  }
  if (id === 'affine') {
    const P = genAffine();
    const pts = P.src.map((s, i) => `(${s[0]},${s[1]})\\to(${P.dst[i][0]},${P.dst[i][1]})`).join(',\\ ');
    const st = `<p>Affine：$x' = a_{11}x+a_{12}y+a_{13}$，$y' = a_{21}x+a_{22}y+a_{23}$。對應點：$${pts}$。求 6 個參數，以及 $(${P.test[0]},${P.test[1]})$ 的像。</p>`;
    const [s1, s2, s3] = P.src, [d1, d2, d3] = P.dst;
    const fields = ['a11', 'a12', 'a13', 'a21', 'a22', 'a23'].map((l, i) => ({ label: l, ans: P.a[i], tol: 0.001 })).concat([{ label: "x'", ans: P.testOut[0], tol: 0.001 }, { label: "y'", ans: P.testOut[1], tol: 0.001 }]);
    const steps = [
      { t: 'Step 1 · x′ 方程', html: `<p>$${s1[0]}a_{11}+${s1[1]}a_{12}+a_{13}=${d1[0]}$ …(1)<br>$${s2[0]}a_{11}+${s2[1]}a_{12}+a_{13}=${d2[0]}$ …(2)<br>$${s3[0]}a_{11}+${s3[1]}a_{12}+a_{13}=${d3[0]}$ …(3)</p>` },
      { t: 'Step 2 · 相減', html: `<p>(2)−(1)：$${P.d1}a_{11} = ${d2[0] - d1[0]}$ ⇒ $a_{11}=${P.a[0]}$；(3)−(1)：$${P.d2}a_{12} = ${d3[0] - d1[0]}$ ⇒ $a_{12}=${P.a[1]}$；代回 (1) ⇒ $a_{13}=${P.a[2]}$</p>` },
      { t: 'Step 3 · y′ 同樣做', html: `<p>(2)−(1)：$${P.d1}a_{21} = ${d2[1] - d1[1]}$ ⇒ $a_{21}=${P.a[3]}$；(3)−(1)：$${P.d2}a_{22} = ${d3[1] - d1[1]}$ ⇒ $a_{22}=${P.a[4]}$；$a_{23}=${P.a[5]}$</p>` },
      { t: 'Step 4 · 變換新點', html: `<p>$A=\\begin{bmatrix}${P.a[0]}&${P.a[1]}&${P.a[2]}\\\\${P.a[3]}&${P.a[4]}&${P.a[5]}\\\\0&0&1\\end{bmatrix}$；$(${P.test[0]},${P.test[1]})\\to(${P.testOut[0]},${P.testOut[1]})$</p>` },
    ];
    return { statement: st, fields, steps };
  }
  if (id === 'conv') {
    const P = genConv();
    const st = `<p>Image $f$（rows/cols 1-based）同 kernel $w$（${esc(P.kname)}）。Kernel 中心放喺 $(${P.r + 1},${P.c + 1})$，求 <b>correlation</b> 同 <b>convolution</b>。</p><div class="mats"><div>${matHTML(P.f, { rowLabels: [1, 2, 3, 4, 5], colLabels: [1, 2, 3, 4, 5], corner: 'f', cls: (r, c) => (Math.abs(r - P.r) <= 1 && Math.abs(c - P.c) <= 1 ? (r === P.r && c === P.c ? 'hl2' : 'hl') : '') })}</div><div>${matHTML(P.k, { corner: 'w', rowLabels: ['', '', ''], colLabels: ['', '', ''] })}</div></div>`;
    const prod = (k) => P.win.map((row, i) => row.map((v, j) => `${v}×${k[i][j] < 0 ? '(' + k[i][j] + ')' : k[i][j]}`).join(' + ')).join(' + ');
    const steps = [
      { t: 'Step 1 · 抽 3×3 window', html: matHTML(P.win) },
      { t: 'Step 2 · Correlation（直接對位相乘）', html: `<p class="mono small">${minus(prod(P.k))}</p><p>= <b>${minus(P.corr)}</b></p>` },
      { t: 'Step 3 · Convolution：kernel rotate 180°', html: matHTML(P.kr) },
      { t: 'Step 4 · 用 rotated kernel 相乘', html: `<p class="mono small">${minus(prod(P.kr))}</p><p>= <b>${minus(P.conv)}</b></p>` },
    ];
    return { statement: st, fields: [{ label: 'correlation', ans: P.corr, tol: 0 }, { label: 'convolution', ans: P.conv, tol: 0 }], steps };
  }
  if (id === 'order') {
    const P = genOrder();
    const name = { median: 'median', max: 'max', min: 'min' }[P.type];
    const st = `<p>對以下 4×4 圖做 3×3 <b>${name}</b> filter（只計 filter 完全喺圖內的位置 → 2×2 output）。</p>${matHTML(P.f)}`;
    const labels = ['左上', '右上', '左下', '右下'];
    const steps = P.sorted.map((sw, i) => ({ t: `${labels[i]} window 排序`, html: `<p class="mono">${sw.join(', ')} → ${name} = <b>${P.out[i]}</b></p>` }));
    return { statement: st, fields: P.out.map((v, i) => ({ label: labels[i], ans: v, tol: 0 })), steps };
  }
  if (id === 'lap') {
    const P = genLap();
    const st0 = matHTML(P.w, { cls: (r, c) => (r === 1 && c === 1 ? 'hl' : '') });
    if (P.t === 'lap4' || P.t === 'lap8') {
      const K = P.t === 'lap8' ? '[1 1 1; 1 −8 1; 1 1 1]' : '[0 1 0; 1 −4 1; 0 1 0]';
      const st = `<p>3×3 neighbourhood（中心 = $f(x,y)$）：</p>${st0}<p>用 Laplacian kernel <span class="mono">${K}</span> 求 $\\nabla^2 f$，再求 sharpened $g = f + c\\nabla^2 f$（中心負 ⇒ $c=-1$）。</p>`;
      const nb = P.t === 'lap8' ? P.z.filter((_, i) => i !== 4).reduce((a, b) => a + b, 0) : P.z[1] + P.z[3] + P.z[5] + P.z[7];
      const steps = [
        { t: 'Step 1 · 鄰居總和', html: `<p>${P.t === 'lap8' ? '8 個鄰居' : '上下左右 4 個鄰居'}之和 = ${nb}</p>` },
        { t: 'Step 2 · ∇²f', html: `<p>$\\nabla^2 f = ${nb} - ${P.t === 'lap8' ? 8 : 4}\\times${P.z[4]} = ${P.lap}$</p>` },
        { t: 'Step 3 · g', html: `<p>$g = ${P.z[4]} - (${P.lap}) = ${P.g}$（實際圖要 clip 到 [0,255]）</p>` },
      ];
      return { statement: st, fields: [{ label: '∇²f', ans: P.lap, tol: 0 }, { label: 'g', ans: P.g, tol: 0 }], steps };
    }
    if (P.t === 'sobel') {
      const st = `<p>3×3 neighbourhood（$z_1..z_9$ 由左上逐行）：</p>${st0}<p>用 Sobel 求 $g_x=(z_7+2z_8+z_9)-(z_1+2z_2+z_3)$、$g_y=(z_3+2z_6+z_9)-(z_1+2z_4+z_7)$ 同 $M\\approx|g_x|+|g_y|$。</p>`;
      const z = P.z;
      const steps = [
        { t: 'Step 1 · g_x', html: `<p>$(${z[6]}+2\\cdot${z[7]}+${z[8]})-(${z[0]}+2\\cdot${z[1]}+${z[2]}) = ${P.gx}$</p>` },
        { t: 'Step 2 · g_y', html: `<p>$(${z[2]}+2\\cdot${z[5]}+${z[8]})-(${z[0]}+2\\cdot${z[3]}+${z[6]}) = ${P.gy}$</p>` },
        { t: 'Step 3 · M', html: `<p>$|${P.gx}|+|${P.gy}| = ${P.M}$</p>` },
      ];
      return { statement: st, fields: [{ label: 'g_x', ans: P.gx, tol: 0 }, { label: 'g_y', ans: P.gy, tol: 0 }, { label: 'M', ans: P.M, tol: 0 }], steps };
    }
    const z = P.z;
    const st = `<p>3×3 neighbourhood：</p>${st0}<p>用 Roberts cross-gradient：$M\\approx|z_9-z_5|+|z_8-z_6|$。</p>`;
    return { statement: st, fields: [{ label: 'M', ans: P.rob, tol: 0 }], steps: [{ t: 'Step 1', html: `<p>$|${z[8]}-${z[4]}|+|${z[7]}-${z[5]}| = ${P.rob}$</p>` }] };
  }
  if (id === 'dft4') {
    const P = genDFT();
    const st = `<p>$f = [${P.f.join(', ')}]$（$x=0..3$）。用 $F(u)=\\sum_{x=0}^{3}f(x)e^{-j2\\pi ux/4}$ 求 $F(0)$、$F(1)$、$F(2)$、$F(3)$。（虛部輸入 $j$ 前面的係數）</p>`;
    const fields = [{ label: 'F(0)', ans: P.F0, tol: 0 }, { label: 'Re F(1)', ans: P.re1, tol: 0 }, { label: 'Im F(1)', ans: P.im1, tol: 0 }, { label: 'F(2)', ans: P.F2, tol: 0 }, { label: 'Re F(3)', ans: P.re3, tol: 0 }, { label: 'Im F(3)', ans: P.im3, tol: 0 }, { label: '|F(1)|', ans: r3(P.mag1), tol: 0.002 }];
    const f = P.f;
    const steps = [
      { t: 'Step 1 · 4-point：e^{−j2πux/4} = (−j)^{ux}', html: rowsTable(['u \\ x', 0, 1, 2, 3], [[0, 1, 1, 1, 1], [1, 1, '−j', '−1', 'j'], [2, 1, '−1', 1, '−1'], [3, 1, 'j', '−1', '−j']]) },
      { t: 'Step 2 · F(0) 同 F(2)', html: `<p>$F(0) = ${f.join('+')} = ${P.F0}$；$F(2) = ${f[0]}-${f[1]}+${f[2]}-${f[3]} = ${P.F2}$</p>` },
      { t: 'Step 3 · F(1)', html: `<p>$F(1) = ${f[0]} + ${f[1]}(-j) + ${f[2]}(-1) + ${f[3]}(j) = (${f[0]}-${f[2]}) - j(${f[1]}-${f[3]}) = ${P.re1} ${P.im1 < 0 ? '-' : '+'} ${Math.abs(P.im1)}j$</p>` },
      { t: 'Step 4 · F(3) = F*(1)，|F(1)|', html: `<p>$F(3) = ${P.re3} ${P.im3 < 0 ? '-' : '+'} ${Math.abs(P.im3)}j$；$|F(1)| = \\sqrt{${P.re1}^2+${P.im1}^2} = ${fmt(P.mag1, 3)}$</p>` },
    ];
    return { statement: st, fields, steps };
  }
  if (id === 'hval') {
    const P = genH();
    const formula = { ILPF: 'H = 1\\ (D\\le D_0),\\ 0\\ (D>D_0)', IHPF: 'H = 0\\ (D\\le D_0),\\ 1\\ (D>D_0)', GLPF: 'H = e^{-D^2/2D_0^2}', GHPF: 'H = 1-e^{-D^2/2D_0^2}', BLPF: `H = \\frac{1}{1+(D/D_0)^{2n}}`, BHPF: `H = \\frac{1}{1+(D_0/D)^{2n}}` }[P.type];
    const nTxt = P.type[0] === 'B' ? `，order $n=${P.n}$` : '';
    const where = P.useCoord ? `256×256 frequency rectangle（無 padding，中心 $(128,128)$），點 $(u,v)=(${P.u},${P.v})$` : `距離中心 $D=${P.D}$`;
    const st = `<p>${P.type}，$D_0=${P.D0}$${nTxt}。${where}。求 ${P.useCoord ? '$D(u,v)$ 同 ' : ''}$H$（3 位小數）。</p>`;
    const fields = (P.useCoord ? [{ label: 'D', ans: P.D, tol: 0.01 }] : []).concat([{ label: 'H', ans: r3(P.H), tol: 0.002 }]);
    const steps = [];
    if (P.useCoord) steps.push({ t: 'Step 1 · D(u,v)', html: `<p>$D=\\sqrt{(${P.u}-128)^2+(${P.v}-128)^2} = ${P.D}$</p>` });
    steps.push({ t: `Step ${steps.length + 1} · 代入 ${P.type}`, html: `<p>$${formula}$</p><p>$H = ${fmt(P.H, 4)}$</p>` });
    return { statement: st, fields, steps };
  }
  if (id === 'path') {
    const P = genPath();
    const V = [...P.V].sort();
    const g = P.g;
    const st = `<p>$V=\\{${V.join(',')}\\}$，$p=(${P.p[0] + 1},${P.p[1] + 1})$、$q=(${P.q[0] + 1},${P.q[1] + 1})$（(row, col)，1-based）。求最短 4-path、8-path、m-path 的長度（冇 path 輸入 <span class="kbd">x</span> 或 <span class="kbd">-</span>）。</p>` +
      matHTML(g, { rowLabels: g.map((_, i) => i + 1), colLabels: g[0].map((_, i) => i + 1), cls: (r, c) => ((r === P.p[0] && c === P.p[1]) || (r === P.q[0] && c === P.q[1]) ? 'hl2' : '') });
    const show = (path) => {
      if (!path) return '<p>不存在。</p>';
      const on = new Set(path.map(([r, c]) => r + ',' + c));
      return matHTML(g, { rowLabels: g.map((_, i) => i + 1), colLabels: g[0].map((_, i) => i + 1), cls: (r, c) => (on.has(r + ',' + c) ? 'p' : P.V.has(g[r][c]) ? 'hl' : 'wall') }) +
        `<p class="mono small">${path.map(([r, c]) => `(${r + 1},${c + 1})`).join(' → ')}　長度 ${path.length - 1}</p>`;
    };
    const steps = [
      { t: 'Step 1 · 標出屬於 V 的格（藍）', html: matHTML(g, { rowLabels: g.map((_, i) => i + 1), colLabels: g[0].map((_, i) => i + 1), cls: (r, c) => (P.V.has(g[r][c]) ? 'hl' : 'wall') }) + `<p class="small">下限：$D_4 = ${Math.abs(P.p[0] - P.q[0]) + Math.abs(P.p[1] - P.q[1])}$、$D_8 = ${Math.max(Math.abs(P.p[0] - P.q[0]), Math.abs(P.p[1] - P.q[1]))}$</p>` },
      { t: 'Step 2 · 4-path（只可上下左右）', html: show(P.P4) },
      { t: 'Step 3 · 8-path（八方向）', html: show(P.P8) },
      { t: 'Step 4 · m-path（斜行要檢查共同 4-neighbours 冇 V 值）', html: show(P.Pm) },
    ];
    return { statement: st, fields: [{ label: '4-path', ans: P.L[0], tol: 0, none: true }, { label: '8-path', ans: P.L[1], tol: 0, none: true }, { label: 'm-path', ans: P.L[2], tol: 0, none: true }], steps };
  }
  if (id === 'dist') {
    const p = [rnd(0, 9), rnd(0, 9)], q = [rnd(0, 9), rnd(0, 9)];
    const dx = Math.abs(p[0] - q[0]), dy = Math.abs(p[1] - q[1]);
    const st = `<p>$p=(${p[0]},${p[1]})$、$q=(${q[0]},${q[1]})$。求 $D_4$、$D_8$、$D_e$（2 位小數）。</p>`;
    return { statement: st, fields: [{ label: 'D4', ans: dx + dy, tol: 0 }, { label: 'D8', ans: Math.max(dx, dy), tol: 0 }, { label: 'De', ans: r2(Math.hypot(dx, dy)), tol: 0.01 }],
      steps: [{ t: 'Step 1', html: `<p>$|x-u| = ${dx}$，$|y-v| = ${dy}$</p>` }, { t: 'Step 2', html: `<p>$D_4 = ${dx}+${dy} = ${dx + dy}$；$D_8 = \\max(${dx},${dy}) = ${Math.max(dx, dy)}$；$D_e = \\sqrt{${dx * dx}+${dy * dy}} = ${fmt(Math.hypot(dx, dy), 3)}$</p>` }] };
  }
  if (id === 'storage') {
    const P = genQuick();
    let st, steps;
    if (P.t === 'storage') { st = `<p>$${P.M}\\times${P.N}$、${P.k}-bit 灰階圖，未壓縮要幾多 bits？幾多 bytes？</p>`; steps = [{ t: 'Step 1', html: `<p>$b = MNk = ${P.M}\\times${P.N}\\times${P.k} = ${P.ans[0]}$ bits $= ${P.ans[1]}$ bytes</p>` }]; }
    else if (P.t === 'levels') { st = `<p>${P.k}-bit 圖有幾多個 intensity levels $L$？最大 intensity 係幾多？</p>`; steps = [{ t: 'Step 1', html: `<p>$L = 2^{${P.k}} = ${P.ans[0]}$，範圍 $[0, ${P.ans[1]}]$</p>` }]; }
    else if (P.t === 'sep') { st = `<p>${P.m}×${P.m} separable kernel 用兩次 1D filtering，computational advantage $C=\\frac{mn}{m+n}$ = ?（3 位小數）</p>`; steps = [{ t: 'Step 1', html: `<p>$\\frac{${P.m * P.m}}{${2 * P.m}} = ${P.ans[0]}$</p>` }]; }
    else if (P.t === 'size') { st = `<p>$${P.M}\\times${P.N}$ 圖、${P.m}×${P.m} kernel（stride 1）。Valid output 幾多 rows、cols？Same 要每邊 pad 幾多？Full output 幾多 rows？</p>`; steps = [{ t: 'Step 1', html: `<p>Valid：$${P.M}-${P.m}+1=${P.ans[0]}$、$${P.N}-${P.m}+1=${P.ans[1]}$；pad $a=(${P.m}-1)/2=${P.ans[2]}$；full rows $=${P.M}+2(${P.ans[2]})=${P.ans[3]}$</p>` }]; }
    else if (P.t === 'avg') { st = `<p>每張 noisy image 的 noise std $=${P.s}$（zero-mean、uncorrelated），平均 $K=${P.K}$ 張後 std = ?</p>`; steps = [{ t: 'Step 1', html: `<p>$\\sigma/\\sqrt K = ${P.s}/${fmt(Math.sqrt(P.K), 3)} = ${P.ans[0]}$</p>` }]; }
    else { st = `<p>一件 ${P.H} m 高的物件距離 ${P.d} m，focal length 17 mm，retinal image 高度（mm）？</p>`; steps = [{ t: 'Step 1', html: `<p>$h = \\frac{${P.H}}{${P.d}}\\times17 = ${P.ans[0]}$ mm</p>` }]; }
    return { statement: st, fields: P.ans.map((a, i) => ({ label: P.labels[i], ans: a, tol: Number.isInteger(a) ? 0 : 0.002 })), steps };
  }
  if (id === 'restoration') {
    const g = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => rnd(1, 7)));
    const flat = g.flat();
    const sorted = [...flat].sort((a, b) => a - b);
    const invSum = flat.reduce((a, x) => a + 1 / x, 0);
    const harm = r3(9 / invSum);
    const s1 = flat.reduce((a, x) => a + x, 0);
    const s2 = flat.reduce((a, x) => a + x * x, 0);
    const contra = r3(s2 / s1);
    const mid5 = sorted.slice(2, 7);
    const alpha = r3(mid5.reduce((a, x) => a + x, 0) / 5);
    const st = `<p>對以下 $3\\times 3$ 局部窗口，計算：(1) **Harmonic Mean**；(2) **Contraharmonic Mean ($Q=+1$)**；(3) **Alpha-Trimmed Mean ($d=4$)**（四捨五入至 3 位小數）：</p>` + matHTML(g);
    const steps = [
      { t: 'Step 1 · Harmonic Mean', html: `<p>$\\sum \\frac{1}{g} = ${fmt(invSum, 4)} \\Rightarrow \\hat{f} = 9 / ${fmt(invSum, 4)} = ${harm}$</p>` },
      { t: 'Step 2 · Contraharmonic (Q=+1)', html: `<p>$\\sum g = ${s1}$，$\\sum g^2 = ${s2} \\Rightarrow \\hat{f} = ${s2}/${s1} = ${contra}$</p>` },
      { t: 'Step 3 · Alpha-Trimmed (d=4)', html: `<p>排序：<code>${sorted.join(', ')}</code>；刪前後各 2 個剩 <code>${mid5.join(', ')}</code>，平均 $= ${mid5.reduce((a, x) => a + x, 0)}/5 = ${alpha}$</p>` },
    ];
    return { statement: st, fields: [{ label: 'Harmonic', ans: harm, tol: 0.01 }, { label: 'Contraharmonic (Q=1)', ans: contra, tol: 0.01 }, { label: 'Alpha-Trimmed (d=4)', ans: alpha, tol: 0.01 }], steps };
  }
  if (id === 'wiener') {
    const H = pick([0.2, 0.25, 0.4, 0.5, 0.8]);
    const Sf = pick([10, 16, 20, 25, 40]);
    const Sn = pick([1, 2, 4]);
    const Sg = r3(H * H * Sf + Sn);
    const invNoise = r3(Sn / (H * H));
    const W = r3(H / (H * H + Sn / Sf));
    const st = `<p>在 $G = HF + N$（$E[FN^*]=0$）中，已知實數 $H = ${H}$，$S_f = ${Sf}$，$S_n = ${Sn}$。計算：(1) $S_g = |H|^2 S_f + S_n$；(2) Inverse filter 雜訊功率 $S_n / |H|^2$；(3) Wiener filter 增益 $W = \\dfrac{H}{|H|^2 + S_n/S_f}$（3 位小數）。</p>`;
    const steps = [
      { t: 'Step 1 · Power Spectrum Sg', html: `<p>$S_g = (${H})^2(${Sf}) + ${Sn} = ${r3(H * H * Sf)} + ${Sn} = ${Sg}$</p>` },
      { t: 'Step 2 · Inverse Noise Power', html: `<p>$S_n / |H|^2 = ${Sn} / ${r3(H * H)} = ${invNoise}$</p>` },
      { t: 'Step 3 · Wiener Gain', html: `<p>$S_n/S_f = ${Sn}/${Sf} = ${r3(Sn / Sf)} \\Rightarrow W = \\frac{${H}}{${r3(H * H)} + ${r3(Sn / Sf)}} = ${W}$</p>` },
    ];
    return { statement: st, fields: [{ label: 'Sg', ans: Sg, tol: 0.01 }, { label: 'Inv noise power', ans: invNoise, tol: 0.01 }, { label: 'Wiener W', ans: W, tol: 0.01 }], steps };
  }
  if (id === 'hsi') {
    const cases = [
      [180, 90, 90], [60, 60, 180], [90, 180, 90], [180, 180, 60], [60, 180, 180], [180, 60, 180],
      [240, 120, 120], [120, 120, 240], [120, 240, 120], [200, 100, 100], [100, 100, 200], [150, 150, 30],
    ];
    const [R, G, B] = pick(cases);
    const I = r3((R + G + B) / 3);
    const S = r3(1 - (3 * Math.min(R, G, B)) / (R + G + B));
    const num = 0.5 * ((R - G) + (R - B));
    const den = Math.sqrt((R - G) ** 2 + (R - B) * (G - B));
    const th = Math.round((Math.acos(Math.max(-1, Math.min(1, num / den))) * 180) / Math.PI);
    const H = B <= G ? th : (360 - th) % 360;
    const st = `<p>將像素 $(R, G, B) = (${R}, ${G}, ${B})$ 轉成 **HSI**（$H \\in [0^\\circ, 360^\\circ)$，$S \\in [0,1]$，$I \\in [0,255]$，保留 3 位小數）：</p>`;
    const steps = [
      { t: 'Step 1 · Intensity I', html: `<p>$I = (${R}+${G}+${B})/3 = ${I}$</p>` },
      { t: 'Step 2 · Saturation S', html: `<p>$S = 1 - \\frac{3\\times ${Math.min(R, G, B)}}{${R + G + B}} = ${S}$</p>` },
      { t: 'Step 3 · Hue H（切記檢查 B > G！）', html: `<p>$\\cos\\theta = ${r3(num / den)} \\Rightarrow \\theta = ${th}^\\circ$；因 $B=${B} ${B > G ? '>' : '\\le'} G=${G}$，故 $H = ${H}^\\circ$</p>` },
    ];
    return { statement: st, fields: [{ label: 'H (deg)', ans: H, tol: 0.5 }, { label: 'S', ans: S, tol: 0.01 }, { label: 'I', ans: I, tol: 0.05 }], steps };
  }
  if (id === 'dm') {
    const z = pick([4, 5, 6, 8]);
    const f0 = rnd(4, 12);
    const f = [f0];
    for (let i = 1; i <= 4; i++) f.push(f[i - 1] + rnd(-2, z + 4));
    const fhat = ['-'], err = ['-'], edot = ['-'], fdot = [f0], recErr = [0];
    for (let i = 1; i <= 4; i++) {
      const fh = fdot[i - 1];
      const e = f[i] - fh;
      const ed = e > 0 ? z : -z;
      const fd = fh + ed;
      fhat.push(fh); err.push(e); edot.push(ed); fdot.push(fd); recErr.push(f[i] - fd);
    }
    const st = `<p>**Delta Modulation**：$\\alpha = 1$，步長 $\\zeta = ${z}$（$e(n) > 0 \\Rightarrow +${z}$，否則 $-${z}$），初始 $\\dot{f}(0) = ${f0}$。輸入序列 $f = [${f.join(', ')}]$。計算重建值 $\\dot{f}(1)$ 至 $\\dot{f}(4)$：</p>`;
    const tbl = rowsTable(['n', 'f(n)', 'f̂(n)', 'e(n)', 'ė(n)', 'ḟ(n)', 'Error'], [0, 1, 2, 3, 4].map((i) => [i, f[i], fhat[i], err[i], edot[i], fdot[i], recErr[i]]));
    const steps = [{ t: 'Step 1 · 完整 Delta Modulation 遞推表', html: tbl }];
    return { statement: st, fields: [1, 2, 3, 4].map((i) => ({ label: `ḟ(${i})`, ans: fdot[i], tol: 0 })), steps };
  }
  if (id === 'huffman') {
    const sets = [
      { c: [25, 12, 8, 5], N: 50 },
      { c: [16, 8, 4, 4], N: 32 },
      { c: [20, 10, 6, 4], N: 40 },
      { c: [30, 15, 10, 5], N: 60 },
    ];
    const S = pick(sets);
    const p = S.c.map((x) => x / S.N);
    const H = r3(-p.reduce((a, x) => a + x * Math.log2(x), 0));
    const lens = [1, 2, 3, 3];
    const Lavg = r3(p.reduce((a, x, i) => a + x * lens[i], 0));
    const CR = r3(8 / Lavg);
    const RD = r3(1 - 1 / CR);
    const st = `<p>一幅 8-bit 灰階圖共 ${S.N} 個像素，4 個符號出現次數為 <code>[${S.c.join(', ')}]</code>（最優 Huffman 碼長為 <code>1, 2, 3, 3</code>）。計算 Entropy $\\hat{H}$、平均碼長 $L_{\\text{avg}}$、壓縮比 $CR$ 及冗餘度 $R_D$（3 位小數）：</p>`;
    const steps = [
      { t: 'Step 1 · 機率與 Entropy', html: `<p>$p = [${p.map((x) => r3(x)).join(', ')}]$；$\\hat{H} = -\\sum p\\log_2 p = ${H}$ bits/pixel</p>` },
      { t: 'Step 2 · L_avg, CR, RD', html: `<p>$L_{\\text{avg}} = \\sum p_i l_i = ${Lavg}$；$CR = 8 / ${Lavg} = ${CR}$；$R_D = 1 - 1/${CR} = ${RD}$</p>` },
    ];
    return { statement: st, fields: [{ label: 'Entropy Ĥ', ans: H, tol: 0.01 }, { label: 'L_avg', ans: Lavg, tol: 0.01 }, { label: 'CR', ans: CR, tol: 0.02 }, { label: 'RD', ans: RD, tol: 0.01 }], steps };
  }
  if (id === 'otsu') {
    const hists = [
      [0.4, 0.1, 0.2, 0.3],
      [0.3, 0.2, 0.1, 0.4],
      [0.5, 0.1, 0.1, 0.3],
      [0.2, 0.3, 0.1, 0.4],
    ];
    const p = pick(hists);
    const mG = r3(p.reduce((a, x, i) => a + i * x, 0));
    let bestK = 0, bestV = -1;
    const rows = [];
    let P1 = 0, mk = 0;
    for (let k = 0; k < 3; k++) {
      P1 = r3(P1 + p[k]);
      mk = r3(mk + k * p[k]);
      const sb2 = r3(((mG * P1 - mk) ** 2) / (P1 * (1 - P1)));
      rows.push([k, P1, mk, sb2]);
      if (sb2 > bestV) { bestV = sb2; bestK = k; }
    }
    const st = `<p>2-bit 影像（$i \\in \\{0,1,2,3\\}$）歸一化直方圖為 $p = [${p.join(', ')}]$。用 **Otsu's Method** 計出 Global mean $m_G$、最佳門檻 $k^*$ 同最大類間方差 $\\sigma_B^2(k^*)$（3 位小數）：</p>`;
    const steps = [
      { t: 'Step 1 · Global Mean mG', html: `<p>$m_G = 0(${p[0]})+1(${p[1]})+2(${p[2]})+3(${p[3]}) = ${mG}$</p>` },
      { t: 'Step 2 · 逐個 k 計 σ_B²(k)', html: rowsTable(['k', 'P1(k)', 'm(k)', 'σ_B²(k)'], rows) + `<p>最大喺 $k^* = ${bestK}$，值為 $${bestV}$。</p>` },
    ];
    return { statement: st, fields: [{ label: 'mG', ans: mG, tol: 0.01 }, { label: '最佳 k*', ans: bestK, tol: 0 }, { label: '最大 σ_B²', ans: bestV, tol: 0.01 }], steps };
  }
  if (id === 'pca') {
    const l1 = rnd(10, 20), l2 = rnd(5, 9), l3 = rnd(2, 4), l4 = rnd(1, 2);
    const tot = l1 + l2 + l3 + l4;
    const mse = l3 + l4;
    const pct = r2(((l1 + l2) / tot) * 100);
    const C = rnd(1, 4), H = rnd(0, 5);
    const E = C - H;
    const st = `<p>(1) 4D 數據做 **PCA**，特徵值為 $\\lambda = [${l1}, ${l2}, ${l3}, ${l4}]$。降維到 $k = 2$ 時，重建 MSE 同保留方差百分比（%）分別係？<br>(2) 二值區域有 $C=${C}$ 個連通分量、$H=${H}$ 個孔洞，**Euler number $E$** 係？</p>`;
    const steps = [
      { t: 'Step 1 · PCA MSE & 方差百分比', html: `<p>$\\text{MSE} = \\lambda_3 + \\lambda_4 = ${l3}+${l4} = ${mse}$；總方差 $= ${tot}$，保留 $(${l1}+${l2})/${tot} = ${pct}\\%$</p>` },
      { t: 'Step 2 · Euler Number', html: `<p>$E = C - H = ${C} - ${H} = ${E}$</p>` },
    ];
    return { statement: st, fields: [{ label: 'PCA MSE', ans: mse, tol: 0 }, { label: '保留方差 %', ans: pct, tol: 0.1 }, { label: 'Euler E', ans: E, tol: 0 }], steps };
  }
  if (id === 'cnn') {
    const N = pick([16, 24, 28, 32, 64]);
    const F = pick([3, 5]);
    const P = pick([0, 1]);
    const S = 1;
    const Oconv = Math.floor((N - F + 2 * P) / S) + 1;
    const Opool = Math.floor(Oconv / 2);
    const m1 = [rnd(3, 6), rnd(1, 4)], m2 = [rnd(0, 2), rnd(0, 2)];
    const c1 = -0.5 * (m1[0] ** 2 + m1[1] ** 2);
    const c2 = -0.5 * (m2[0] ** 2 + m2[1] ** 2);
    const bConst = r2(c1 - c2);
    const st = `<p>(1) CNN 輸入 $${N}\\times${N}$，經 $${F}\\times${F}$ Conv（padding $P=${P}$、stride $1$），再經 $2\\times 2$ Max-Pool（stride $2$）。求 Conv 後同 Pool 後嘅輸出邊長。<br>(2) Minimum-Distance Classifier 中 $\\mathbf{m}_1 = [${m1[0]}, ${m1[1]}]^T$、$\\mathbf{m}_2 = [${m2[0]}, ${m2[1]}]^T$。求決策邊界 $d_1(\\mathbf{x})-d_2(\\mathbf{x}) = (${m1[0] - m2[0]})x_1 + (${m1[1] - m2[1]})x_2 + c = 0$ 中嘅常數項 $c$：</p>`;
    const steps = [
      { t: 'Step 1 · CNN 輸出尺寸', html: `<p>Conv: $(${N}-${F}+2\\times${P})/1 + 1 = ${Oconv}$；$2\\times 2$ Pool (stride 2): $\\lfloor ${Oconv}/2 \\rfloor = ${Opool}$</p>` },
      { t: 'Step 2 · Min-Distance 常數項', html: `<p>$c = -\\frac{1}{2}\\|\\mathbf{m}_1\\|^2 + \\frac{1}{2}\\|\\mathbf{m}_2\\|^2 = ${c1} - (${c2}) = ${bConst}$</p>` },
    ];
    return { statement: st, fields: [{ label: 'Conv 邊長', ans: Oconv, tol: 0 }, { label: 'Pool 邊長', ans: Opool, tol: 0 }, { label: '邊界常數 c', ans: bConst, tol: 0.05 }], steps };
  }
}

/* render $...$ inside generated strings: KaTeX (from cdnjs) when available, TeX-lite fallback otherwise */
function texToHtml(s) {
  return String(s).replace(/\$([^$]+)\$/g, (m, t) => {
    if (window.katex) {
      try { return window.katex.renderToString(t, { throwOnError: false, output: 'html' }); } catch (e) { /* fall through */ }
    }
    return '<span class="mono">' + texLiteFull(t) + '</span>';
  });
}
function texLiteFull(t) {
  let s = t;
  s = s.replace(/\\begin\{bmatrix\}([\s\S]*?)\\end\{bmatrix\}/g, (m, body) => {
    const rows = body.split('\\\\').map((r) => r.split('&').map((x) => x.trim()));
    return '<table class="mat" style="display:inline-table;vertical-align:middle">' + rows.map((r) => '<tr>' + r.map((x) => `<td>${minus(x)}</td>`).join('') + '</tr>').join('') + '</table>';
  });
  s = s.replace(/\\(max|min|log)/g, '$1').replace(/\\left|\\right/g, '');
  s = s.replace(/\^\{([^{}]+)\}/g, '<sup>$1</sup>').replace(/\^(\w|\*)/g, '<sup>$1</sup>').replace(/_\{([^{}]+)\}/g, '<sub>$1</sub>').replace(/_(\w)/g, '<sub>$1</sub>');
  s = s.replace(/\\d?frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)').replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');
  s = s.replace(/\\sum/g, 'Σ').replace(/\\nabla/g, '∇').replace(/\\gamma/g, 'γ').replace(/\\pi/g, 'π').replace(/\\sigma/g, 'σ').replace(/\\times/g, '×').replace(/\\cdot/g, '·').replace(/\\le/g, '≤').replace(/\\ge/g, '≥').replace(/\\to/g, '→').replace(/\\approx/g, '≈')
    .replace(/\\ /g, ' ').replace(/\\,/g, ' ').replace(/\\\{/g, '{').replace(/\\\}/g, '}');
  s = s.replace(/\\[a-zA-Z]+/g, '');
  return minusText(s);
}
function minusText(html) { return html.replace(/(^|>)([^<]*)/g, (m, a, b) => a + b.replace(/-/g, '−')); }

function renderDrills(root) {
  const want = presets.drill; presets.drill = null;
  root.append(h('div', { class: 'page-head narrow' }, h('div', { class: 'eyebrow' }, 'Worked examples → faded hints → solo'), h('h1', {}, '計數操練'),
    h('p', { class: 'lede' }, '每題都係隨機生成，可以無限練。卡住就撳「下一步提示」逐步睇（faded worked example）；做完撳「檢查」。')));
  const tabs = h('div', { class: 'drill-tabs', role: 'tablist' });
  const stage = h('div', { class: 'narrow' });
  let current = want || 'restoration';
  DRILLS.forEach((d) => {
    const b = h('button', { type: 'button', role: 'tab', 'aria-pressed': String(d.id === current) }, h('span', { class: 'l' }, 'L' + d.l), d.short);
    b.addEventListener('click', () => { current = d.id; $$('button', tabs).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); showDrill(stage, d.id); });
    tabs.appendChild(b);
  });
  root.append(h('div', { class: 'narrow' }, tabs), stage);
  showDrill(stage, current);
}

function showDrill(stage, id) {
  const d = DRILLS.find((x) => x.id === id);
  const P = buildDrill(id);
  stage.innerHTML = '';
  const stat = state.drills[id] || { n: 0, c: 0 };
  const statEl = h('span', { class: 'chip' }, `做咗 ${stat.n} 題 · 全對 ${stat.c}`);
  const head = h('div', { class: 'row', style: { justifyContent: 'space-between', marginBottom: '8px' } },
    h('div', {}, h('h2', { style: { fontSize: '1.15rem' }, html: texToHtml(esc(d.title).replace(/\\\\/g, '\\')) }), h('div', { class: 'small muted', html: texToHtml(d.desc) })), statEl);
  const prob = h('div', { class: 'prob', html: texToHtml(P.statement) });
  const inputs = P.fields.map((f) => h('input', { type: 'text', class: 'num sm', inputmode: 'decimal', autocomplete: 'off', 'aria-label': f.label }));
  const fieldBlock = (fs, idxs) => h('div', { class: 'num-inputs', style: { marginTop: '6px' } }, ...idxs.map((i) => h('label', {}, P.fields[i].label, inputs[i])));
  let fieldsEl;
  if (P.groups) {
    const gA = P.fields.map((f, i) => (f.group === 'A' ? i : -1)).filter((i) => i >= 0);
    const gB = P.fields.map((f, i) => (f.group === 'B' ? i : -1)).filter((i) => i >= 0);
    fieldsEl = h('div', {}, h('div', { class: 'small', style: { fontWeight: 600, marginTop: '10px' }, html: P.groups.A }), fieldBlock(P.fields, gA),
      h('div', { class: 'small', style: { fontWeight: 600, marginTop: '12px' }, html: P.groups.B }), fieldBlock(P.fields, gB));
  } else fieldsEl = fieldBlock(P.fields, P.fields.map((_, i) => i));
  const result = h('div', { class: 'result-line', hidden: true });
  const stepsBox = h('div', { class: 'steps' });
  let shown = 0;
  const hintBtn = h('button', { class: 'btn', type: 'button' }, `下一步提示（0/${P.steps.length}）`);
  const showStep = () => {
    if (shown >= P.steps.length) return;
    const s = P.steps[shown++];
    stepsBox.appendChild(h('div', { class: 'step' }, h('h5', {}, s.t), h('div', { html: texToHtml(s.html) })));
    hintBtn.textContent = `下一步提示（${shown}/${P.steps.length}）`;
    if (shown >= P.steps.length) hintBtn.disabled = true;
  };
  hintBtn.addEventListener('click', showStep);
  const fullBtn = h('button', { class: 'btn', type: 'button', onclick: () => { while (shown < P.steps.length) showStep(); } }, '完整解答');
  let checked = false;
  const check = h('button', { class: 'btn primary', type: 'button' }, '檢查');
  check.addEventListener('click', () => {
    let all = true, blank = false;
    P.fields.forEach((f, i) => {
      const raw = inputs[i].value.trim();
      inputs[i].classList.remove('good', 'badv');
      if (!raw) { blank = true; all = false; return; }
      let ok;
      if (f.none && /^(x|無|冇|none|na|n\/a|-)$/i.test(raw)) ok = f.ans === null;
      else ok = f.ans !== null && numOk(parseNum(raw), f.ans, f.tol);
      inputs[i].classList.add(ok ? 'good' : 'badv');
      if (!ok) all = false;
    });
    if (blank) { result.hidden = false; result.className = 'result-line'; result.textContent = '仲有格未填。'; return; }
    result.hidden = false;
    result.className = 'result-line ' + (all ? 'ok' : 'bad');
    result.textContent = all ? '✓ 全部正確！撳「新題目」再嚟。' : '✗ 有錯（紅色格）。用「下一步提示」對一對步驟。';
    if (!checked) {
      checked = true;
      const s = state.drills[id] || { n: 0, c: 0 };
      s.n += 1; if (all) s.c += 1; s.t = now();
      state.drills[id] = s; commit();
      statEl.textContent = `做咗 ${s.n} 題 · 全對 ${s.c}`;
    }
  });
  inputs.forEach((inp) => inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); check.click(); } }));
  const reveal = h('button', { class: 'btn ghost', type: 'button', onclick: () => { P.fields.forEach((f, i) => { inputs[i].placeholder = f.ans === null ? 'x' : minus(f.ans); }); } }, '顯示答案');
  const next = h('button', { class: 'btn', type: 'button', onclick: () => { showDrill(stage, id); ensureTop(stage); } }, '新題目 ↻');
  stage.append(h('div', { class: 'panel' }, head, prob, fieldsEl,
    h('div', { class: 'row drill-actions', style: { marginTop: '12px' } }, check, hintBtn, fullBtn, reveal, next), result, stepsBox));
}
