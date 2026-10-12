# L5 Filtering in the Frequency Domain（頻域濾波）

> **考試比重：極高（★★★）**｜建議用時：2–2.5 小時｜歷屆：2022 Q4（20 分：phase vs magnitude、配對 ILPF/IHPF/band-pass 圖、**手計 1D DFT**）。
> **必計**：4-point DFT（$F(0)$、$F(1)$…）、2×2 2D DFT、magnitude / phase / power、$D(u,v)$、ILPF/GLPF/BLPF/IHPF/GHPF/BHPF 的 $H$ 值。
> **必答**：convolution theorem、phase 的意義、ringing 成因、Gaussian vs box、各 filter 比較、unsharp/highboost/high-frequency emphasis。

本章三大部分：① Fourier series & transform（basics）② DFT（1D、2D）③ Filtering in frequency domain（lowpass、highpass）

**點解要學 frequency domain？**（slides）
- Different views make problems easier to understand；transform to frequency may **decrease the complexity** of problems；some tasks are **much easier** in frequency domain。
- 兩大用途：**efficient computation for convolution**（大 kernel 用 FFT 快好多）、**frequency domain analysis of filters**（睇清楚個 filter 對每個頻率做咗乜）。

---

## 1. Basics：Complex numbers（★★ 計 DFT 必備）

$$C = R + jI,\quad j=\sqrt{-1}$$
- **Conjugate**：$C^* = R - jI$
- **Magnitude**：$|C| = \sqrt{R^2+I^2}$；**angle**：$\theta = \arctan(I/R)$
- **Polar form**：$C = |C|(\cos\theta + j\sin\theta) = |C|e^{j\theta}$
- **Euler's formula**：$\boxed{e^{j\theta} = \cos\theta + j\sin\theta}$

::: key
**常用值（背熟！）**：
| $\theta$ | $0$ | $\pi/2$ | $\pi$ | $3\pi/2$ | $2\pi$ |
|---|---|---|---|---|---|
| $e^{-j\theta}$ | $1$ | $-j$ | $-1$ | $+j$ | $1$ |

（$e^{-j\theta} = \cos\theta - j\sin\theta$）
:::

::: warn
Phase 要睇象限：$-2+5j$ 的 $\arctan(5/-2) = -68.2°$ 係錯象限，正確係 $180°-68.2° = \mathbf{111.8°}$（第二象限）。用 calculator 時記得檢查 $R$、$I$ 的正負。
:::

---

## 2. Fourier Series vs Fourier Transform

::: exam
- **Fourier series:** any **periodic** function can be represented by a **discrete weighted sum of sines and cosines**.
- **Fourier transform:** an arbitrary function with **finite duration (non-periodic)** can be expressed by a **weighted integral of sines and cosines**. The Fourier transform is **more general**.
:::

- Fourier（1768–1830）1807 年提出「periodic functions = weighted sum of sines and cosines」，當時被質疑；1822 年《The Analytic Theory of Heat》。

### 2.1 Fourier Series

$$f(t) = \sum_{n=-\infty}^{\infty} c_n e^{j\frac{2\pi n}{T}t},\qquad c_n = \frac1T\int_{-T/2}^{T/2} f(t)e^{-j\frac{2\pi n}{T}t}\,dt,\ \ n = 0,\pm1,\pm2,\dots$$
- $c_n$：coefficient；$\frac{2\pi n}{T}$：**discrete frequency**；$e^{j\frac{2\pi n}{T}t} = \cos(\frac{2\pi n}{T}t)+j\sin(\frac{2\pi n}{T}t)$。
- **Basic building block**：$A\sin(\omega x + \phi)$ —— **amplitude** $A$、**angular frequency** $\omega$、**phase** $\phi$。*Fourier's claim: add enough of these to get any periodic signal you want!*
- 例：$f(x) = \sin(2\pi x) + \frac13\sin(2\pi\cdot3x)$；**square wave = infinite sum of sine waves**（slides 寫 $A\sum_{k=1}^{\infty}\frac1k\sin(2\pi kx)$；嚴格嚟講 square wave 只含 **odd** harmonics $k=1,3,5,\dots$）。加越多項越接近方波；frequency domain 入面係一條條 magnitude 隨頻率遞減的線。

