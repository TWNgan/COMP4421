# COMP4421 Midterm Sprint

> **Keep this repository private.** It contains HKUST course material: the 2022 midterm paper (marked *Academic use within HKUST only*) with its figures and official solutions, and full solutions to this semester's Assignment 1.
> GitHub Pages sites are public even when the repo is private, so don't turn Pages on for this repo.

A one-page study site for the HKUST **COMP4421 Image Processing** midterm (Lectures 1–5: Introduction → Frequency Filtering).
The notes are in Traditional Chinese (Hong Kong), with the terms and sentences you write in the exam kept in English.

**Open it:** download `index.html` and open it in any browser (one self-contained file, about 4.4 MB). It works offline once loaded, and progress is saved in that browser.

## What's inside

| Part | What it does |
|---|---|
| 今日計劃 | 1-, 2- or 3-day plan that adapts to your exam date and counts down |
| 筆記 L1–L5 | Full notes with worked examples (including the 2022 paper and Assignment 1), a pretest per chapter, and a checklist |
| 計數操練 | 14 random problem generators (HE, matching, γ/log, bit-plane, bilinear, affine, convolution, median, Laplacian/Sobel, DFT, H values, paths, distances, storage) with step-by-step hints |
| 測驗 | 129 questions, confidence ratings, wrong answers come back at the end of the round |
| 閃卡 | 118 Leitner flashcards with short intervals for exam week |
| 互動實驗 | Canvas labs: path explorer, intensity transforms, HE, bit planes, convolution, 4-point DFT, phase swap, frequency filters |
| 2022 真題 | The 2022 Fall midterm with a 60-minute timer, figures, official answers and worked solutions |
| Assignment 1 | Worked solutions for every problem |
| 2026 模擬卷 | An original 60-minute mock paper in the midterm format |
| 公式總表 / 答題金句 | Formula sheet with a cover-and-recall mode; English model sentences for explanation questions |

## On a phone

- Bottom tab bar: 今日 · 筆記 · 計數 · 測驗 · 閃卡 (tap the active tab to jump back to the top)
- **§ 目錄** button lists every section of the page you are reading
- Remembers where you stopped in each chapter (繼續閱讀)
- A **±** key appears above the keyboard, since the iPhone number pad has no minus sign
- Bars hide while you scroll down; light / dark toggle in the top bar

## Build

```bash
cd build
npm ci
node build.js --index        # writes ../index.html and ../site/*.html
```

- Sources: `notes/*.md` (Markdown + KaTeX), `data/cards.txt`, `data/quiz.txt`, figure crops in `assets/`, app code in `build/src/`.
- Passages taken from the 2022 paper or Assignment 1 are wrapped in `<!-- private -->…<!-- /private -->`; quiz and flashcard items from them are tagged `private`.
- `node build/export_public.js ../COMP4421-public` writes a copy without that material (its README is `build/README.public.md`), if you ever want something you can share.
- Phone checks (Playwright): `python verify/test_mobile_flow.py` and `python verify/audit_mobile.py 360x740 390x844`.

Unofficial study notes; not affiliated with HKUST.
