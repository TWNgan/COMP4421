"""End-to-end phone flow: tab bar, notes hub sheet, TOC sheet, auto-hiding bars, reading position,
quiz/cards/drills ergonomics, ± key, sticky timer, theme toggle."""
import asyncio, json, os
from playwright.async_api import async_playwright

SP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # repo / workspace root
URL = 'file://' + SP + '/site/COMP4421_Midterm_Study.html'
SHOTS = SP + '/shots/flow'
os.makedirs(SHOTS, exist_ok=True)
ok_all = True

def check(name, cond, extra=''):
    global ok_all
    ok_all &= bool(cond)
    print(('PASS ' if cond else 'FAIL ') + name + (('  ' + str(extra)) if extra else ''))

async def route(r):
    u = r.request.url
    if u.startswith('file://') or u.startswith('data:'):
        await r.continue_()
    else:
        await r.abort()  # prove the page works with no network at all (fonts fall back)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
        page = await ctx.new_page()
        errs = []
        page.on('pageerror', lambda e: errs.append(str(e)))
        page.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' and 'ERR_FAILED' not in m.text and 'Failed to load resource' not in m.text else None)
        await page.route('**/*', route)
        await page.goto(URL)
        await page.wait_for_timeout(800)
        ev = page.evaluate

        check('katex inlined (no network)', await ev('!!window.katex'))
        check('pointer coarse emulated', await ev("matchMedia('(pointer: coarse)').matches"))
        # exam date -> compact countdown visible on phone
        await page.fill('#exam-dt', '2026-10-15T09:00'); await page.dispatch_event('#exam-dt', 'change'); await page.wait_for_timeout(300)
        vis = await ev("(() => { const c = document.querySelector('#count-chip'); const r = c.getBoundingClientRect(); return r.width > 0 && getComputedStyle(c).display !== 'none' ? c.innerText : null; })()")
        check('countdown chip visible on phone', vis, vis)
        await page.screenshot(path=f'{SHOTS}/01_plan.png')

        # notes hub sheet
        await page.tap('.bn-item[data-bn="notes"]'); await page.wait_for_timeout(300)
        check('notes hub sheet opens', await ev("!document.querySelector('#sheet').hidden"))
        await page.screenshot(path=f'{SHOTS}/02_hub.png')
        await page.tap('#sheet .sheet-list .sheet-item:has-text("強度轉換")'); await page.wait_for_timeout(500)
        check('L3 opened from hub, sheet closed', await ev("document.body.dataset.view === 'L3' && document.querySelector('#sheet').hidden"))
        check('bottom nav highlights 筆記', await ev("document.querySelector('.bn-item[data-bn=notes]').getAttribute('aria-current') === 'page'"))

        # scroll down: bars hide, progress bar moves, reading position saved
        for y in (1500, 3000, 4500, 6000):
            await ev(f'window.scrollTo(0, {y})'); await page.wait_for_timeout(120)
        await page.wait_for_timeout(600)
        check('bars auto-hide while scrolling down', await ev("document.body.classList.contains('chrome-hide')"))
        prog = await ev("getComputedStyle(document.querySelector('#read-progress')).transform")
        check('reading progress bar moves', prog not in ('none', 'matrix(0, 0, 0, 1, 0, 0)'), prog)
        rp = await ev("localStorage.getItem('comp4421-readpos')")
        check('reading position saved', rp and 'L3' in rp, rp)
        await page.screenshot(path=f'{SHOTS}/03_reading_hidden_bars.png')
        await ev('window.scrollTo(0, 5800)'); await page.wait_for_timeout(250)
        check('bars come back on scroll up', not await ev("document.body.classList.contains('chrome-hide')"))

        # TOC sheet via FAB
        check('FAB visible on notes', await ev("!document.querySelector('#toc-fab').hidden"))
        await page.tap('#toc-fab'); await page.wait_for_timeout(300)
        n_items = await ev("document.querySelectorAll('#sheet .sheet-item').length")
        cur = await ev("(document.querySelector('#sheet .sheet-item.current') || {}).textContent")
        check('TOC sheet lists sections + marks current', n_items > 8 and cur, f'{n_items} items, current={cur}')
        await page.screenshot(path=f'{SHOTS}/04_toc_sheet.png')
        target = await ev("document.querySelectorAll('#sheet .sheet-list')[1].children[3].textContent")
        await ev("document.querySelectorAll('#sheet .sheet-list')[1].children[3].click()"); await page.wait_for_timeout(400)
        top = await ev("(() => { const hs = [...document.querySelectorAll('#view-L3 .notes h2[id], #view-L3 .notes h3[id]')]; const el = hs[3]; return Math.round(el.getBoundingClientRect().top); })()")
        check('TOC jump lands heading near top', 0 <= top <= 120, f'{target!r} top={top}')
        y_l3 = await ev('window.scrollY')

        # quiz via tab bar
        await page.tap('.bn-item[data-bn="quiz"]'); await page.wait_for_timeout(400)
        await page.tap('#view-quiz button:has-text("開始混合測驗")'); await page.wait_for_timeout(300)
        answered = 0
        for i in range(6):
            card = await page.query_selector('#view-quiz .q-card')
            opts = await card.query_selector_all('.opt')
            if not opts:
                skip = await card.query_selector('textarea')
                inps = await card.query_selector_all('input.num')
                if inps:
                    for inp in inps: await inp.fill('1')
                    await (await card.query_selector('button:has-text("幾肯定")')).tap()
                elif skip:
                    await skip.fill('x'); await (await card.query_selector('button:has-text("睇參考答案")')).tap(); await page.wait_for_timeout(100)
                    await (await card.query_selector('button:has-text("漏咗要點")')).tap()
            else:
                await opts[-1].tap(); await page.wait_for_timeout(450)
                vis_conf = await ev("(() => { const r = document.querySelector('#view-quiz .conf-row').getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; })()")
                if i == 0: check('confidence buttons scrolled into view after picking', vis_conf)
                await (await card.query_selector('button:has-text("幾肯定")')).tap()
            await page.wait_for_timeout(500)
            fbv = await ev("(() => { const f = document.querySelector('#view-quiz .feedback'); if (!f) return false; const r = f.getBoundingClientRect(); return r.top < innerHeight - 40; })()")
            if i == 0:
                check('feedback visible after submit', fbv)
                await page.screenshot(path=f'{SHOTS}/05_quiz_feedback.png')
            nxt = await card.query_selector('button:has-text("下一題")')
            await nxt.tap(); await page.wait_for_timeout(250)
            ctop = await ev("Math.round(document.querySelector('#view-quiz .narrow:last-child').getBoundingClientRect().top)")
            if ctop < -5 or ctop > 844 * 0.5: check(f'next question in view (#{i})', False, ctop)
            answered += 1
        check('answered 6 quiz questions on phone', answered == 6)

        # back to notes keeps scroll position
        await page.tap('.bn-item[data-bn="notes"]'); await page.wait_for_timeout(250)
        await page.tap('#sheet .sheet-list .sheet-item:has-text("強度轉換")'); await page.wait_for_timeout(400)
        y_back = await ev('window.scrollY')
        check('returning to L3 restores scroll position', abs(y_back - y_l3) < 5, f'{y_l3} -> {y_back}')

        # flashcards: tap face to flip, grade buttons visible, next card at top
        await page.tap('.bn-item[data-bn="cards"]'); await page.wait_for_timeout(300)
        await page.tap('#view-cards .deck .btn >> nth=0'); await page.wait_for_timeout(250)
        await page.tap('#view-cards .fc-front'); await page.wait_for_timeout(450)
        g = await ev("(() => { const g = document.querySelector('#view-cards .grades'); const r = g.getBoundingClientRect(); return !g.hidden && r.bottom <= innerHeight + 1; })()")
        check('tap card face flips + grade buttons visible', g)
        await page.screenshot(path=f'{SHOTS}/06_card_flipped.png')
        await page.tap('#view-cards .grades .btn.ok'); await page.wait_for_timeout(250)
        check('graded card saved', await ev("Object.keys(JSON.parse(localStorage.getItem('comp4421-midterm-v1')).cards).length >= 1"))

        # drills: DFT, ± key
        await page.tap('.bn-item[data-bn="drills"]'); await page.wait_for_timeout(300)
        await page.tap('#view-drills .drill-tabs button:has-text("DFT")'); await page.wait_for_timeout(300)
        inp = await page.query_selector('#view-drills input.num')
        await inp.tap(); await page.wait_for_timeout(450)
        check('± key appears when a number box is focused', await ev("!document.querySelector('#sign-key').hidden"))
        check('tab bar hidden while typing', await ev("document.body.classList.contains('typing')"))
        await page.tap('#sign-key'); await page.wait_for_timeout(100)
        await page.keyboard.type('4')
        val = await inp.input_value()
        still = await ev("document.activeElement && document.activeElement.classList.contains('num')")
        check('± key types a minus and keeps focus', val == '-4' and still, f'value={val!r} focused={still}')
        await page.screenshot(path=f'{SHOTS}/07_drill_sign_key.png')
        await page.tap('#sign-key'); await page.wait_for_timeout(80)
        check('± key toggles back', await inp.input_value() == '4')
        await ev('document.activeElement.blur()'); await page.wait_for_timeout(200)
        check('± key hides on blur', await ev("document.querySelector('#sign-key').hidden"))

        # sticky timer on the mock paper (present in every edition)
        await page.tap('.bn-item[data-bn="notes"]'); await page.wait_for_timeout(250)
        await page.tap('#sheet .sheet-item:has-text("2026 模擬卷")'); await page.wait_for_timeout(400)
        await page.tap('#view-mock button:has-text("開始計時")'); await page.wait_for_timeout(300)
        await ev('window.scrollTo(0, 2200)'); await page.wait_for_timeout(300)
        await ev('window.scrollTo(0, 2100)'); await page.wait_for_timeout(300)
        tt = await ev("Math.round(document.querySelector('#view-mock .timer-panel').getBoundingClientRect().top)")
        check('running timer sticks to top while scrolling', 0 <= tt <= 90, tt)
        await page.screenshot(path=f'{SHOTS}/08_sticky_timer.png')
        await page.tap('#view-mock .timer-panel button:has-text("重設")')

        # theme toggle
        await ev('window.scrollTo(0, 0)'); await page.wait_for_timeout(200)
        await page.tap('#theme-btn'); await page.wait_for_timeout(200)
        check('theme toggle -> dark', await ev("document.documentElement.getAttribute('data-theme') === 'dark'"))
        await page.screenshot(path=f'{SHOTS}/09_dark.png')
        await page.tap('#theme-btn'); await page.tap('#theme-btn'); await page.wait_for_timeout(100)
        check('theme toggle cycles back to system', await ev("!document.documentElement.hasAttribute('data-theme')"))

        # reload: resume pill on L3
        await ev("location.hash = 'plan'"); await page.wait_for_timeout(100); await page.reload(); await page.wait_for_timeout(800)
        check('reload starts fresh on plan', await ev("document.body.dataset.view === 'plan'"))
        await page.tap('.bn-item[data-bn="notes"]'); await page.wait_for_timeout(250)
        has_resume = await ev("!!document.querySelector('#sheet .sheet-item.resume')")
        check('hub offers 繼續閱讀 after reload', has_resume)
        await page.screenshot(path=f'{SHOTS}/10_hub_resume.png')
        await page.tap('#sheet .sheet-list .sheet-item:has-text("強度轉換")'); await page.wait_for_timeout(400)
        pill = await ev("!!document.querySelector('#view-L3 .resume-pill')")
        check('resume pill shown at top of L3', pill)
        await page.screenshot(path=f'{SHOTS}/11_resume_pill.png')
        await page.tap('#view-L3 .resume-pill'); await page.wait_for_timeout(300)
        check('resume pill jumps down the page', await ev('window.scrollY') > 1000)

        # same-tab tap scrolls to top
        check('bars hidden after jumping down', await ev("document.body.classList.contains('chrome-hide')"))
        await ev('window.scrollBy(0, -120)'); await page.wait_for_timeout(300)
        check('small scroll up reveals tab bar', not await ev("document.body.classList.contains('chrome-hide')"))
        await page.tap('.bn-item[data-bn="plan"]'); await page.wait_for_timeout(300)
        await ev('window.scrollTo(0, 1500)'); await page.wait_for_timeout(200)
        await ev('window.scrollTo(0, 1400)'); await page.wait_for_timeout(200)
        await page.tap('.bn-item[data-bn="plan"]'); await page.wait_for_timeout(900)
        check('tapping the active tab scrolls to top', await ev('window.scrollY') < 5)

        # sidebar still works (escape closes)
        await page.tap('#menu-btn'); await page.wait_for_timeout(250)
        check('sidebar opens', await ev("document.body.classList.contains('nav-open')"))
        await page.keyboard.press('Escape'); await page.wait_for_timeout(150)
        check('Escape closes sidebar', not await ev("document.body.classList.contains('nav-open')"))
        overflow = await ev('document.documentElement.scrollWidth > document.documentElement.clientWidth + 1')
        check('no horizontal overflow', not overflow)
        check('no JS errors', not errs, errs[:5])
        print('ALL PASS' if ok_all else 'SOME FAILED')
        await b.close()

asyncio.run(main())