### 2.2 1D Continuous Fourier Transform pair（★★）

$$F(\mu) = \mathfrak{F}\{f(t)\} = \int_{-\infty}^{\infty} f(t)\,e^{-j2\pi\mu t}\,dt\qquad\text{(spatial → frequency)}$$
$$f(t) = \mathfrak{F}^{-1}\{F(\mu)\} = \int_{-\infty}^{\infty} F(\mu)\,e^{j2\pi\mu t}\,d\mu\qquad\text{(frequency → spatial)}$$
（$\mu$：continuous frequency）

**Basic properties（for reference）：**

| Property | Pair |
|---|---|
| Linearity | $af(t)+bg(t) \Leftrightarrow aF(\mu)+bG(\mu)$ |
| Time (spatial) shift | $f(t-t_0) \Leftrightarrow e^{-j2\pi t_0\mu}F(\mu)$ |
| Frequency shift | $e^{j2\pi\mu_0 t}f(t) \Leftrightarrow F(\mu-\mu_0)$ |
| Scaling | $f(at) \Leftrightarrow \frac{1}{\lvert a\rvert}F(\mu/a)$ |
| Conjugation | $f^*(t) \Leftrightarrow F^*(-\mu)$ |
| Duality | $f(t)\Leftrightarrow F(\mu) \Rightarrow F(t)\Leftrightarrow f(-\mu)$ |
| **Convolution** | $f(t)⋆h(t) \Leftrightarrow H(\mu)F(\mu)$ |

**Box function 例（★）**：$f(t) = A$ for $|t|\le W/2$，否則 0：
$$F(\mu) = \int_{-W/2}^{W/2} A e^{-j2\pi\mu t}dt = \frac{A}{j2\pi\mu}\left[e^{j\pi\mu W}-e^{-j\pi\mu W}\right] = AW\frac{\sin(\pi\mu W)}{\pi\mu W}\ \ (\textbf{sinc})$$
- 零點喺 $\mu = \pm1/W, \pm2/W,\dots$ → **box 越闊，sinc 越窄**（inverse relationship between width and frequency spread）。
- Sinc 有 **side lobes（ripples）** → 呢個就係之後 **box blur artifacts** 同 **ILPF ringing** 的根源。

### 2.3 Convolution Theorem（★★★★ 必背）

$$\boxed{f(t)⋆h(t) \Leftrightarrow H(\mu)F(\mu)},\qquad f(t)h(t) \Leftrightarrow H(\mu)⋆F(\mu)$$

推導（用 shift property）：
$$\mathfrak{F}\{f⋆h\} = \int\!\!\left[\int f(\tau)h(t-\tau)d\tau\right]e^{-j2\pi\mu t}dt = \int f(\tau)\left[H(\mu)e^{-j2\pi\mu\tau}\right]d\tau = H(\mu)F(\mu)$$

::: exam
**Convolution in the spatial domain is equivalent to (element-wise) multiplication in the frequency domain**, and vice versa. Therefore spatial filtering with a kernel $h$ can be done by multiplying $F(u,v)$ by the filter transfer function $H(u,v)$ and taking the inverse transform.
:::

---

## 3. Discrete Fourier Transform（DFT）

### 3.1 1D DFT pair（★★★★）

$$F(u) = \sum_{x=0}^{M-1} f(x)\,e^{-j2\pi ux/M},\qquad u = 0,1,\dots,M-1$$
$$f(x) = \frac1M\sum_{u=0}^{M-1} F(u)\,e^{j2\pi ux/M},\qquad x = 0,1,\dots,M-1$$
- $u$ 係整數；**input 同 output 都係 finite**；（$1/M$ 對應 sampling interval）。
- **Periodicity**：$F(u) = F(u+nM)$、$f(x) = f(x+nM)$。
- 用 Euler 展開：$f(x) = \frac1M\sum_u F(u)\left\{\cos\frac{2\pi ux}{M} + j\sin\frac{2\pi ux}{M}\right\}$ → **sum over frequencies**；$F(u)$ = scaling parameter，cos/sin = wave components（呼應「sum of sine waves」）。
- $F(0) = \sum_x f(x)$（**DC component** = 總和）。
- 若 $f$ 是 real：**$F(M-u) = F^*(u)$（conjugate symmetry）** → 用嚟檢查答案！

