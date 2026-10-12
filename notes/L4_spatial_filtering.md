# L4 Spatial Filtering（空間濾波）

> **考試比重：極高（★★★）**｜建議用時：2 小時｜歷屆：2022 Q3（20 分：correlation vs convolution、filter 效果、median、separable、iterative filtering）；Assignment 1 P3（output size、padding、filter 後 histogram）、P6（Laplacian sharpening）。
> **必計**：某位置的 correlation / convolution 值、box / Gaussian / median 輸出、output size、separable 計算量、gradient（Sobel/Roberts）、Laplacian、unsharp masking。

本章結構：
1. Linear spatial filters：**correlation 與 convolution**、separable kernels
2. Smoothing (lowpass)：**box**、**Gaussian**、**nonlinear (median / order-statistic)**
3. Sharpening (highpass)：**image gradients**、**Laplacian**、**unsharp masking / highboost**

---

## 1. Spatial Filtering 基本概念

::: exam
**Spatial filtering** modifies an image by replacing the value of each pixel by a function of the values of the pixel and its neighbours. A spatial filter consists of (a) a **neighbourhood** (e.g., 3×3) and (b) a **predefined operation $T$** performed on the pixels in that neighbourhood: $g(x,y) = T[f(x,y)]$.
If $T$ is a **linear** function, the filter is a **linear spatial filter**; otherwise it is a **nonlinear spatial filter**.
:::

- 同 L3 的 intensity transformation 比較：intensity transformation 只用 **1×1** neighbourhood（pixel 自己），spatial filtering 用 **m×n** neighbourhood。
- Filter 又叫 **kernel / mask / template / window**；kernel 內的數字叫 **kernel coefficients**。

### 1.1 Linear spatial filtering = sum-of-products（★★★）

3×3 kernel 例：
$$R = w_1z_1 + w_2z_2 + \dots + w_9z_9 = \sum_{i=1}^{9} w_i z_i$$

一般式（kernel 大小 $m\times n$，$m=2a+1$、$n=2b+1$，image $M\times N$）：
$$g(x,y) = \sum_{s=-a}^{a}\sum_{t=-b}^{b} w(s,t)\,f(x+s,\,y+t)$$
即 $g(x,y) = w(-1,-1)f(x-1,y-1) + w(-1,0)f(x-1,y) + \dots + w(0,0)f(x,y) + \dots + w(1,1)f(x+1,y+1)$。Kernel 中心 $w(0,0)$ 對準 $f(x,y)$。

---

## 2. Correlation vs Convolution（★★★★ 必考）

| | **Correlation** $w ☆ f$ | **Convolution** $w ⋆ f$ |
|---|---|---|
| 公式 | $\displaystyle\sum_{s=-a}^{a}\sum_{t=-b}^{b} w(s,t)\,f(x+s,y+t)$ | $\displaystyle\sum_{s=-a}^{a}\sum_{t=-b}^{b} w(s,t)\,f(x-s,y-t)$ |
| 做法 | kernel **直接**放上去，對應位置相乘再加 | 先將 kernel **rotate 180°**（上下 + 左右翻轉），再做 correlation |
| 對 **discrete impulse** 的 response | 得到 **rotated (180°) kernel** | 得到 **kernel 本身**（所以叫 convolution kernel） |
| 性質 | 只有 **distributive** | **commutative、associative、distributive** |

::: key
- **Symmetric kernel（180° 對稱，例如 box、Gaussian、Laplacian）→ correlation = convolution**。
- 不對稱 kernel（例如 Sobel<!-- private -->、2022 Q3 的 $h$<!-- /private -->）→ 兩者結果唔同（通常差一個負號或位置翻轉）。
- 性質表：Commutative $f⋆g = g⋆f$；Associative $f⋆(g⋆h) = (f⋆g)⋆h$；Distributive $f⋆(g+h) = f⋆g + f⋆h$（correlation 只有 distributive：$f☆(g+h)=f☆g+f☆h$）。
:::

### 2.1 1D 例子（slides）

