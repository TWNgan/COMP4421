# L3 Image Transformations（強度轉換、直方圖、影像運算、插值與幾何轉換）

> **考試比重：極高（★★★）**｜建議用時：2–2.5 小時｜歷屆：2022 Q1（HE 表 + 揀 transformation，20 分）、2022 Q2（histogram specification 積分，20 分）；Assignment 1 P1（arithmetic）、P4（affine）、P5（HE）、P6（bit-plane）全部來自本章。
> **必計**：Histogram Equalization 表格、Histogram Matching（連續 + 離散）、gamma/log 數值、bit-plane、image averaging 噪聲、bilinear interpolation、affine matrix。

本章四大部分：
1. **Basic intensity transformations**（threshold、negative、log、gamma、piecewise linear）
2. **Histogram processing**（equalization、matching / specification、local HE）
3. **Elementwise arithmetic operations**（+ − × ÷）
4. **Image interpolation & geometric (affine) transformations**

---

## 1. Intensity Transformation 基本概念

::: exam
**Intensity transformation** (also called **grey-level mapping**) changes the intensity level of each pixel based on an intensity transformation (mapping) function $s = T(r)$, where $r$ is the input intensity and $s$ is the output intensity. It can be implemented as a **look-up table (LUT)** for maximal efficiency.
:::

- **只睇 pixel 自己的值**（point processing / 1×1 neighbourhood），同鄰居無關。
- LUT：預先計好 `Round[T(0)], Round[T(1)], …, Round[T(L-1)]`，之後每個 pixel 查表即可。
- 選擇 $c$ 和 $\gamma$ 令 $s$ 仍然在 $[0, L-1]$ 之內。

### 1.1 四個基本函數（★★★ 必背公式 + 用途）

| 名稱 | 公式 | 用途 / 效果 |
|---|---|---|
| **Thresholding** | $s=\begin{cases}0 & r<T\\ L-1 & r>T\end{cases}$ | 輸出 binary，**失去大部分資訊**；用於 computer vision 前處理（pattern recognition、**defect detection**） |
| **Negative** | $s = L-1-r$ | **Enhancing white or grey detail embedded in dark (black) regions**（例：digital mammogram 中的 small lesion） |
| **Log** | $s = c\log(1+r)$ | **Maps a narrow range of low intensity values into a wider range of output levels**；stretch dark、compress bright。典型用途：顯示 **Fourier spectrum**（動態範圍極大） |
| **Power-law (Gamma)** | $s = c\,r^{\gamma}$ | $\gamma<1$：stretch 暗部（變光）；$\gamma>1$：stretch 亮部（變暗、對比↑）；**gamma correction** |

### 1.2 Log transformation 細節

- $\log(1+r)$ 的「+1」係為咗 $r=0$ 時唔會出現 $\log 0$。
- 為了令輸出填滿 $[0, L-1]$：$c = \dfrac{L-1}{\log(1 + r_{\max})}$（例如 8-bit：$c = 255/\log_{10}256 \approx 105.9$）。
- 例：Fourier spectrum 值域 $0 \sim 1.5\times10^6$，直接顯示只見中間一點白；用 log 之後細節（weak components）都見到。

### 1.3 Power-law (Gamma) transformation（★★★）

$$s = c\,r^{\gamma}\qquad(\text{常用 normalized 形式：} s = (L-1)\left(\tfrac{r}{L-1}\right)^{\gamma})$$

| $\gamma$ | 曲線位置 | 效果 | 適用 |
|---|---|---|---|
| $\gamma<1$（如 0.6, 0.4, 0.3） | 在對角線**上方** | **Stretch low intensity levels, compress high intensity levels**；*preserve details in the low intensity levels*；太細會 **washed-out appearance** | **太暗**的圖（例：MRI spine fracture、Fourier spectrum） |
| $\gamma>1$（如 3, 4, 5） | 在對角線**下方** | **Stretch high intensity levels, compress low**；*show more details and higher contrast with a larger γ* | **太光 / washed-out** 的圖（例：aerial image） |
| $\gamma=1$ | 對角線 | identity（$c=1$） | — |

::: example
**計數例（8-bit，normalized gamma）**：$r = 64$
- $\gamma = 0.5$：$s = 255\times(64/255)^{0.5} = 255\times0.501 = 127.7 \approx 128$（變光）
- $\gamma = 2$：$s = 255\times(64/255)^{2} = 255\times0.0630 = 16.1 \approx 16$（變暗）
:::