::: key
**M = 4 的超快捷計法（★★★）**：$e^{-j2\pi ux/4} = (-j)^{ux}$，而 $(-j)^0, (-j)^1, (-j)^2, (-j)^3 = 1, -j, -1, j$。
$$F(0) = f_0+f_1+f_2+f_3$$
$$F(1) = (f_0-f_2) - j(f_1-f_3)$$
$$F(2) = f_0-f_1+f_2-f_3$$
$$F(3) = (f_0-f_2) + j(f_1-f_3) = F^*(1)$$
:::

::: example
**例 1（slides）**：$f = [1, 2, 4, 4]$
- $F(0) = 1+2+4+4 = \mathbf{11}$
- $F(1) = 1e^0 + 2e^{-j\pi/2} + 4e^{-j\pi} + 4e^{-j3\pi/2} = 1 - 2j - 4 + 4j = \mathbf{-3+2j}$
- $F(2) = 1-2+4-4 = \mathbf{-1}$；$F(3) = \mathbf{-3-2j}$
- 反變換檢查：$f(0) = \frac14[F(0)+F(1)+F(2)+F(3)] = \frac14[11 + (-3+2j) + (-1) + (-3-2j)] = \frac44 = \mathbf{1}$ ✓（slides 寫 $F(4)$ 係 typo，應為 $F(3)$）
:::

<!-- private -->
::: example
**例 2（2022 Midterm Q4(3)，6 分）**：4 個 samples $f(0)=3, f(1)=2, f(2)=5, f(3)=7$。
- $F(0) = 3+2+5+7 = \mathbf{17}$
- $F(1) = \sum_{x=0}^{3} f(x)e^{-j2\pi x/4} = 3 + 2e^{-j\pi/2} + 5e^{-j\pi} + 7e^{-j3\pi/2}$
  $= 3 + 2(\cos(-\tfrac{\pi}{2}) + j\sin(-\tfrac{\pi}{2})) + 5(\cos(-\pi)+j\sin(-\pi)) + 7(\cos(-\tfrac{3\pi}{2})+j\sin(-\tfrac{3\pi}{2}))$
  $= 3 + 2(0-j) + 5(-1+0) + 7(0+j) = 3 - 2j - 5 + 7j = \mathbf{-2+5j}$
- （延伸：$F(2) = 3-2+5-7 = -1$；$F(3) = -2-5j$；$|F(1)| = \sqrt{29}\approx5.39$，phase $\approx 111.8°$）
:::
<!-- /private -->

<div class="demo" data-demo="dft4"></div>

### 3.2 2D DFT（★★★）

$$F(u,v) = \sum_{x=0}^{M-1}\sum_{y=0}^{N-1} f(x,y)\,e^{-j2\pi\left(\frac{ux}{M}+\frac{vy}{N}\right)},\quad u=0..M-1,\ v=0..N-1$$
$$f(x,y) = \frac{1}{MN}\sum_{u=0}^{M-1}\sum_{v=0}^{N-1} F(u,v)\,e^{j2\pi\left(\frac{ux}{M}+\frac{vy}{N}\right)}$$
- **DC term**：$F(0,0) = \sum_x\sum_y f(x,y) = MN\bar f$（$\bar f$ = average intensity）。
- **Periodicity**：$F(u,v) = F(u+k_1M, v+k_2N)$，$f(x,y) = f(x+k_1M, y+k_2N)$。