$f = [0\ 0\ 0\ 1\ 0\ 0\ 0\ 0]$（discrete impulse），$w = [1\ 2\ 4\ 2\ 8]$（$a=2$）。
- **Zero-padding**：左右各加 $a$ 個 0。
- Correlation result（same size $M$）：$[0\ 8\ 2\ 4\ 2\ 1\ 0\ 0]$ ← **kernel 倒轉咗**
- Full correlation result（size $M+2a$）：$[0\ 0\ 0\ 8\ 2\ 4\ 2\ 1\ 0\ 0\ 0\ 0]$
- Convolution result：$[0\ 1\ 2\ 4\ 2\ 8\ 0\ 0]$ ← **同 kernel 一樣**

### 2.2 Output size（★★★<!-- private --> Assignment 1 P3<!-- /private -->）

| 模式 | 2D output size | 說明 |
|---|---|---|
| **No padding (valid)** | $(M-2a)\times(N-2b) = (M-m+1)\times(N-n+1)$ | 只計 kernel 完全在圖內的位置 |
| **Same（zero padding）** | $M\times N$ | 上下各 pad $a$ 行、左右各 pad $b$ 列（3×3 → 每邊 pad **1**） |
| **Full** | $(M+2a)\times(N+2b)$ | 只要有重疊就計 |

例：10×10 圖 + 3×3 filter → valid = **8×8**；要保持 10×10 → top/bottom/left/right 各 pad **1**。

### 2.3 2D 計數例（★★★<!-- private --> 2022 Midterm Q3<!-- /private -->）

<!-- private -->
$$f = \begin{bmatrix}1&2&3&4\\2&4&6&8\\3&6&9&12\\4&8&12&16\end{bmatrix},\qquad h = \begin{bmatrix}1&2&1\\0&0&0\\-1&-2&-1\end{bmatrix}$$

**(1) Filter centred at $(x=2,y=2)$**（1-based；覆蓋 $f$ 的 rows 1–3、cols 1–3）：
- **Correlation**：$1(1)+2(2)+1(3) + 0 + (-1)(3)+(-2)(6)+(-1)(9) = 8 - 24 = \mathbf{-16}$
- **Convolution**：先 rotate 180°：$h_r = \begin{bmatrix}-1&-2&-1\\0&0&0\\1&2&1\end{bmatrix}$ → $-1-4-3+0+3+12+9 = \mathbf{+16}$

**(2) 效果（官方答案要點）**：**Image sharpening / edge detection**。第三行減第一行 ≈ **partial derivative in the x-direction（垂直方向）** → 突出 **horizontal edges**；中間權重 2 = 對中心行**加權，帶少少 smoothing**；**coefficients sum to zero → constant 區域 response = 0**（derivative operator 的特徵）。（呢個其實就係 **Sobel** kernel。）

**(3) 3×3 median，valid（2×2 output）**：
- 左上 window $\{1,2,3,2,4,6,3,6,9\}$ → sorted $1,2,2,3,\mathbf{3},4,6,6,9$ → **3**
- 右上 $\{2,3,4,4,6,8,6,9,12\}$ → **6**；左下 $\{2,4,6,3,6,9,4,8,12\}$ → **6**；右下 $\{4,6,8,6,9,12,8,12,16\}$ → **8**
- 結果 $\begin{bmatrix}3&6\\6&8\end{bmatrix}$

**(4) Separable → 見 2.4。**

**(5) Iterative filtering → 見 4.4。**
<!-- /private -->

::: example
**<!-- private -->另一個 <!-- /private -->2D correlation 例（slides p.13，valid）**：
$f=\begin{bmatrix}1&1&1&0&0\\0&1&1&1&0\\0&0&1&1&1\\0&0&1&1&0\\0&1&1&0&0\end{bmatrix}$，$w=\begin{bmatrix}1&0&1\\0&1&0\\1&0&1\end{bmatrix}$ → 輸出 $3\times3$：$\begin{bmatrix}4&3&4\\2&4&3\\2&3&4\end{bmatrix}$（左上：$1+1+1+1 = 4$）。
:::

<div class="demo" data-demo="conv"></div>

### 2.4 Separable Filter Kernels（★★★）

::: exam
A 2-D kernel $w(x,y)$ is **separable** if it can be written as the product of two 1-D kernels: $w = w_1 w_2^T = w_1 ⋆ w_2$. Then, by **associativity**, $w ⋆ f = (w_1 ⋆ w_2) ⋆ f = w_1 ⋆ (w_2 ⋆ f)$.
:::