**Gamma correction（★★ 概念題）**：
- 很多 device（camera capture、printing、**display/monitor**）本身有 power-law 響應：$B = V^{\gamma_0}$（B：intensity，V：voltage），例如 monitor $\gamma_0 = 2.5$ → 顯示出嚟會**偏暗**。
- **Gamma correction / gamma encoding**：預先將圖像做 $s = r^{1/\gamma_0}$（例 $1/2.5 = 0.4$），再經 monitor 的 $\gamma_0$，兩者抵消，顯示正確。
- Slides 例子：一張太暗的相 → *Which γ should we take?* **γ < 1**。

::: exam
**<!-- private -->2022 Midterm Q1(3) 標準答案<!-- /private --><!-- public: 答題範例 -->**：For a **dark** image (e.g., a Fourier spectrum where most values are concentrated in low intensities), apply a **log transformation** or a **power-law transformation with γ < 1** to expand the dark range. For a **washed-out (too bright)** image (e.g., an aerial image), apply a **power-law transformation with γ > 1** to compress the bright range and increase contrast.
:::

<div class="demo" data-demo="transform"></div>

### 1.4 Piecewise Linear Transformation Functions

由 $(r_1,s_1)$、$(r_2,s_2)$ 兩點控制的分段直線：

1. **Contrast stretching**：*expanding the range of intensity levels in an image so that it spans the ideal full intensity range*。
   - 標準設定：$(r_1,s_1)=(r_{\min},0)$、$(r_2,s_2)=(r_{\max},L-1)$，即
   $$s = \frac{r - r_{\min}}{r_{\max}-r_{\min}}\,(L-1)$$
   - 特例：**$r_1=r_2,\ s_1=0,\ s_2=L-1$ → thresholding**（binary image）。
   - 一般要求 $r_1\le r_2$、$s_1\le s_2$ 令函數 single-valued 且 monotonically increasing。
2. **Intensity-level slicing**：*highlight a specific range of intensities* $[A,B]$。兩種做法：
   - (a) $[A,B]$ 變高值（例如白），**其他全部變低值** → binary 輸出；
   - (b) **只改 $[A,B]$**（變光或變暗），**其他 intensity 保持不變**。
   - 例：aortic angiogram 突出血管。
3. **Bit-plane slicing**（見下節）。

::: example
**Contrast stretching 例**：8-bit 圖，$r_{\min}=50$、$r_{\max}=150$。$r=100$ → $s = \frac{100-50}{100}\times255 = 127.5\approx128$；$r=50\to0$；$r=150\to255$。
:::

### 1.5 Bit-plane Slicing（★★）

- *Represent each pixel value in binary, and then create a binary image for each bit. Each such image is called a **bit-plane**.* 8-bit 圖 → **8 個 bit planes**。
- **Plane 8 = MSB（most significant bit）**、**Plane 1 = LSB**。
- 例：$194 = 11000010_2$ → plane 8 = 1、plane 7 = 1、plane 6–3 = 0、plane 2 = 1、plane 1 = 0。$128 = 10000000_2$。
- **High-order bit planes contain a significant amount of the visually-significant data；lower-order bit planes contribute to subtle intensity details**（低位 planes 看似 noise）。
- 快速判斷：plane 8 其實等於 threshold at 128（$r\ge128 \Rightarrow 1$）。
- 重建：$f = \sum_{k=1}^{8} 2^{k-1}\,b_k$。

**應用：**
1. **Image compression**：只保留高位 planes —— planes 8 & 7 → **1/4 storage**；8,7,6 → **3/8**；8,7,6,5 → **1/2**。*Fewer bit planes are sufficient to obtain an acceptable detail, while requiring much less storage.*
2. **Digital watermarking**：將 binary watermark 放入 **bit plane 1（LSB）**（bits 8–2 保留原圖）→ 肉眼睇唔到。<!-- private -->Assignment 1 P6：watermark 就喺 **bit plane 1**。<!-- /private -->

::: example
**計數例**：pixel 值 $= 173 = 10101101_2$。
- Plane 8 = 1，Plane 7 = 0，Plane 6 = 1，Plane 5 = 0，Plane 4 = 1，Plane 3 = 1，Plane 2 = 0，Plane 1 = 1。
- 只保留 planes 8,7,6,5：$1\cdot128+0+1\cdot32+0 = 160$。
:::

<div class="demo" data-demo="bitplane"></div>

---

## 2. Histogram Processing（★★★ 必考）

### 2.1 Histogram 定義

::: exam
A **histogram** describes the intensity distribution (concentration) of an image based on all pixel intensity values.
- **Unnormalized histogram:** $h(r_k) = n_k,\ k = 0,1,\dots,L-1$, where $n_k$ is the number of pixels with intensity $r_k$.
- **Normalized histogram:** $p(r_k) = \dfrac{h(r_k)}{MN} = \dfrac{n_k}{MN}$ ($M$ rows, $N$ columns; $\sum_k p(r_k)=1$).
:::