::: example
**2×2 例**：$f=\begin{bmatrix}1&2\\3&4\end{bmatrix}$。$M=N=2$ 時 $e^{-j2\pi(ux/2+vy/2)} = (-1)^{ux+vy}$：
- $F(0,0) = 1+2+3+4 = 10$
- $F(0,1) = (1-2)+(3-4) = -2$（沿 $y$ 方向交替）
- $F(1,0) = (1+2)-(3+4) = -4$（沿 $x$ 方向交替）
- $F(1,1) = 1-2-3+4 = 0$
:::

### 3.3 Properties：Translation & Rotation（★★）

- **Translation**：
$$f(x,y)e^{j2\pi\left(\frac{u_0x}{M}+\frac{v_0y}{N}\right)} \Leftrightarrow F(u-u_0, v-v_0)$$
$$f(x-x_0, y-y_0) \Leftrightarrow F(u,v)\,e^{-j2\pi\left(\frac{ux_0}{M}+\frac{vy_0}{N}\right)}$$
  → 圖像平移只會乘上一個 $|e^{\cdot}|=1$ 的因子：**spectrum $|F|$ 不變，只有 phase 改變**。
- **Rotation**（polar：$x=r\cos\theta, y=r\sin\theta, u=\omega\cos\varphi, v=\omega\sin\varphi$）：$f(r,\theta+\theta_0) \Leftrightarrow F(\omega,\varphi+\theta_0)$ → **旋轉圖像，spectrum 都旋轉同一角度**。

### 3.4 Centering the DFT（★★）

- 1D：令 $u_0 = M/2$：$f(x)(-1)^x \Leftrightarrow F(u-M/2)$
- 2D：$\boxed{f(x,y)(-1)^{x+y} \Leftrightarrow F(u-M/2,\ v-N/2)}$
- 原本 DFT 的低頻喺四個角（four quarter periods meet），乘 $(-1)^{x+y}$ 之後 **$F(0,0)$ 移到中心 $(M/2, N/2)$** → 方便顯示同設計 filter（低頻在中間、越出越高頻）。

### 3.5 Fourier Spectrum, Power Spectrum, Phase Angle（★★★★）

$$F(u,v) = R(u,v)+jI(u,v) = |F(u,v)|\,e^{j\phi(u,v)}$$
| 名稱 | 公式 |
|---|---|
| **Fourier spectrum (magnitude)** | $\lvert F(u,v)\rvert = \left[R^2(u,v)+I^2(u,v)\right]^{1/2}$ |
| **Power spectrum** | $P(u,v) = \lvert F(u,v)\rvert^2 = R^2(u,v)+I^2(u,v)$ |
| **Phase angle** | $\phi(u,v) = \arctan\left[\dfrac{I(u,v)}{R(u,v)}\right]$ |

- Spectrum 動態範圍好大 → 顯示時用 **log transformation** $\log(1+|F|)$（連返 L3）。
- 例：白色長方形 → spectrum 係十字形 sinc 紋；長方形喺某方向較長 → 該方向 spectrum zeros 較密（inverse relationship）。

| | **Spectrum $\lvert F\rvert$** | **Phase $\phi$** |
|---|---|---|
| 意義 | Large $\lvert F\rvert$ ⇒ **greater prominence of a sinusoid of that frequency**；決定 **intensities** | **Displacement of the various sinusoids with respect to their origin**；*carries much information about **where discernible objects are located*** |
| Translation | **不變** | **改變** |
| Rotation | 跟住旋轉 | 改變 |

::: key
**Image phase matters!（★★★<!-- private --> 2022 Q4(1)<!-- /private -->）** 用 A 圖的 **phase** + B 圖的 **magnitude** 重建 → 結果**看起來像 A**（形狀、輪廓、位置來自 phase）。例：cheetah phase + zebra amplitude → 看到 cheetah；boy 圖只用 phase 重建，形狀都在但 intensity 錯；只用 spectrum 重建則完全認唔出。
<!-- private -->
→ 2022 Q4(1)：重建圖 (c) 似狐狸 (b)，所以用了 **(b) 的 phase angle**。
<!-- /private -->
:::