- 直接做：每個 pixel $mn$ 次乘法 → 總計 **$O(MNmn)$**。
- Separable：先做 $g = w_2⋆f$（$MNn$），再做 $w_1⋆g$（$MNm$）→ 總計 **$O(MN(m+n))$**。
- **Computational advantage**：$\boxed{C = \dfrac{mn}{m+n}}$。3×3 → $9/6 = \mathbf{1.5}$；5×5 → 2.5；11×11 → $121/22 = 5.5$。
- 例：box $\begin{bmatrix}1&1&1\\1&1&1\end{bmatrix} = \begin{bmatrix}1\\1\end{bmatrix}[1\ 1\ 1]$；<!-- private -->2022 Q3 的 $h = \begin{bmatrix}1\\0\\-1\end{bmatrix}[1\ 2\ 1]$；<!-- /private -->**Gaussian kernel 都係 separable**。
- 判斷技巧：kernel 矩陣 **rank = 1**（每一行都係某一行的倍數）就 separable。

### 2.5 Lowpass vs Highpass（frequency 角度）

- **Lowpass spatial filtering → smoothing**：*reduce irrelevant high-frequency details, remove noise, blur images*。
- **Highpass spatial filtering → sharpening**：*highlight transitions in intensity, e.g., edge detection, image enhancement*。

---

## 3. Smoothing (Lowpass) Spatial Filters

**Normalized weighted average**：
$$g(x,y) = \frac{\sum_{s=-a}^{a}\sum_{t=-b}^{b} w(s,t)\,f(x+s,y+t)}{\sum_{s=-a}^{a}\sum_{t=-b}^{b} w(s,t)}$$
（除以係數總和 = **normalization**，令 constant 區域輸出不變；smoothing kernel 係數總和 = 1。）
效果：**noise reduction**、**reduction of "irrelevant" details**、但 **edges blurred**。

### 3.1 Box filter（★★★）

$$w = \frac19\begin{bmatrix}1&1&1\\1&1&1\\1&1&1\end{bmatrix},\qquad R = \frac19\sum_{i=1}^{9} z_i$$
- *Smoothing by averaging*；$m\times n$ box 的係數 = $1/(mn)$。
- Kernel 越大 → 越模糊（slides：3×3、11×11、21×21）。
- Slides "Let's run box filter"：90 值的方塊經 3×3 box 後，邊界變成 10, 20, 30, …, 60 的漸變（blurred edge）；方塊中間單一個 0（hole）被填成 80–90（noise 被平滑）；孤立的 90 點變成 10 的小方塊。

### 3.2 Gaussian filter（★★★）

$$w(s,t) = G(s,t) = \frac{1}{2\pi\sigma^2}e^{-\frac{s^2+t^2}{2\sigma^2}}\ \ (\text{或 } K e^{-\frac{s^2+t^2}{2\sigma^2}})$$
- *Weight falls off with distance from the centre pixel*；**isotropic**（circularly symmetric，*response independent of orientation*）。
- 理論上無限大，實際 **truncate 喺 2–3σ**（G&W：kernel size 取 **≥ 6σ 的最細奇數**，例如 σ = 1 → 7×7）。
- **Separable：Yes!**（$e^{-(s^2+t^2)/2\sigma^2} = e^{-s^2/2\sigma^2}\cdot e^{-t^2/2\sigma^2}$）
- 3×3、$\sigma=1$ 例：角 $e^{-1}=0.3679$、邊 $e^{-0.5}=0.6065$、中心 $1$；總和 $4.8976$ → kernel $=\frac{1}{4.8976}\begin{bmatrix}0.3679&0.6065&0.3679\\0.6065&1&0.6065\\0.3679&0.6065&0.3679\end{bmatrix}$。

**Box vs Gaussian（★★ 比較題）**：Box filter 會產生 **blocky / directional artifacts**（例如白色長方形的 intensity profile 被模糊成梯形，有尖角）；Gaussian 的模糊**更自然、更平滑**（profile 圓滑）、沒有明顯方向性。*Which blur do you like?* → 一般 Gaussian。