**由 histogram 判斷圖像特徵（看圖題）：**

| Histogram 形狀 | 圖像外觀 |
|---|---|
| Concentrate on the **low** intensity scale | **Dark image** |
| Concentrate on the **high** intensity scale | **Light (bright) image** |
| **Narrow** histogram（集中中間） | **Low-contrast image**（灰濛濛） |
| **Not too far from uniform, wide range** | **High-contrast image**：*high contrast, high dynamic range, and a large variety of gray tones* |

::: key
Histogram 只記錄「每個灰階有幾多 pixels」，**唔記錄位置**。所以兩張完全唔同的圖可以有相同 histogram<!-- private -->（Assignment 1 P3）<!-- /private -->。
:::

### 2.2 Histogram Equalization（HE，★★★★ 必考）

**目標**：*output image has (roughly) the same number of pixels at each gray level (hence "equalized")*，即 output intensity 近似 **uniform distribution**；是一種 **contrast adjustment** 方法。

**$T(r)$ 必須滿足：**
- (a) $T(r)$ is **monotonically increasing**：$T(r_1)\ge T(r_2)$ if $r_1>r_2$（保持光暗次序，不會出現 intensity reversal）；
- (b) $0 \le T(r) \le L-1$ for $0\le r\le L-1$（輸出範圍同輸入一樣）。

**連續推導（可能要識寫）：**

將 intensity 視為 $[0,L-1]$ 上的 random variable，PDF 的變換公式：
$$p_s(s) = p_r(r)\left|\frac{dr}{ds}\right|$$
設 $s = T(r) = (L-1)\displaystyle\int_0^r p_r(w)\,dw$（即 $(L-1)\times$ **CDF**），則
$$\frac{ds}{dr} = (L-1)\frac{d}{dr}\int_0^r p_r(w)\,dw = (L-1)\,p_r(r)$$
$$\Rightarrow\ p_s(s) = p_r(r)\cdot\frac{1}{(L-1)\,p_r(r)} = \frac{1}{L-1}\quad\text{→ uniform distribution}$$

**離散公式（計數用）：**
$$\boxed{s_k = T(r_k) = (L-1)\sum_{j=0}^{k} p_r(r_j) = \frac{L-1}{MN}\sum_{j=0}^{k} n_j,\qquad k=0,1,\dots,L-1}$$
然後 **round 到最接近的整數**。

::: key
**HE 計數 5 步（考試照抄呢個表頭）：**

| $r_k$ | $n_k$ | $p_r(r_k)=n_k/MN$ | CDF $=\sum p_r$ | CDF×$(L-1)$ | Round → $s_k$ |
|---|---|---|---|---|---|

1. 計 $MN$（= 所有 $n_k$ 之和，或者 $M\times N$；兩者應相等 → 自我檢查）。
2. 每行 $p_r = n_k/MN$。
3. 累加得 CDF（最後一行必須 = 1）。
4. 乘 $(L-1)$（3-bit → 7；8-bit → 255）。
5. Round；再將**相同 $s_k$ 的 $n_k$ 加埋**得 equalized histogram（冇人 map 去的 level = 0）。
:::

<!-- private -->
::: example
**例 1：2022 Midterm Q1（3-bit，$M\times N = 50\times40 = 2000$）**

| $r_k$ | $n_k$ | $p_r$ | CDF | ×7 | $s_k$ |
|---|---|---|---|---|---|
| 0 | 300 | 0.15 | 0.15 | 1.05 | **1** |
| 1 | 240 | 0.12 | 0.27 | 1.89 | **2** |
| 2 | 160 | 0.08 | 0.35 | 2.45 | **2** |
| 3 | 400 | 0.20 | 0.55 | 3.85 | **4** |
| 4 | 100 | 0.05 | 0.60 | 4.20 | **4** |
| 5 | 250 | 0.125 | 0.725 | 5.075 | **5** |
| 6 | 200 | 0.10 | 0.825 | 5.775 | **6** |
| 7 | 350 | 0.175 | 1.000 | 7.00 | **7** |

Equalized histogram：

| $s$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| $n$ | 0 | 300 | 240+160=**400** | 0 | 400+100=**500** | 250 | 200 | 350 |
:::
<!-- /private -->

::: example
**例 <!-- private -->2<!-- /private --><!-- public: 1 -->：Slides 例子（3-bit，64×64，MN = 4096）**

