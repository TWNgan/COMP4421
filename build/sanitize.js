// Course-material markers used in notes/*.md:
//   <!-- private --> … <!-- /private -->   content drawn from the HKUST-only past paper or the current assignment
//   <!-- public: text -->                  replacement text used only in the public (GitHub) copy
// The full build keeps private content and drops the markers; the public export removes private content.

function stripMarkers(s) {
  return s
    .replace(/^<!-- \/?private -->\r?\n/gm, '')
    .replace(/<!-- \/?private -->/g, '')
    .replace(/^<!-- public: .*? -->\r?\n/gm, '')
    .replace(/<!-- public: .*? -->/g, '');
}

// "（2022 Q1(3)(a) 官方答案）", "（Assignment 1 P6 hint）" … → removed
const CITATION = /（[^（）\n]*?(?:2022|Assignment 1|A1 P\d)[^（）\n]*?）/g;

function publicText(s) {
  let out = s
    .replace(/^<!-- private -->\r?\n[\s\S]*?^<!-- \/private -->\r?\n/gm, '')
    .replace(/<!-- private -->[^\n]*?<!-- \/private -->/g, '')
    .replace(/^<!-- public: (.*?) -->$/gm, '$1')
    .replace(/<!-- public: (.*?) -->/g, '$1')
    .replace(CITATION, '');
  if (/<!-- \/?private -->|<!-- public:/.test(out)) throw new Error('unbalanced private/public marker');
  return out;
}

module.exports = { stripMarkers, publicText, CITATION };