**Applications of lowpass filtering：**
1. **Region extraction**：lowpass（Gaussian）+ **thresholding** → 去掉細小物件，只抽出大區域（Hubble 圖 Hickson Compact Group）。
2. **Shading correction**：用很大的 lowpass filter 估計 shading pattern，再將原圖 **除以** 估計的 shading（連返 L3 的 division）。

### 3.3 Nonlinear: Order-Statistic Filters（★★★）

- **Linear filters**：output 可以寫成 input 與 filter 的 convolution；**有對應的 frequency domain filters**。
- **Nonlinear filters**：examine neighbours using various orderings；常用 **rank / order statistics**。

::: exam
**Order-statistic filters** are nonlinear spatial filters whose response is based on **ordering (ranking) the pixels contained in the filter mask**, and then **replacing the value of the centre pixel with the value determined by the ranking result** (e.g., median, max, min filters).
:::

| Filter | 取值 | 用途 |
|---|---|---|
| **Median** | 排序後中間值（3×3 → 第 5 個） | **Remove impulse (salt-and-pepper) noise**，**preserve edges**，avoids excessive smoothing |
| **Max** (100th percentile) | 最大值 | 找最亮點；去 **pepper**（黑點）noise |
| **Min** (0th percentile) | 最小值 | 找最暗點；去 **salt**（白點）noise |

Median 例（slides）：window $\begin{bmatrix}2&3&8\\3&4&10\\4&2&9\end{bmatrix}$ → sort $\{2,2,3,3,\mathbf{4},4,8,9,10\}$ → $f(x,y)=4$。

**Gaussian vs Median（salt-and-pepper noise 的 X-ray circuit board）**：19×19 Gaussian 只能把 noise 模糊但同時模糊了圖像；**7×7 median 幾乎完全去除 noise 而 edges 保持清晰**。

::: why
**點解 median 啱 salt-and-pepper？** Impulse noise 係極端值（0 或 255），排序後喺兩端，median 唔會揀中佢哋（前提：window 內同一極端值的 noise 少過一半，例如 3×3 最多 4 個）；而 averaging 會把極端值「攤分」到鄰近 pixels，變成一團灰點。
:::

### 3.4 Iterative Smoothing（★★<!-- private --> 2022 Q3(5)<!-- /private -->）

- **Median filter（重複做）** → *converges to an image **invariant to the filter***（root image：再做都唔會變）。圖案的大結構 / edges 保留。
- **Local averaging (box)（重複做）** → *converges to an image with **constant intensity***（越嚟越模糊，最後全圖 = 平均值）。

<div class="demo" data-demo="spatial"></div>

---

## 4. Sharpening (Highpass) Spatial Filters

- 目的：*highlight fine details / intensity transitions*；let high frequencies pass, remove low frequencies。
- **Image edges** = *very sharp discontinuities in intensity*。
- **Sharpening can be achieved by differentiation**（smoothing ≈ averaging ≈ integration；sharpening ≈ differentiation）。

### 4.1 First & second derivatives（★★★ 性質比較）

$$\frac{\partial f}{\partial x} = f(x+1)-f(x)\quad\left(\text{或 central: } \frac{f(x+1)-f(x-1)}{2}\right)$$
$$\frac{\partial^2 f}{\partial x^2} = f(x+1)+f(x-1)-2f(x)$$

| | **First derivative (gradient)** | **Second derivative** |
|---|---|---|
| Constant 區域 | **Zero** | **Zero** |
| Onset of a step / ramp | **Nonzero** | **Nonzero** |
| Along a ramp | **Nonzero** → **thick edges** | **Zero** → thin double edge, **zero crossing** 定位 edge |
| 結論 | 用於 edge **detection**（gradient magnitude） | **Enhances fine detail much better → better for sharpening** |

**Scan line 例（slides，1st = $f(x+1)-f(x)$，2nd = $f(x+1)+f(x-1)-2f(x)$）**：

| $x$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| $f$ | 6 | 6 | 6 | 6 | 5 | 4 | 3 | 2 | 1 | 1 | 1 | 1 | 1 | 1 | 6 | 6 | 6 | 6 | 6 |
| 1st |  | 0 | 0 | −1 | −1 | −1 | −1 | −1 | 0 | 0 | 0 | 0 | 0 | 5 | 0 | 0 | 0 | 0 |  |
| 2nd |  | 0 | 0 | −1 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 5 | −5 | 0 | 0 | 0 |  |
- Ramp 上 1st derivative 一路 −1（thick edge），2nd derivative 只喺 ramp 兩端有 −1、+1。
- Step（1→6）：2nd derivative 出現 **+5, −5**，中間係 **zero crossing**（edge 位置）。