| $r_k$ | $n_k$ | $p_r$ | CDF | ×7 | $s_k$ |
|---|---|---|---|---|---|
| 0 | 790 | 0.19 | 0.19 | 1.33 | 1 |
| 1 | 1023 | 0.25 | 0.44 | 3.08 | 3 |
| 2 | 850 | 0.21 | 0.65 | 4.55 | 5 |
| 3 | 656 | 0.16 | 0.81 | 5.67 | 6 |
| 4 | 329 | 0.08 | 0.89 | 6.23 | 6 |
| 5 | 245 | 0.06 | 0.95 | 6.65 | 7 |
| 6 | 122 | 0.03 | 0.98 | 6.86 | 7 |
| 7 | 81 | 0.02 | 1.00 | 7.00 | 7 |

（Slides 上 $s_3$ 寫 6.23 係 typo，正確係 5.67，round 後一樣係 6。）
Output：$s=1$: 790、$s=3$: 1023、$s=5$: 850、$s=6$: 985、$s=7$: 448（$p_s$ = 0.19, 0.25, 0.21, 0.24, 0.11）。
:::

<!-- private -->
::: example
**例 3：Assignment 1 P5（MN = 600）**：$n = 30, 60, 90, 150, 120, 90, 40, 20$ → CDF×7 = 0.35, 1.05, 2.10, 3.85, 5.25, 6.30, 6.77, 7.00 → $s = 0,1,2,4,5,6,7,7$ → histogram：0:30, 1:60, 2:90, 3:**0**, 4:150, 5:120, 6:90, 7:**60**（$r=6,7$ 合併）。
:::
<!-- /private -->

<div class="demo" data-demo="he"></div>

**HE 的性質（★★★ 概念題）：**

1. **Discrete HE 唔一定得到 perfectly uniform histogram**。原因：
   - *All pixels with the same input value must be mapped to the same output value* —— 唔可以將一個 bin 拆開；
   - **Rounding** 令一些 levels **合併（merged）**、一些 levels **空置（gaps）**。
   - 但佢 *helps span the histogram to a wider range of intensity scales*（拉闊動態範圍）。
2. **HE 是 fully automatic**（唔需要調參數），只靠 image 本身的 CDF。
3. **對已經 equalized 的圖再做一次 HE，結果不變**（second pass gives the same result）。
4. **Is histogram equalization always good? —— No!**

::: exam
**No.** Histogram equalization **may increase the contrast of background noise, while decreasing the useful signal**, or it can **remove small details**. It is also a **global** method, so it cannot enhance local details (small areas have negligible influence on the global transformation).
:::

### 2.3 Histogram Matching / Specification（★★★）

**定義**：*Histogram matching (specification) is the transformation of an image so that its histogram matches a **specified** histogram.* 有時比 HE 更能顯示細節（例如 HE 令 Mars moon 圖變到 washed-out，用 matching 就好好多）。

**原理**：兩個分佈都 equalize 到同一個 uniform 分佈 $s$，再「倒返去」：
$$s = T(r) = (L-1)\int_0^r p_r(w)\,dw,\qquad G(z) = (L-1)\int_0^z p_z(t)\,dt = s$$
$$\boxed{z = G^{-1}(s) = G^{-1}[T(r)]}$$

**Procedure（連續）：**
1. 由 input image 的 $p_r(r)$ 計 $s = T(r)$；
2. 由 specified PDF $p_z(z)$ 計 $G(z)$；
3. 解 $G(z) = s$ 得 $z = G^{-1}(s)$，代入 $s=T(r)$ 得 $z$ 關於 $r$ 的公式。

::: example
**例 1（slides 連續例子）**：$p_r(r) = \dfrac{2r}{(L-1)^2}$，$p_z(z) = \dfrac{3z^2}{(L-1)^3}$，$0\le r,z\le L-1$。
1. $s = T(r) = (L-1)\displaystyle\int_0^r \frac{2w}{(L-1)^2}dw = \frac{r^2}{L-1}$
2. $G(z) = (L-1)\displaystyle\int_0^z \frac{3t^2}{(L-1)^3}dt = \frac{z^3}{(L-1)^2}$
3. $G(z)=s \Rightarrow z = \left[(L-1)^2 s\right]^{1/3} = \left[(L-1)^2\cdot\dfrac{r^2}{L-1}\right]^{1/3} = \boxed{\left[(L-1)r^2\right]^{1/3}}$
:::