<div class="demo" data-demo="phase"></div>

### 3.6 2D Discrete Convolution Theorem

$$(f⋆h)(x,y) \Leftrightarrow (H\cdot F)(u,v),\qquad (f\cdot h)(x,y) \Leftrightarrow \frac{1}{MN}(H⋆F)(u,v)$$

---

## 4. Filtering in the Frequency Domain

### 4.1 基本步驟（★★★ 必背流程）

$$\boxed{g(x,y) = \mathfrak{F}^{-1}\{H(u,v)F(u,v)\}}$$
- $F(u,v)$：input image 的 DFT；$H(u,v)$：**filter (transfer) function**；乘法係 **element-by-element**。

**流程**：Input $f(x,y)$ → **Pre-processing**（例如乘 $(-1)^{x+y}$ 置中、padding）→ **DFT** 得 $F(u,v)$ → **乘 $H(u,v)$** → **Inverse DFT** → **Post-processing**（取 real part、再乘 $(-1)^{x+y}$、crop）→ enhanced image $g(x,y)$。

（Spatial domain：$f⋆h$；frequency domain：$F\cdot H$ —— 兩條路結果一樣。）

**三種典型 $H$（slides p.2 / p.63）**：
- (a) **Lowpass** → 模糊（保留低頻）；
- (b) **Highpass** → 只剩 edges，圖像好暗（因為 $H(0,0)=0$，**DC/平均亮度被去除**）；
- (c) **Offset highpass**（highpass + 常數）→ sharpening 同時**保留平均亮度 / tonality**。

### 4.2 Revisiting blurring：點解 Gaussian 平滑、box 有 artifacts？（★★★）

::: exam
The Fourier transform of a **Gaussian is also a Gaussian** — smooth and without side lobes — so Gaussian blur attenuates high frequencies smoothly and gives a nice smooth image. The Fourier transform of a **box filter is a sinc function** with **side lobes (ripples)**, so some high frequencies leak through (especially along the axes), producing **edgy / ringing artifacts**.
:::

**Filtering examples（認圖題）**：
- **Low-pass**（中間白點）→ 模糊；cutoff 越細越模糊。
- **High-pass**（中間黑點）→ 只剩 edges / 細節（背景變暗或灰）。
- **Band-pass**（環形）→ 只保留某一頻段 → 出現**波紋 / 斑紋狀 texture**（環越細越似低頻 blob；環越大越似細紋）。

### 4.3 Smoothing (Lowpass) Filters（★★★★）

距離函數（$P\times Q$ = padded frequency rectangle 大小；沒有 padding 就用 $M\times N$）：
$$D(u,v) = \left[(u-P/2)^2 + (v-Q/2)^2\right]^{1/2}$$

| | **Ideal (ILPF)** | **Gaussian (GLPF)** | **Butterworth (BLPF)**，order $n$ |
|---|---|---|---|
| $H(u,v)$ | $\begin{cases}1 & D\le D_0\\0 & D>D_0\end{cases}$ | $e^{-D^2(u,v)/2D_0^2}$（$\sigma = D_0$） | $\dfrac{1}{1+[D(u,v)/D_0]^{2n}}$ |
| $H$ at $D=D_0$ | 1（邊界） | $e^{-0.5} = \mathbf{0.607}$ | $\mathbf{0.5}$ |
| Transition | **Sharp cutoff** | Smooth | Smooth；$n$ 越大越接近 ideal |
| **Ringing** | **有，明顯**（sharp cutoff → spatial kernel 似 sinc） | **冇**（Gaussian ↔ Gaussian） | $n=1$ 冇；$n=2$ 幾乎睇唔到（good compromise）；$n$ 大（如 20）就有 |

- $D_0$ = **cutoff frequency**（positive constant）。$D_0$ 越細 → 保留越少頻率 → **越模糊**（ILPF 同時 ringing 越明顯）。
- **ILPF ringing artifact**：*The sharp cutoff in the frequency domain results in ripples appearing in the image, called the **ringing artifact**.* → 所以要設計 smooth cutoff 的 filter（Gaussian / Butterworth）。