### 4.2 Gradient（First-order）

$$\nabla f = \begin{bmatrix}g_x\\g_y\end{bmatrix} = \begin{bmatrix}\partial f/\partial x\\ \partial f/\partial y\end{bmatrix},\qquad M(x,y) = \text{mag}(\nabla f) = \sqrt{g_x^2+g_y^2} \approx |g_x|+|g_y|$$

用 3×3 neighbourhood 記號：
```
z1 z2 z3
z4 z5 z6
z7 z8 z9
```
| Operator | $M(x,y)$ 近似 | Kernels |
|---|---|---|
| 最簡單 | $\lvert z_8-z_5\rvert + \lvert z_6-z_5\rvert$ | — |
| **Roberts cross-gradient**（2×2，對角） | $\lvert z_9-z_5\rvert + \lvert z_8-z_6\rvert$ | $\begin{bmatrix}-1&0\\0&1\end{bmatrix}$、$\begin{bmatrix}0&-1\\1&0\end{bmatrix}$ |
| **Sobel**（3×3，中心加權 2） | $\lvert(z_7+2z_8+z_9)-(z_1+2z_2+z_3)\rvert + \lvert(z_3+2z_6+z_9)-(z_1+2z_4+z_7)\rvert$ | $g_x$: $\begin{bmatrix}-1&-2&-1\\0&0&0\\1&2&1\end{bmatrix}$、$g_y$: $\begin{bmatrix}-1&0&1\\-2&0&2\\-1&0&1\end{bmatrix}$ |

- Sobel 中心係數 2：*achieve some smoothing by giving more importance to the centre point*。
- 所有 derivative kernels **係數總和 = 0** → constant 區域 response = 0。
- 應用：**contact lens defect inspection**（Sobel gradient 令邊緣缺陷更明顯）。

::: warn
**Differentiation is very sensitive to noise!** 有 noise 的 step signal 直接微分 → 一片雜訊，搵唔到 edge。*When using derivative filters, it is critical to **blur first** (e.g., Gaussian), then differentiate*（derivative of the blurred signal 會喺 edge 位置出現清晰的峰）。
:::

::: example
**Sobel 計數**：$z = \begin{bmatrix}10&10&10\\10&10&10\\50&50&50\end{bmatrix}$
$g_x = (50+100+50)-(10+20+10) = 160$；$g_y = (10+20+50)-(10+20+50) = 0$ → $M \approx 160$（horizontal edge，強 response）。
:::

### 4.3 Laplacian（Second-order，★★★）

*The simplest **isotropic** second-order derivative operator*：
$$\nabla^2 f = \frac{\partial^2 f}{\partial x^2}+\frac{\partial^2 f}{\partial y^2} = f(x+1,y)+f(x-1,y)+f(x,y+1)+f(x,y-1)-4f(x,y)$$

四個 Laplacian kernels：
| (a) | (b) 包括 diagonal | (c) | (d) |
|---|---|---|---|
| $\begin{bmatrix}0&1&0\\1&-4&1\\0&1&0\end{bmatrix}$ | $\begin{bmatrix}1&1&1\\1&-8&1\\1&1&1\end{bmatrix}$ | $\begin{bmatrix}0&-1&0\\-1&4&-1\\0&-1&0\end{bmatrix}$ | $\begin{bmatrix}-1&-1&-1\\-1&8&-1\\-1&-1&-1\end{bmatrix}$ |

- (a) isotropic for rotations in **90°** increments；(b) 加入 diagonal → isotropic in **45°** increments，**sharpening 效果更強**。
- 係數總和 = 0。