<!-- private -->
::: example
**例 2（2022 Midterm Q2，20 分）**：$p_r(r) = a - \dfrac{a r}{L-1}$（直線遞減三角形），$p_z(z) = \dfrac{b}{(L-1)^2}z^2$。
1. $s = T(r) = (L-1)\displaystyle\int_0^r \left(a - \frac{aw}{L-1}\right)dw = (L-1)ar - \frac{a}{2}r^2$
2. $G(z) = (L-1)\displaystyle\int_0^z \frac{b}{(L-1)^2}w^2\,dw = \frac{b}{3(L-1)}z^3$
3. $G(z)=s \Rightarrow z = \sqrt[3]{\dfrac{3(L-1)s}{b}} = \boxed{\sqrt[3]{\dfrac{3(L-1)\left[(L-1)ar - \frac{a}{2}r^2\right]}{b}}}$

（補充：PDF 面積 = 1 ⇒ $a = \frac{2}{L-1}$、$b = \frac{3}{L-1}$，代入可化簡成 $z = \sqrt[3]{(L-1)\,[2(L-1)r - r^2]}$；檢查 $r=L-1 \Rightarrow z=L-1$ ✓。考試寫到含 $a, b$ 的答案已經係官方答案。）
:::
<!-- /private -->

**Procedure（離散，★★★）：**
1. 由 input histogram 計 $s_k = \text{round}\left[(L-1)\sum_{j=0}^{k}p_r(r_j)\right]$；
2. 由 specified histogram 計所有 $G(z_q) = \text{round}\left[(L-1)\sum_{i=0}^{q}p_z(z_i)\right]$；
3. 對每個 $s_k$，搵 $z_q$ 令 **$G(z_q)$ 最接近 $s_k$**（如有多個，揀最細的 $z_q$）→ $z_q = G^{-1}(s_k)$；
4. Mapping：$r_k \to s_k \to z_q$。

::: example
**例 <!-- private -->3<!-- /private --><!-- public: 2 -->（slides 離散例子，3-bit，MN=4096）**：input 同 HE 例 <!-- private -->2<!-- /private --><!-- public: 1 -->（$s = 1,3,5,6,6,7,7,7$）。Specified $p_z$：$z_0..z_7$ = 0, 0, 0, 0.15, 0.20, 0.30, 0.20, 0.15。

| $z_q$ | $p_z$ | 累加 | ×7 | $G(z_q)$ |
|---|---|---|---|---|
| 0 | 0.00 | 0.00 | 0.00 | 0 |
| 1 | 0.00 | 0.00 | 0.00 | 0 |
| 2 | 0.00 | 0.00 | 0.00 | 0 |
| 3 | 0.15 | 0.15 | 1.05 | 1 |
| 4 | 0.20 | 0.35 | 2.45 | 2 |
| 5 | 0.30 | 0.65 | 4.55 | 5 |
| 6 | 0.20 | 0.85 | 5.95 | 6 |
| 7 | 0.15 | 1.00 | 7.00 | 7 |

Mapping $s_k\to z_q$：$1\to3$、$3\to4$（G 值 2 最接近 3）、$5\to5$、$6\to6$、$7\to7$。
所以 $r_0\to3$、$r_1\to4$、$r_2\to5$、$r_3,r_4\to6$、$r_5,r_6,r_7\to7$。
Actual $p_z$：$z_3$=0.19、$z_4$=0.25、$z_5$=0.21、$z_6$=0.24、$z_7$=0.11 —— 同 specified（0.15, 0.20, 0.30, 0.20, 0.15）**相似但唔完全一樣**。
:::

### 2.4 Local Histogram Equalization（★★）

- 前面的方法都係 **global**：*pixels are modified by a transformation function based on the intensity distribution of an entire image* → enhance **global** details。
- 問題：global HE *cannot enhance local details as small areas have negligible influence on global transformations*（slides 例子：黑色方塊內隱藏的細小符號，global HE 只放大了 noise）。
- **Local HE 做法**：*Define a neighbourhood of pixels and move its centre from pixel to pixel. At each location, compute the histogram equalization of the neighbourhood and use it to change (map) the centred pixel value.*
- 結果：隱藏在暗方塊內的細節（符號）都顯示出來；代價：計算量大、可能放大 noise。

---

## 3. Basic Elementwise Arithmetic Operations（★★）

### 3.1 Elementwise vs Matrix operations
- **Elementwise (array) product** $\odot$：對應位置相乘 $\begin{bmatrix}a_{11}b_{11} & a_{12}b_{12}\\ a_{21}b_{21} & a_{22}b_{22}\end{bmatrix}$。
- **Matrix product**：行乘列相加。**Image arithmetic 一律係 elementwise**（除非特別說明）。

### 3.2 Linear vs Nonlinear operations（★★ 證明題）

$$H[a f_1 + b f_2] = aH[f_1] + bH[f_2]\ \ \Rightarrow\ H\text{ is linear（additivity + homogeneity）}$$

