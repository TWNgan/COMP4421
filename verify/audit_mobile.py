"""Phone-size audit: per view -> horizontal overflow, small tap targets, input font size (<16px zooms iOS), screenshots."""
import asyncio, json, os, sys
from playwright.async_api import async_playwright

SP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # repo / workspace root
URL = 'file://' + SP + '/site/COMP4421_Midterm_Study.html'
KATEX = SP + '/build/node_modules/katex/dist/katex.min.js'
SHOTS = SP + '/shots/m'
os.makedirs(SHOTS, exist_ok=True)
VIEWS = ['plan', 'L1', 'L2', 'L3', 'L4', 'L5', 'method', 'drills', 'quiz', 'cards', 'labs', 'pastpaper', 'assignment', 'mock', 'formulas', 'phrases']

async def route(r):
    u = r.request.url
    if 'cdnjs' in u and 'katex' in u:
        await r.fulfill(path=KATEX, content_type='application/javascript')
    elif u.startswith('file://') or u.startswith('data:'):
        await r.continue_()
    else:
        await r.abort()

PROBE = r'''() => {
  const W = document.documentElement.clientWidth;
  const scope = [document.querySelector('.view.active'), document.querySelector('.topbar'), document.querySelector('.bottom-nav')].filter(Boolean);
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const small = {}; const fonts = {};
  for (const root of scope) {
    for (const el of root.querySelectorAll('button, a[href], input, select, summary, textarea, [role="button"]')) {
      if (!vis(el)) continue;
      if (el.closest('.katex')) continue;
      const r = el.getBoundingClientRect();
      const tag = el.tagName.toLowerCase() + (el.type ? '[' + el.type + ']' : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '');
      const inlineLink = el.tagName === 'A' && getComputedStyle(el).display === 'inline';
      if (!inlineLink && (r.height < 36 || r.width < 32)) { small[tag] = small[tag] || { n: 0, h: Math.round(r.height), w: Math.round(r.width), txt: (el.textContent || el.value || '').trim().slice(0, 18) }; small[tag].n++; }
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName) && el.type !== 'checkbox' && el.type !== 'radio' && el.type !== 'range') {
        const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < 16) fonts[tag] = fs;
      }
    }
  }
  // elements poking past the right edge (outside scroll containers)
  const wide = [];
  const isScroller = (el) => { for (let p = el.parentElement; p; p = p.parentElement) { const ox = getComputedStyle(p).overflowX; if (ox === 'auto' || ox === 'scroll' || ox === 'hidden') return true; } return false; };
  for (const el of (scope[0] || document.body).querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (r.right > W + 1 && r.width > 0 && !isScroller(el)) { wide.push(el.tagName + '.' + (typeof el.className === 'string' ? el.className : '') + ' w=' + Math.round(r.width)); if (wide.length > 6) break; }
  }
  return { overflow: document.documentElement.scrollWidth > W + 1, sw: document.documentElement.scrollWidth, W, small, fonts, wide, height: document.documentElement.scrollHeight };
}'''

async def run(w, h, scheme, tag):
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, color_scheme=scheme, has_touch=True, is_mobile=True)
        page = await ctx.new_page()
        errs = []
        page.on('pageerror', lambda e: errs.append(str(e)))
        page.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' and 'Failed to load resource' not in m.text and 'ERR_FAILED' not in m.text else None)
        await page.route('**/*', route)
        await page.goto(URL)
        await page.wait_for_timeout(900)
        out = {}
        for v in VIEWS:
            await page.evaluate(f"location.hash = '{v}'")
            await page.wait_for_timeout(450)
            res = await page.evaluate(PROBE)
            out[v] = res
            await page.screenshot(path=f'{SHOTS}/{tag}_{v}.png')
        print(json.dumps({'tag': tag, 'errors': errs[:10]}, ensure_ascii=False))
        for v, r in out.items():
            print(v, 'overflow' if r['overflow'] else 'ok', r['sw'], '| small:', json.dumps(r['small'], ensure_ascii=False)[:600], '| fonts<16:', r['fonts'], '| wide:', r['wide'][:3], '| h', r['height'])
        await b.close()

async def main():
    specs = sys.argv[1:] or ['390x844']
    for s in specs:
        dims, _, scheme = s.partition(':')
        w, h = map(int, dims.split('x'))
        await run(w, h, scheme or 'light', f'{w}{"d" if scheme == "dark" else ""}')

asyncio.run(main())
