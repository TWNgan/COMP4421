# COMP4421 Midterm Sprint

A one-page study site for the HKUST **COMP4421 Image Processing** midterm (Lectures 1–5: Introduction → Frequency Filtering).
The notes are in Traditional Chinese (Hong Kong), with the terms and sentences you write in the exam kept in English.

**Open it:** `index.html` (one self-contained file, about 3.5 MB). It works offline once loaded.
To read it on your phone, turn on GitHub Pages: *Settings → Pages → Deploy from a branch → `main` / root*.

## What's inside

| Part | What it does |
|---|---|
| 今日計劃 | 1-, 2- or 3-day plan that adapts to your exam date and counts down |
| 筆記 L1–L5 | Full notes with worked examples, a pretest at the top of each chapter, and a checklist |
| 計數操練 | 14 random problem generators (HE, matching, γ/log, bit-plane, bilinear, affine, convolution, median, Laplacian/Sobel, DFT, H values, paths, distances, storage) with step-by-step hints |
| 測驗 | 118 questions, confidence ratings, wrong answers come back at the end of the round |
| 閃卡 | 117 Leitner flashcards with short intervals for exam week |
| 互動實驗 | Canvas labs: path explorer, intensity transforms, HE, bit planes, convolution, 4-point DFT, phase swap, frequency filters |
| 公式總表 / 答題金句 | Formula sheet with a cover-and-recall mode; English model sentences for explanation questions |
| 2026 模擬卷 | An original 60-minute mock paper in the midterm format |

Progress is saved in your browser (localStorage).

## On a phone

- Bottom tab bar: 今日 · 筆記 · 計數 · 測驗 · 閃卡 (tap the active tab to jump back to the top)
- **§ 目錄** button lists every section of the page you are reading
- Remembers where you stopped in each chapter (繼續閱讀)
- A **±** key appears above the keyboard, since the iPhone number pad has no minus sign
- Bars hide while you scroll down; light / dark toggle in the top bar

## Public edition

This copy leaves out course material that is not meant to be public: the 2022 midterm paper (marked *Academic use within HKUST only*), its figures and solutions, and the solutions to this semester's Assignment 1. Those pages say so and point to the mock paper instead.

## Build

```bash
cd build
npm ci
node build.js --index        # writes ../index.html and ../site/*.html
```

Sources: `notes/*.md` (Markdown + KaTeX), `data/cards.txt`, `data/quiz.txt`, app code in `build/src/`.
Phone checks (Playwright): `python verify/test_mobile_flow.py` and `python verify/audit_mobile.py 360x740 390x844`.

Unofficial study notes; not affiliated with HKUST.