- **Sum operator：linear ✓**（$\sum(af_1+bf_2) = a\sum f_1 + b\sum f_2$）
- **Max operator：nonlinear ✗**。反例：$f_1=\begin{bmatrix}0&2\\2&3\end{bmatrix}$、$f_2=\begin{bmatrix}6&5\\4&7\end{bmatrix}$、$a=1, b=-1$：
  左邊 $\max(f_1-f_2) = \max\begin{bmatrix}-6&-3\\-2&-4\end{bmatrix} = -2$；右邊 $\max f_1 - \max f_2 = 3-7=-4$。$-2\ne-4$ → nonlinear。
  （同理 median、log、gamma、thresholding 都係 nonlinear。）

### 3.3 四種運算（$f, g$ 必須同 size）

$$s = f+g,\quad d = f-g,\quad p = f\cdot g,\quad v = f\div g$$

**(1) Addition / Averaging → noise reduction（★★★ 公式）**

Noise model：$g_i(x,y) = f(x,y) + n_i(x,y)$，noise **uncorrelated with zero mean**（$E\{n\}=0$）。取 $K$ 張平均：
$$\bar g(x,y) = \frac1K\sum_{i=1}^{K} g_i(x,y) = f(x,y) + \frac1K\sum_{i=1}^{K} n_i(x,y)$$
$$E\{\bar g(x,y)\} = f(x,y),\qquad \sigma^2_{\bar g(x,y)} = \frac{1}{K}\sigma^2_{n(x,y)},\qquad \sigma_{\bar g(x,y)} = \frac{1}{\sqrt K}\sigma_{n(x,y)}$$
- *The average image approximates the noise-free image as K increases.* 應用：**astronomy**（averaging 5, 10, 20, 50, 100 frames）。
- 例：noise std = 20，平均 K = 100 張 → std = 20/10 = **2**；要 std 減半需要 K = **4**。

**(2) Subtraction → enhance differences（★★）**
- **Mask mode radiography (DSA)**：$g$ = 注射 iodine contrast medium **之前**的 X-ray（mask），$f$ = 注射**之後**；$f-g$ 只剩**血管結構**（背景抵消）。
- 例：infrared 城市圖將 LSB 設為 0，兩張圖**肉眼睇唔出分別**；但相減（scale 到 [0,255]）之後，difference image 清楚顯示邊度唔同（黑 = 冇差異）→ **subtraction 可以突顯肉眼睇唔到的差異**。另一例：930 dpi − 72/150/300 dpi 比較 resolution 損失。
- **Difference 可以係負數** → 要 scaling 或 signed 表示（見下）。

**(3) Multiplication / Division**
- **Shading correction**：$g(x,y) = f(x,y)\,h(x,y)$，$h$ = shading function（sensor 不均勻照明）。估計到 $h$ 之後，$f = g / h$（**division**）。
- **Masking (ROI)**：$g = f \cdot h$，$h$ = **ROI mask**（ROI 內 = 1，外 = 0），只保留感興趣區域（例：dental X-ray）。

::: warn
**實際計算注意<!-- private -->（Assignment 1 P1）<!-- /private -->：**
- 8-bit / k-bit 圖運算後可能超出 $[0, L-1]$：**saturation（clipping）**，例如 $C = \min(A+B, 31)$ → 所有超出的值堆埋喺 31。
- **Difference image** $D = I_{after} - I_{before}$ 可為負<!-- private -->：例 150 pixels 8→13（$D=+5$）、90 pixels 18→14（$D=-4$）、其餘 $D=0$ → histogram：$-4$: 90、$0$: 1760、$+5$: 150；brighter 150、darker 90、unchanged 1760（共 2000）<!-- /private --><!-- public: ：變光的 pixel $D>0$、變暗的 $D<0$、冇變的 $D=0$，數 $D$ 的 histogram 就知幾多 pixel 變光 / 變暗 -->。
- 常用 rescale：$f_m = f - \min f$，$f_s = (L-1)\,\dfrac{f_m}{\max f_m}$。
:::

---

## 4. Image Interpolation & Geometric Transformations

### 4.1 Interpolation 定義（★★）

::: exam
**Image interpolation** is the process of using **known input image pixel values to estimate pixel values at unknown locations**. It is used in zooming, shrinking, rotating, and geometrically correcting digital images. The key technique is to figure out how a pixel in the output image is related to one or a group of pixels in the input image.
:::

（實作通常用 **inverse mapping**：對 output 每個 pixel，計返佢喺 input 的位置 $(v,w) = T^{-1}(x,y)$，再 interpolate；咁樣唔會有「洞」。）