**Sharpening with Laplacian（★★★<!-- private --> Assignment 1 P6<!-- /private -->）：**
$$g(x,y) = f(x,y) + c\,\nabla^2 f(x,y),\qquad c=\begin{cases}-1 & \text{kernel centre negative（a, b）}\\ +1 & \text{kernel centre positive（c, d）}\end{cases}$$
- 一般形式：**$g = f + c\cdot e(x,y)$**（sharpened = original + magnifying factor × **edge map**）。
- 合併成單一 kernel：$f-\nabla^2 f$ with (a) $\Rightarrow \begin{bmatrix}0&-1&0\\-1&5&-1\\0&-1&0\end{bmatrix}$；with (b) $\Rightarrow \begin{bmatrix}-1&-1&-1\\-1&9&-1\\-1&-1&-1\end{bmatrix}$。
- Slides 月球北極例：(b) Laplacian image（顯示時 **scaled to [0, 255]**，所以背景係灰色）、(c) sharpened with (a)、(d) with diagonal kernel 更 sharp。
<!-- private -->
- Assignment 實作：**zero padding**、結果 **clip to [0,255]** 再轉 uint8。
<!-- /private -->

::: example
**Laplacian 計數**：中心 $f=10$，上下左右 = 50, 10, 10, 10 → $\nabla^2 f = 50+10+10+10-40 = 40$；用 kernel (a)（centre −4）→ $c=-1$：$g = 10 - 40 = -30$ → clip → **0**（edge 暗的一邊變得更暗，對比增加）。
:::

### 4.4 Unsharp Masking & Highboost Filtering（★★★）

步驟：
1. **Blur** the original image：$\bar f(x,y)$
2. **Subtract** the blurred image from the original → **mask**：$g_{mask}(x,y) = f(x,y) - \bar f(x,y)$
3. **Add** the (weighted) mask back：$g(x,y) = f(x,y) + k\,g_{mask}(x,y)$

| $k$ | 名稱 |
|---|---|
| $k = 1$ | **Unsharp masking** |
| $k > 1$ | **Highboost filtering**（例：$k=4.5$） |
| $0\le k<1$ | Reduces the contribution of the unsharp mask |

- Kernel 角度（$k=1$、3×3 box）：$g = 2f - f_{blur}$ → kernel $= \begin{bmatrix}0&0&0\\0&2&0\\0&0&0\end{bmatrix} - \frac19\begin{bmatrix}1&1&1\\1&1&1\\1&1&1\end{bmatrix} = \frac19\begin{bmatrix}-1&-1&-1\\-1&17&-1\\-1&-1&-1\end{bmatrix}$。
  （$[0,0,0;0,1,0;0,0,0]$ = identity → output **unchanged**。）
- *Do nothing for flat areas; emphasize intensity peaks.*
- Mask 的形狀：在 edge 兩側產生 **overshoot / undershoot** → 令 edge 更突出。

::: warn
**Do not overdo it with sharpening!** 過度 sharpening（$k$ 太大）會出現 **halo artifacts**（edge 旁邊出現光暈 / 黑邊）同 **noise amplification**（slides 大廈例子："do you see any problems?"）。
:::

### 4.5 Smoothing vs Sharpening 總結

- **Sharpening** — *highlight the transitions in intensity by **differentiation***。
- **Smoothing** — *blur the transitions by **averaging***。

---

## ✅ 本章 Checklist

- [ ] Spatial filter = neighbourhood + operation；linear vs nonlinear 定義。
- [ ] **Correlation / convolution 公式 + 手計（convolution 要先 rotate 180°）**；impulse response 分別。
- [ ] 三種 output size（valid / same / full）+ padding 數。
- [ ] Convolution 三個性質；correlation 只 distributive。
- [ ] Separable：$O(MNmn)\to O(MN(m+n))$，$C = mn/(m+n)$。
- [ ] Box、Gaussian（公式、isotropic、separable、3σ truncation）、box vs Gaussian 比較；兩個 lowpass applications。
- [ ] Order-statistic：median/max/min 用途；median 手計；iterative median vs box 的收斂。
- [ ] 1st vs 2nd derivative 性質表 + scan line。
- [ ] Gradient magnitude、Roberts、Sobel（kernels + 公式）；derivative 對 noise 敏感 → 先 blur。
- [ ] Laplacian 公式、4 個 kernels、$g = f + c\nabla^2 f$ 的 $c$ 號。
- [ ] Unsharp masking 3 步 + $k$ 的意義 + kernel 推導 + oversharpening 問題。