**Image power（★★ 可計數）**：
$$P_T = \sum_u\sum_v P(u,v),\quad P(u,v) = R^2(u,v)+I^2(u,v),\qquad \alpha = \sum_u\sum_v \frac{P(u,v)}{P_T}\times100\%$$
（$u,v$ 只加 circle 入面或邊界上的點）。Slides 例：半徑 10, 30, 60, 160, 460 分別包含 **86.9%、92.8%、95.1%、97.6%、99.4%** 的 power → 即使 radius 10 已含 ~87% power，但 ILPF $D_0 = 10$ 仍然極模糊 → **細節主要喺只佔少量 power 的高頻**。

**GLPF applications**：連接 low-resolution 文字的 broken characters（machine perception）、人像 **skin smoothing**（減少皺紋，cosmetic）、去除 satellite image 的 **horizontal scan lines**。

::: example
**計 H 值**：$D_0 = 30$。
- 點 $(u,v)$ 距離中心 $D = 60$：GLPF $H = e^{-60^2/(2\cdot30^2)} = e^{-2} = 0.135$；BLPF ($n=2$) $H = \frac{1}{1+2^4} = \frac{1}{17} = 0.0588$；ILPF $H = 0$。
- 點 $D = 30$：GLPF 0.607；BLPF 0.5；ILPF 1。
- $M=N=256$ 無 padding，點 $(u,v)=(158,168)$：$D = \sqrt{(158-128)^2+(168-128)^2} = \sqrt{900+1600} = 50$。
:::

<div class="demo" data-demo="profiles"></div>

### 4.4 Sharpening (Highpass) Filters（★★★★）

::: exam
Because edges and other abrupt changes in grey levels are associated with **high-frequency components**, image sharpening can be achieved by **highpass filtering**, which **attenuates the low-frequency components without disturbing the high-frequency information**. Relation: $\boxed{H_{HP}(u,v) = 1 - H_{LP}(u,v)}$.
:::

| | **Ideal (IHPF)** | **Gaussian (GHPF)** | **Butterworth (BHPF)** |
|---|---|---|---|
| $H(u,v)$ | $\begin{cases}0 & D\le D_0\\1 & D>D_0\end{cases}$ | $1-e^{-D^2(u,v)/2D_0^2}$ | $\dfrac{1}{1+[D_0/D(u,v)]^{2n}}$ |
| Ringing | 有（edges 旁邊有 ripples / 粗糙） | 冇，最平滑 | 介乎兩者 |

- Highpass 結果 **average = 0 → 圖好暗**（DC 被移除），只剩 edges。$D_0$ 越大 → 去走越多頻率 → 剩低越少（越暗、只剩最細的 edges）。
- 應用：**smudged thumbprint**：BHPF → thresholding → ridges 清晰（fingerprint enhancement）。

::: example
$D_0=30$，$D=60$：GHPF $= 1-0.135 = 0.865$；BHPF($n=2$) $= \frac{1}{1+(30/60)^4} = \frac{16}{17} = 0.941$；IHPF $= 1$。
:::

### 4.5 Unsharp Masking、Highboost、High-Frequency-Emphasis（frequency domain，★★★）

$$g_{mask}(x,y) = f(x,y) - f_{LP}(x,y),\qquad f_{LP}(x,y) = \mathfrak{F}^{-1}[H_{LP}(u,v)F(u,v)]$$
$$g(x,y) = f(x,y) + k\,g_{mask}(x,y)\quad(k=1:\text{ unsharp masking};\ k>1:\text{ highboost})$$
$$g(x,y) = \mathfrak{F}^{-1}\{[1 + k(1-H_{LP}(u,v))]F(u,v)\} = \mathfrak{F}^{-1}\{[1+kH_{HP}(u,v)]F(u,v)\}$$