### 4.2 三種 Resampling methods（★★★ 比較 + 計數）

| 方法 | 用幾多個 neighbours | 公式 / 做法 | 效果 |
|---|---|---|---|
| **Nearest neighbor** | 1 | *Assign to each new location the intensity of its nearest neighbor in the original image* | 最快；**blocky / jagged edges（checkerboard）** |
| **Bilinear** | **4（2×2）** | 先在 x 方向做兩次 linear，再在 y 方向做一次 | 較平滑；有少少 **blurring** |
| **Bicubic** | **16（4×4）** | *Considers 16 neighborhoods 4×4 and high-order (cubic) interpolation* | **最好保留細節、最 sharp**；最慢；商業軟件標準 |

**Nearest neighbor 放大 2 倍例（slides）**：
$\begin{bmatrix}10&4&22\\2&18&7\\9&14&25\end{bmatrix}$ → 每個值變成 2×2 block：第一行 `10 10 4 4 22 22`、`10 10 4 4 22 22`、`2 2 18 18 7 7` …

**Bilinear 公式（★★★）**：四個已知點 $Q_{11}=(x_1,y_1)$、$Q_{21}=(x_2,y_1)$、$Q_{12}=(x_1,y_2)$、$Q_{22}=(x_2,y_2)$，求 $P=(x,y)$：
$$f(x,y_1) = \frac{x_2-x}{x_2-x_1}f(Q_{11}) + \frac{x-x_1}{x_2-x_1}f(Q_{21})\quad (R_1)$$
$$f(x,y_2) = \frac{x_2-x}{x_2-x_1}f(Q_{12}) + \frac{x-x_1}{x_2-x_1}f(Q_{22})\quad (R_2)$$
$$f(x,y) = \frac{y_2-y}{y_2-y_1}f(x,y_1) + \frac{y-y_1}{y_2-y_1}f(x,y_2)$$
（等價：$v(x,y) = ax+by+cxy+d$，四個係數由四個 neighbours 決定。）

::: tip
**單位格快速版**：設四角 $f(0,0)=A$、$f(1,0)=B$、$f(0,1)=C$、$f(1,1)=D$，點 $(\alpha,\beta)$：
$$f = (1-\alpha)(1-\beta)A + \alpha(1-\beta)B + (1-\alpha)\beta C + \alpha\beta D$$
權重 = 「對角的面積」。
:::

::: example
**Bilinear 例**：$f(0,0)=10$、$f(1,0)=20$、$f(0,1)=30$、$f(1,1)=40$，求 $f(0.25, 0.75)$。
- $R_1 = f(0.25,0) = 0.75(10)+0.25(20) = 12.5$
- $R_2 = f(0.25,1) = 0.75(30)+0.25(40) = 32.5$
- $P = (1-0.75)(12.5)+0.75(32.5) = 3.125+24.375 = \mathbf{27.5}$
- 用快速版驗算：$0.75\cdot0.25\cdot10 + 0.25\cdot0.25\cdot20 + 0.75\cdot0.75\cdot30 + 0.25\cdot0.75\cdot40 = 1.875+1.25+16.875+7.5 = 27.5$ ✓
- Nearest neighbor 則取最近的角 $(0,1)$ → **30**。
:::

- Bicubic：$v(x,y) = \sum_{i=0}^{3}\sum_{j=0}^{3} a_{ij}x^i y^j$（16 個係數由 16 個 neighbours 決定）。
- Slides 比較：72 dpi 圖 zoom 返去 930 dpi，NN 最 blocky，bilinear 較好，bicubic 最 sharp。旋轉 "T" 字亦一樣。

### 4.3 Affine Transformations（★★★<!-- private --> Assignment 1 P4<!-- /private -->）

用 **homogeneous coordinates** 統一表示：
$$\begin{bmatrix}x'\\y'\\1\end{bmatrix} = \mathbf{A}\begin{bmatrix}x\\y\\1\end{bmatrix} = \begin{bmatrix}a_{11}&a_{12}&a_{13}\\a_{21}&a_{22}&a_{23}\\0&0&1\end{bmatrix}\begin{bmatrix}x\\y\\1\end{bmatrix}$$
包括 **scaling、translation、rotation、shearing**（及 reflection）。**保持直線為直線、平行線仍平行**。

