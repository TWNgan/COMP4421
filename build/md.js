// Markdown + KaTeX renderer used at build time.
const katex = require('katex');
const MarkdownIt = require('markdown-it');
const container = require('markdown-it-container');

const CALLOUTS = {
  key: '核心概念',
  exam: 'Exam-ready English',
  warn: '常見錯誤',
  tip: '記憶法',
  example: '例題',
  why: '點解？',
};

function protectMath(src, errors, ctx) {
  const store = [];
  const render = (tex, display) => {
    try {
      return katex.renderToString(tex, {
        displayMode: display,
        throwOnError: true,
        output: 'html',
        strict: 'ignore',
        trust: false,
      });
    } catch (e) {
      errors.push(`[${ctx}] KaTeX error: ${e.message} in: ${tex}`);
      return `<code class="tex-error">${tex}</code>`;
    }
  };
  // display math first
  src = src.replace(/\$\$([\s\S]+?)\$\$/g, (m, tex) => {
    store.push(render(tex.trim(), true));
    return `@@MATH${store.length - 1}@@`;
  });
  // inline math: $...$ on one line
  src = src.replace(/(?<![\\$])\$(?!\s)([^$\n]+?)(?<!\s)\$(?!\$)/g, (m, tex) => {
    store.push(render(tex, false));
    return `@@MATH${store.length - 1}@@`;
  });
  return { src, store };
}

function restoreMath(html, store) {
  return html.replace(/@@MATH(\d+)@@/g, (m, i) => store[+i]);
}

function makeMd(opts = {}) {
  const md = new MarkdownIt({ html: true, linkify: false, typographer: false, breaks: false });
  for (const [name, label] of Object.entries(CALLOUTS)) {
    md.use(container, name, {
      render(tokens, idx) {
        if (tokens[idx].nesting === 1) {
          return `<div class="callout callout-${name}"><div class="callout-label">${label}</div><div class="callout-body">\n`;
        }
        return '</div></div>\n';
      },
    });
  }
  md.use(container, 'answer', {
    render(tokens, idx) {
      if (tokens[idx].nesting === 1) {
        const m = tokens[idx].info.trim().match(/^answer\s*(.*)$/);
        const label = (m && m[1]) ? m[1] : '顯示答案 / 評分要點';
        return `<details class="answer"><summary>${label}</summary><div class="answer-body">\n`;
      }
      return '</div></details>\n';
    },
  });
  // links open in new tab
  const defaultLinkOpen = md.renderer.rules.link_open || ((t, i, o, e, s) => s.renderToken(t, i, o));
  md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
    const href = tokens[idx].attrGet('href') || '';
    if (/^https?:/.test(href)) {
      tokens[idx].attrSet('target', '_blank');
      tokens[idx].attrSet('rel', 'noopener');
    }
    return defaultLinkOpen(tokens, idx, options, env, self);
  };
  // wrap tables for horizontal scroll
  md.renderer.rules.table_open = () => '<div class="table-wrap"><table>\n';
  md.renderer.rules.table_close = () => '</table></div>\n';
  // code blocks: wrap for scroll
  const defaultFence = md.renderer.rules.fence;
  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    return `<div class="code-wrap">${defaultFence(tokens, idx, options, env, self)}</div>`;
  };
  return md;
}

const mdBlock = makeMd();

// Render a full markdown document (notes). Returns {html, toc}
function renderDoc(src, ctx, errors, idPrefix) {
  const { src: s2, store } = protectMath(src, errors, ctx);
  const env = {};
  const tokens = mdBlock.parse(s2, env);
  const toc = [];
  let h2 = 0, h3 = 0;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.type === 'heading_open') {
      const level = +t.tag.slice(1);
      const inline = tokens[i + 1];
      const text = inline.content;
      let id;
      if (level === 2) { h2++; h3 = 0; id = `${idPrefix}-s${h2}`; }
      else if (level === 3) { h3++; id = `${idPrefix}-s${h2}-${h3}`; }
      else if (level === 1) { id = `${idPrefix}-top`; }
      if (id) {
        t.attrSet('id', id);
        if (level === 2) toc.push({ id, text: restoreMath(mdBlock.renderInline(text), store).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'"), level });
      }
    }
  }
  let html = mdBlock.renderer.render(tokens, mdBlock.options, env);
  html = restoreMath(html, store);
  // task-list checkboxes
  let n = 0;
  html = html.replace(/<li>\[ \] /g, () => `<li class="task"><label><input type="checkbox" data-check="${idPrefix}-c${++n}"> `)
             .replace(/(<li class="task"><label>[\s\S]*?)<\/li>/g, '$1</label></li>');
  return { html, toc };
}

// Render a short inline-ish string (quiz/flashcard). Paragraphs allowed.
function renderText(src, ctx, errors) {
  if (src == null) return '';
  const { src: s2, store } = protectMath(String(src), errors, ctx);
  let html;
  if (/\n\s*\n|^\s*[-*] |\n\s*[-*] |^\s*\d+\. |\n\|/.test(s2)) {
    html = mdBlock.render(s2);
  } else {
    html = mdBlock.renderInline(s2);
  }
  return restoreMath(html, store);
}

module.exports = { renderDoc, renderText, protectMath, restoreMath };
