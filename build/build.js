// Build the single-file study site.
const fs = require('fs');
const path = require('path');
const { renderDoc, renderText } = require('./md.js');
const { stripMarkers } = require('./sanitize.js');

const SP = path.resolve(__dirname, '..');
const NOTES = path.join(SP, 'notes');
const DATA_DIR = path.join(SP, 'data');
const ASSETS = path.join(SP, 'assets');
const OUT = path.join(SP, 'site');
fs.mkdirSync(OUT, { recursive: true });
const errors = [];

function parseBlocks(file) {
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const blocks = [];
  let cur = null, lastKey = null;
  for (const raw of lines) {
    const line = raw.replace(/\r$/, '');
    if (line.startsWith('#') && !cur) continue;
    if (/^#\s/.test(line)) { continue; }
    if (line.startsWith('@ ')) {
      cur = { head: line.slice(2).trim(), fields: {} }; blocks.push(cur); lastKey = null; continue;
    }
    if (!cur) continue;
    const m = line.match(/^([A-Z]):\s?(.*)$/);
    if (m) {
      lastKey = m[1];
      (cur.fields[lastKey] = cur.fields[lastKey] || []).push(m[2]);
    } else if (lastKey) {
      const arr = cur.fields[lastKey];
      arr[arr.length - 1] += '\n' + line;
    }
  }
  for (const b of blocks) for (const k of Object.keys(b.fields)) b.fields[k] = b.fields[k].map((s) => s.replace(/\n+$/, ''));
  return blocks;
}

// ---------- cards ----------
const cards = parseBlocks(path.join(DATA_DIR, 'cards.txt')).map((b) => {
  const m = b.head.match(/^(\S+)\s+\[(\w+)\]/);
  if (!m) throw new Error('bad card head ' + b.head);
  const id = m[1];
  const lm = id.match(/^L(\d+)/);
  return { id, l: lm ? parseInt(lm[1], 10) : 1, tag: m[2], f: renderText(b.fields.F[0], id, errors), b: renderText(b.fields.B[0], id, errors) };
});

// ---------- quiz ----------
const quiz = parseBlocks(path.join(DATA_DIR, 'quiz.txt')).map((b) => {
  const parts = b.head.split(/\s+/);
  const id = parts[0], type = parts[1];
  const lm = id.match(/^L(\d+)/);
  const q = { id, l: lm ? parseInt(lm[1], 10) : 1, type, pre: parts.includes('pre'), q: renderText(b.fields.Q[0], id, errors) };
  const A = (b.fields.A || [''])[0].trim();
  if (type === 'mcq') { q.o = b.fields.O.map((o) => renderText(o, id, errors)); q.a = parseInt(A, 10); if (!(q.a >= 1 && q.a <= q.o.length)) errors.push(id + ' bad mcq answer'); }
  else if (type === 'num') { q.a = parseFloat(A); if (!isFinite(q.a)) errors.push(id + ' bad num'); }
  else if (type === 'nums') { q.a = A.split(';').map((x) => parseFloat(x)); if (q.a.some((x) => !isFinite(x))) errors.push(id + ' bad nums'); q.labels = (b.fields.L || [''])[0].split(';').map((x) => x.trim()); }
  else if (type === 'open') { q.a = renderText(A, id, errors); q.p = (b.fields.P || []).map((p) => renderText(p, id, errors)); }
  if (b.fields.T) q.tol = parseFloat(b.fields.T[0]);
  if (b.fields.E) q.e = renderText(b.fields.E[0], id, errors);
  return q;
});
const ids = new Set();
for (const x of [...cards, ...quiz]) { if (ids.has(x.id)) errors.push('duplicate id ' + x.id); ids.add(x.id); }

// ---------- documents ----------
function doc(file, prefix, optional) {
  const fp = path.join(NOTES, file);
  if (optional && !fs.existsSync(fp)) return null; // public edition: HKUST-only material not shipped
  let src = stripMarkers(fs.readFileSync(fp, 'utf8'));
  src = src.replace(/\(asset:([\w-]+)\)/g, (m, name) => {
    const p = path.join(ASSETS, name + '.jpg');
    const b64 = fs.readFileSync(p).toString('base64');
    return `(data:image/jpeg;base64,${b64})`;
  });
  return renderDoc(src, file, errors, prefix);
}
const notes = {};
for (const [lid, file] of [
  ['L1', 'L1_introduction.md'],
  ['L2', 'L2_fundamentals.md'],
  ['L3', 'L3_image_transformation.md'],
  ['L4', 'L4_spatial_filtering.md'],
  ['L5', 'L5_frequency_filtering.md'],
  ['L6', 'L6_image_restoration.md'],
  ['L7', 'L7_color_image_processing.md'],
  ['L8', 'L8_image_compression.md'],
  ['L9', 'L9_morphological_image_processing.md'],
  ['L10', 'L10_image_segmentation.md'],
  ['L11', 'L11_image_registration.md'],
  ['L12', 'L12_feature_extraction.md'],
  ['L13', 'L13_image_classification.md'],
]) {
  notes[lid] = doc(file, lid);
}
const formulas = doc('formulas.md', 'F').html;
const method = doc('method.md', 'M').html;
const cram3h = doc('cram3h.md', 'C3');
const pastpaper = doc('pastpaper.md', 'PP', true);
const assignment = doc('assignment.md', 'AS', true);
const mock = doc('mock.md', 'MK');

const edition = pastpaper && assignment ? 'full' : 'public';
const DATA = { edition, notes, formulas, method, cram3h, pastpaper, assignment, mock, cards, quiz };

// ---------- KaTeX css with inlined fonts ----------
const kdir = path.join(__dirname, 'node_modules/katex/dist');
let kcss = fs.readFileSync(path.join(kdir, 'katex.min.css'), 'utf8');
kcss = kcss.replace(/src:url\(fonts\/(KaTeX_[\w-]+)\.woff2\) format\("woff2"\)(,url\([^)]+\) format\("[^"]+"\))*/g, (m, name) => {
  const b64 = fs.readFileSync(path.join(kdir, 'fonts', name + '.woff2')).toString('base64');
  return `src:url(data:font/woff2;base64,${b64}) format("woff2")`;
});
if (/url\(fonts\//.test(kcss)) errors.push('KaTeX css still references external fonts');

// ---------- scripts ----------
const order = ['core.js', 'views.js', 'quiz.js', 'cards.js', 'drills.js', 'labs.js', 'mobile.js', 'main.js'];
const scripts = order.map((f) => `/* ---- ${f} ---- */\n` + fs.readFileSync(path.join(__dirname, 'src', f), 'utf8')).join('\n');
const styles = fs.readFileSync(path.join(__dirname, 'src', 'styles.css'), 'utf8');
const shell = fs.readFileSync(path.join(__dirname, 'src', 'shell.html'), 'utf8');

const json = JSON.stringify(DATA).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--');
// KaTeX runtime inlined: works offline / on flaky phone data and needs no third-party host
const kjs = fs.readFileSync(path.join(kdir, 'katex.min.js'), 'utf8').replace(/<\/(script)/gi, '<\\/$1');
const page = shell
  .replace('%%KATEX_CSS%%', () => kcss)
  .replace('%%KATEX_JS%%', () => kjs)
  .replace('%%STYLES%%', () => styles)
  .replace('%%DATA%%', () => json)
  .replace('%%SCRIPTS%%', () => scripts);

fs.writeFileSync(path.join(OUT, 'comp4421-final.html'), page);
const standalone = '<!doctype html><html lang="zh-Hant-HK"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>' + page + '</body></html>';
fs.writeFileSync(path.join(OUT, 'COMP4421_Final_Study.html'), standalone);
if (process.argv.includes('--index')) fs.writeFileSync(path.join(SP, 'index.html'), standalone);

console.log('edition', edition, '| cards', cards.length, 'quiz', quiz.length, 'by lecture:', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((l) => `L${l}:${cards.filter((c) => c.l === l).length}c/${quiz.filter((q) => q.l === l).length}q`).join(' '));
console.log('page size', (page.length / 1024).toFixed(0), 'KB; json', (json.length / 1024).toFixed(0), 'KB; katex css', (kcss.length / 1024).toFixed(0), 'KB');
if (errors.length) { console.log('ERRORS:'); errors.forEach((e) => console.log(' -', e)); process.exitCode = 1; }