| Transformation | Affine matrix $\mathbf A$ | Coordinate equations |
|---|---|---|
| **Identity** | $\begin{bmatrix}1&0&0\\0&1&0\\0&0&1\end{bmatrix}$ | $x'=x,\ y'=y$ |
| **Scaling / Reflection** | $\begin{bmatrix}c_x&0&0\\0&c_y&0\\0&0&1\end{bmatrix}$ | $x'=c_x x,\ y'=c_y y$（reflection：其中一個 scaling factor 設為 $-1$） |
| **Rotation（about origin）** | $\begin{bmatrix}\cos\theta&-\sin\theta&0\\\sin\theta&\cos\theta&0\\0&0&1\end{bmatrix}$ | $x' = x\cos\theta - y\sin\theta$<br>$y' = x\sin\theta + y\cos\theta$ |
| **Translation** | $\begin{bmatrix}1&0&t_x\\0&1&t_y\\0&0&1\end{bmatrix}$ | $x'=x+t_x,\ y'=y+t_y$ |
| **Shear (vertical)** | $\begin{bmatrix}1&s_v&0\\0&1&0\\0&0&1\end{bmatrix}$ | $x' = x+s_v y,\ y'=y$ |
| **Shear (horizontal)** | $\begin{bmatrix}1&0&0\\s_h&1&0\\0&0&1\end{bmatrix}$ | $x'=x,\ y' = s_h x + y$ |

- **組合多個 transformation = matrix 相乘**，次序由右至左：先做 $A_1$ 再做 $A_2$ → $\mathbf A = A_2A_1$（matrix multiplication 唔可交換）。
- 6 個未知數（$a_{11}..a_{23}$）→ 需要 **3 對 non-collinear 對應點**（每對給 2 條方程）。

::: example
<!-- private -->
**例（Assignment 1 P4）**：$(1,1)\to(4,3)$、$(3,1)\to(6,1)$、$(1,3)\to(6,5)$。
$x' = a_{11}x + a_{12}y + a_{13}$：
- $a_{11}+a_{12}+a_{13}=4$ …(1)；$3a_{11}+a_{12}+a_{13}=6$ …(2)；$a_{11}+3a_{12}+a_{13}=6$ …(3)
- (2)−(1)：$a_{11}=1$；(3)−(1)：$a_{12}=1$；$a_{13}=2$

$y' = a_{21}x + a_{22}y + a_{23}$：
- $a_{21}+a_{22}+a_{23}=3$；$3a_{21}+a_{22}+a_{23}=1$；$a_{21}+3a_{22}+a_{23}=5$ → $a_{21}=-1$、$a_{22}=1$、$a_{23}=3$

$$\mathbf A = \begin{bmatrix}1&1&2\\-1&1&3\\0&0&1\end{bmatrix},\qquad (2,4)\to(2+4+2,\ -2+4+3) = (8,5)$$

<!-- /private -->
**Collinear 點點解唔得？** 兩組方程的係數矩陣都係 $\begin{bmatrix}x_i & y_i & 1\end{bmatrix}$（3×3）。三點共線 ⇒ rows linearly dependent ⇒ **determinant = 0（rank 2）** ⇒ 方程不獨立、**無限多解**；三點只提供沿該直線方向的資訊，**唔知垂直於直線方向點樣變**。
:::

::: example
**Rotation 例**：點 $(2, 0)$ 繞原點轉 $\theta = 90°$：$x' = 2\cos90° - 0 = 0$，$y' = 2\sin90° + 0 = 2$ → $(0,2)$。轉 $30°$：$x' = 2(0.866) = 1.732$，$y' = 2(0.5) = 1$。轉完通常唔係整數座標 → 要 **interpolation**。
:::

---

## ✅ 本章 Checklist

- [ ] 四個基本函數公式 + 用途；揀 log / γ<1（暗圖）vs γ>1（光圖）。
- [ ] Gamma correction 原理（$1/\gamma_0$）。
- [ ] Contrast stretching 公式；intensity slicing 兩種；bit-plane 計數、storage 比例、watermark 在 LSB。
- [ ] Histogram 形狀 ↔ dark / bright / low-contrast / high-contrast。
- [ ] **HE 表格 5 步**（3 分鐘內完成一題）+ 為何唔 uniform + 「HE always good? No…」。
- [ ] HE 連續推導（$p_s = p_r|dr/ds|$ → $1/(L-1)$）。
- [ ] **Histogram specification：連續（積分求 $G^{-1}$）+ 離散（$G(z_q)$ 最接近 $s_k$）**。
- [ ] Local HE 做法及原因。
- [ ] Linear 定義 + max 反例；averaging $\sigma/\sqrt K$；mask mode radiography；shading correction；ROI mask；saturation。
- [ ] NN / bilinear / bicubic 比較 + bilinear 計數。
- [ ] Affine matrices 表 + 由 3 對點解 6 未知數 + collinear 原因。
