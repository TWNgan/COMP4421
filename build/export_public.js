// Export the public (GitHub) copy of the study site.
// Leaves out the HKUST-only 2022 paper, its figure crops and the current-semester Assignment 1 solutions;
// everything else (notes, drills, quizzes, flashcards, labs, mock paper) is copied with private passages removed.
//   node export_public.js <outDir>
const fs = require('fs');
const path = require('path');
const { publicText, CITATION } = require('./sanitize.js');

const SRC = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(SRC, 'public-repo'));
const write = (rel, text) => { const p = path.join(OUT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); };
const copy = (rel, to = rel) => write(to, fs.readFileSync(path.join(SRC, rel)));

// notes: public text only; past paper + assignment are not exported
const NOTES = ['L1_introduction.md', 'L2_fundamentals.md', 'L3_image_transformation.md', 'L4_spatial_filtering.md', 'L5_frequency_filtering.md', 'formulas.md', 'method.md', 'mock.md'];
for (const f of NOTES) write('notes/' + f, publicText(fs.readFileSync(path.join(SRC, 'notes', f), 'utf8')));

// data: drop items flagged `private`, strip past-paper / assignment citations from the rest
for (const f of ['cards.txt', 'quiz.txt']) {
  const lines = fs.readFileSync(path.join(SRC, 'data', f), 'utf8').split('\n');
  const out = [];
  let skip = false, dropped = 0;
  for (const line of lines) {
    if (line.startsWith('@ ')) { skip = /\sprivate\b/.test(line); if (skip) dropped++; }
    if (!skip) out.push(line.replace(CITATION, ''));
  }
  write('data/' + f, out.join('\n'));
  console.log(`data/${f}: dropped ${dropped} private item(s)`);
}

// build tooling + app sources (unchanged)
for (const f of ['build.js', 'md.js', 'sanitize.js', 'package.json', 'package-lock.json']) copy('build/' + f);
for (const f of fs.readdirSync(path.join(SRC, 'build', 'src'))) copy('build/src/' + f);
for (const f of ['test_mobile_flow.py', 'audit_mobile.py']) copy('verify/' + f);
copy('build/README.public.md', 'README.md');
write('.gitignore', ['build/node_modules/', 'site/', 'shots/', '__pycache__/', '*.pyc', '.DS_Store', ''].join('\n'));

// final guard: nothing marked private may leak into the export
const leaks = [];
const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'node_modules' && e.name !== '.git') walk(p); } else if (/\.(md|txt)$/.test(e.name) && !/README/.test(e.name)) { const t = fs.readFileSync(p, 'utf8'); if (/<!-- \/?private -->|官方答案|標準答案|\sprivate\n/.test(t)) leaks.push(p); } } };
walk(OUT);
if (leaks.length) { console.error('LEAK CHECK FAILED:', leaks); process.exit(1); }
console.log('exported public copy to', OUT);