**High-frequency-emphasis filtering**（更一般）：
$$\boxed{g(x,y) = \mathfrak{F}^{-1}\{[k_1 + k_2H_{HP}(u,v)]F(u,v)\}}$$
- $k_1\ge0$：**offsets the value of the transfer function so as not to zero-out the average intensity**（保留 DC / 平均亮度）；
- $k_2\ge0$：**controls the contribution of high frequencies**。
- 例（chest X-ray）：GHPF $D_0 = 40$（只剩 edges，好暗）→ high-frequency emphasis $k_1=0.5$、$k_2=0.75$（保留 tone + 加強 edges）→ 再做 **histogram equalization** 得最佳結果。

<div class="demo" data-demo="freqlab"></div>

### 4.6 <!-- private -->2022 Midterm Q4(2) 類型：<!-- /private -->配對 filter 與結果圖（★★★ 技巧）

<!-- private -->
選項：ILPF $D_0=20$、ILPF $D_0=40$、IHPF $D_0=10$、IHPF $D_0=40$、band-pass。
<!-- /private -->
<!-- public: 典型選項：唔同 $D_0$ 的 ILPF / IHPF，加一個 band-pass。 -->
1. **模糊圖 = lowpass**：較清楚 → $D_0$ 大（**40**）；更模糊 + ringing → $D_0$ 細（**20**）。
2. **黑底只剩 edges = highpass**：edges 較多、較亮、仲見到少少結構 → $D_0$ 細（**10**，去走的頻率少）；只剩極細、稀疏的 edges → $D_0$ 大（**40**）。
3. **灰色背景 + 波紋 / blob texture** → **band-pass**。
<!-- private -->
官方答案：(b) ILPF 40、(c) ILPF 20、(d) IHPF 40、(e) band-pass、(f) IHPF 10。
<!-- /private -->

---

## 5. Spatial ↔ Frequency 對照總表（★★★ 溫習用）

| Spatial domain | Frequency domain |
|---|---|
| Convolution $f⋆h$ | Multiplication $F\cdot H$ |
| Smoothing kernel（box / Gaussian） | Lowpass $H$（sinc / Gaussian） |
| Sharpening（Laplacian、unsharp） | Highpass / high-frequency emphasis |
| Gaussian kernel（窄） | Gaussian（闊）—— widths inversely related |
| Box kernel | Sinc（side lobes → artifacts） |
| ILPF 的 spatial kernel = sinc-like | → **ringing** |
| Translation | Phase change only（$|F|$ 不變） |
| Rotation | Spectrum 一齊旋轉 |
| Average intensity $\bar f$ | $F(0,0) = MN\bar f$ |

---

## ✅ 本章 Checklist

- [ ] Euler formula、$e^{-j\pi/2}$ 等常用值、magnitude / phase（注意象限）。
- [ ] Fourier series vs transform 定義；1D FT pair；box → sinc。
- [ ] **Convolution theorem**（兩條）+ 一句英文解釋。
- [ ] **1D DFT 公式 + 4-point 快捷計法**（$F(1) = (f_0-f_2) - j(f_1-f_3)$）；IDFT 檢查；conjugate symmetry。
- [ ] 2D DFT 公式、$F(0,0) = MN\bar f$、2×2 例。
- [ ] Translation（只改 phase）、rotation（spectrum 跟住轉）、centering $(-1)^{x+y}$。
- [ ] Spectrum / power / phase 公式；phase 決定位置 & 形狀（phase swap 題）。
- [ ] Filtering 流程 $g = \mathfrak{F}^{-1}\{HF\}$。
- [ ] Gaussian vs box blur 的 frequency 解釋。
- [ ] ILPF / GLPF / BLPF 公式、$D(u,v)$、$D_0$ 處的 $H$ 值、ringing 比較；power enclosed $\alpha$。
- [ ] $H_{HP}=1-H_{LP}$；IHPF / GHPF / BHPF 公式。
- [ ] Unsharp / highboost / high-frequency emphasis（$k_1, k_2$ 的意義）。
- [ ] 認圖：lowpass / highpass / band-pass 結果、$D_0$ 大細的效果。
