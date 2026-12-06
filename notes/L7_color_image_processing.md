# Lecture 7: Color Image Processing（彩色影像處理）

> **考試權重：中高（A2 Q4(1) 考咗 10 分 RGB $\to$ HSI 計算 + 縮放性質！）**
> 必考題型：① RGB $\to$ HSI 手計（特別注意 $B > G$ 要 $360^\circ - \theta$、灰階/黑色特例、RGB 等比例縮放對 H/S/I 嘅影響）；② RGB / CMY / CMYK 轉換；③ Pseudocolor vs Full-color；④ Full-color HE / Smoothing / Sharpening / Segmentation（點解用 HSI 嘅 I channel 而唔直接改 RGB？）。

---

## 1. Color Fundamentals（色彩基礎）

### 點解要用彩色？
1. **Powerful descriptor** for object detection and feature extraction。
2. 人眼可以分辨 **thousands of color shades**，但只可以分辨約 **two dozen (24) shades of gray**。

### 可見光與人眼感光細胞
- 可見光波長範圍：**380–780 nm**。
- 描述色光嘅三個物理/感知量：
  - **Radiance**（輻射度）：光源放出總能量（單位 **Watts, W**）。
  - **Luminance**（光度）：觀察者接收到嘅能量（單位 **Lumens, lm**）。
  - **Brightness**（亮度）：**subjective descriptor**（主觀感受，難以直接測量）。
- 視網膜兩種感光細胞（Photoreceptors）：
  - **Rods（視桿細胞）**：約 1 億個，負責 **scotopic vision**（暗光視覺），只感測亮度（luminance），無色覺。
  - **Cones（視錐細胞）**：約 6–7 百萬個，集中喺 **fovea**，負責 **photopic vision**（亮光視覺）、細節與 **color vision**。比例：**65% Red, 33% Green, 2% Blue**。
- **CIE 1931 Primary Colors**：Red = **700 nm**, Green = **546.1 nm**, Blue = **435.8 nm**。
  - **Primary colors of light (Additive, 顯示器/LCD)**：R, G, B $\rightarrow$ 混合成 **White**；Secondary colors：Cyan ($G+B$), Magenta ($R+B$), Yellow ($R+G$)。
  - **Primary colors of pigment (Subtractive, 印刷)**：C, M, Y $\rightarrow$ 混合成 **Black**；Secondary colors：R, G, B。

### 色彩三要素（Color Characterization）
- **Brightness**：achromatic notion of intensity（非彩色嘅光暗程度）。
- **Hue（色調）**：dominant color（主波長決定，例如紅、綠、藍）。
- **Saturation（飽和度）**：relative purity（純度，與混入嘅白光量成反比；光譜愈窄愈純）。
- **Hue + Saturation = Chromaticity（色度）**。

### CIE Chromaticity Diagram
- Tristimulus values $(X, Y, Z)$ 歸一化得到 trichromatic coefficients：
  $$x = \frac{X}{X+Y+Z}, \quad y = \frac{Y}{X+Y+Z}, \quad z = \frac{Z}{X+Y+Z}, \qquad x + y + z = 1$$
- 邊界上的點代表 **fully saturated (pure) colors**；圖入面任何兩點連線代表佢哋可以混合出嚟嘅所有顏色。

---

## 2. Color Models（色彩空間 — 必考轉換公式！）

### A. RGB Model
- 基於笛卡兒坐標系嘅單位立方體 $[0,1]^3$（或 $[0,255]^3$），適合 **color monitors & video cameras**。
- 主對角線（$R=G=B$）由 $(0,0,0)$ 黑色到 $(1,1,1)$ 白色全部係 **gray values**。
- 8-bit per channel $\Rightarrow$ **Pixel depth = 24 bits** $\Rightarrow (2^8)^3 = 16,777,216$ 種顏色。

### B. CMY & CMYK Model（印刷用）
- 正規化 $[0,1]$ 下，RGB 與 CMY 互補：
  $$\begin{bmatrix} C \\ M \\ Y \end{bmatrix} = \begin{bmatrix} 1 \\ 1 \\ 1 \end{bmatrix} - \begin{bmatrix} R \\ G \\ B \end{bmatrix}$$
- **CMY $\to$ CMYK**（因為現實油墨混唔出純黑且浪費墨水，加入獨立黑色 K）：
  1. 先計 $K = \min(C, M, Y)$。
  2. 如果 $K = 1$（純黑）：$C' = M' = Y' = 0$。
  3. 否則：
     $$C' = \frac{C - K}{1 - K}, \quad M' = \frac{M - K}{1 - K}, \quad Y' = \frac{Y - K}{1 - K}$$

### C. HSI Model（最常考手計！）
**核心優勢**：**Decouples intensity ($I$) from color-carrying information ($H$ and $S$)**，貼近人類視覺感知，亦方便直接對 $I$ 做灰階影像處理演算法！

#### RGB $\to$ HSI 轉換公式（必背！）
$$I = \frac{R + G + B}{3}$$
$$S = 1 - \frac{3}{R + G + B}\min(R, G, B)$$
$$H = \begin{cases} \theta & \text{if } B \le G \\ 360^\circ - \theta & \text{if } B > G \end{cases}, \qquad \theta = \arccos\left\{\frac{\frac{1}{2}[(R-G) + (R-B)]}{\sqrt{(R-G)^2 + (R-B)(G-B)}}\right\} \in [0^\circ, 180^\circ]$$

::: warn
**RGB $\to$ HSI 四大必考陷阱（A2 Q4(1) 原題級數！）**：
1. **忘記 check $B > G$**：計完 $\theta = \arccos(\dots)$ 一定要睇 $B$ 係咪大過 $G$！如果 $B > G$，必須用 $H = 360^\circ - \theta$（例如純藍 $(0,0,255)$：$\theta = 120^\circ$，因為 $B > G$，所以 $H = 360^\circ - 120^\circ = 240^\circ$）。
2. **灰階像素（$R=G=B$）**：分母為 $0$，$H$ **undefined**（通常設 $H=0$），且 $S = 0$。
3. **純黑像素（$R=G=B=0$）**：$I=0$，$S$ 同 $H$ 都 **undefined**（通常設 $H=0, S=0$）。
4. **等比例縮放性質（A2 Q4(1) 尾題！）**：如果將某像素嘅 $(R,G,B)$ 同時乘以正常數 $c > 0$（例如 $0.5$）：
   - **$H$ 不變**（分子分母嘅 $c$ 約掉）
   - **$S$ 不變**（$\min(cR,cG,cB)/(cR+cG+cB)$ 嘅 $c$ 約掉）
   - **$I$ 乘以 $c$**（變為原來嘅 $c$ 倍）
:::

::: tip
**純色 Hue 角度速記（檢驗計數有冇錯！）**：
- Red $(1,0,0) \rightarrow H = 0^\circ$
- Yellow $(1,1,0) \rightarrow H = 60^\circ$
- Green $(0,1,0) \rightarrow H = 120^\circ$
- Cyan $(0,1,1) \rightarrow H = 180^\circ$
- Blue $(0,0,1) \rightarrow H = 240^\circ$
- Magenta $(1,0,1) \rightarrow H = 300^\circ$
:::

---

## 3. Pseudocolor Image Processing（偽彩色處理）

**定義**：將「本身冇顏色概念」嘅灰階影像（或 multispectral images）按特定準則賦予假顏色（false colors），目的係利用人眼對彩色更敏感嘅特性加強 **visualization and interpretation**。

兩種主要方法：
1. **Intensity Slicing and Color Coding（強度切片著色）**：將灰階範圍 $[0, L-1]$ 切成多個區間 $(l_{k-1}, l_k]$，每個區間指定一個固定顏色 $C_k$（例如 X-ray 焊縫裂紋將 $255$ 變黃色、其餘變藍色；氣象降雨圖 color map）。
2. **Intensity to Color Transformations（強度到彩色轉換）**：更通用！將同一幅灰階圖同時輸入 3 個獨立函數 $f_R, f_G, f_B$，分別產生 R、G、B 通道再合成（例如機場 X-ray 掃描炸藥）；或將多光譜衛星圖（如 LANDSAT 嘅 R, G, B, Near-IR）組合顯示。

---

## 4. Full-Color Image Processing（全彩影像處理）

兩大策略：
- **Per-color-component processing**：分開對 R、G、B 每個通道獨立做灰階處理再合併。
- **Vector processing**：將每個 pixel 視為 3D 向量 $\mathbf{c}(x,y) = [c_R, c_G, c_B]^T$ 直接處理。

### 必考 5 大操作比較（RGB vs HSI）

1. **Color Slicing（色彩切片）**：保留目標原型色 $\mathbf{a} = (a_1, a_2, \dots, a_n)$ 附近範圍內嘅顏色，將範圍外嘅像素變成中性灰（neutral gray, e.g. $0.5$）。
   - **Cube-based**：若有任何通道 $|r_j - a_j| > W/2$ 則設為灰色。
   - **Sphere-based**：若歐氏距離 $\sum (r_j - a_j)^2 > R_0^2$ 則設為灰色。
2. **Histogram Equalization（直方圖均衡化）**：
   - **錯法**：分開對 R、G、B 做 HE $\rightarrow$ 會破壞三通道比例，產生嚴重 **color distortion / erroneous colors**！
   - **正法**：轉去 **HSI**，**只對 $I$ channel 做 HE**，保持 $H$ 同 $S$ 不變，再轉返 RGB（有時會再輕微提高 $S$ 令色澤更鮮明）。
3. **Color Image Smoothing（平滑）**：
   - 方法一：對 R, G, B 各自做 neighborhood averaging。
   - 方法二：轉去 HSI，**只對 $I$ channel 做平滑**（更快，因為只需 filter 1 個 channel 而非 3 個，但**兩者並不等價**！）。
4. **Color Image Sharpening（銳化，Laplacian）**：
   - 同上：可對 R, G, B 各自做 Laplacian，或轉 HSI 只銳化 $I$ channel（兩者結果有輕微差別）。
5. **Color Image Segmentation（彩色分割）**：
   - **In HSI space**：主要用 **$H$ 同 $S$**（極少用 $I$，因為 $I$ 唔帶色彩資訊）。典型步驟：先對 $S$ 做 thresholding（例如 $T = 10\%$）產生 binary mask 去除低飽和度雜訊，將 mask 乘上 $H$，再喺 $H$ 上揀出目標色調（例如紅色）。
   - **In RGB vector space**：計每個 pixel 向量 $\mathbf{c}(x,y)$ 到參考色 $\mathbf{c}_T$（目標區域平均色）嘅距離 $D(\mathbf{c}(x,y), \mathbf{c}_T)$：
     $$g(x,y) = \begin{cases} 1 & \text{if } D(\mathbf{c}(x,y), \mathbf{c}_T) \le T \\ 0 & \text{if } D(\mathbf{c}(x,y), \mathbf{c}_T) > T \end{cases}$$
     （註：亦可用 $T = 1.25 \times \text{SD}$ 劃定立方體或球體門檻）。

### Noise in Color Images
- 雜訊喺彩色圖入面通常比單通道灰階圖 **less noticeable**。
- **重要現象**：如果 RGB 中**只有單一通道**（例如 G channel）中咗 salt-and-pepper noise，轉去 HSI 後，因為 $H, S, I$ 全部依賴 $R, G, B$，雜訊會**擴散到 H, S, I 三個通道**（尤其 H 同 S 會受嚴重污染）！所以去單通道雜訊應該喺 **RGB 空間**處理，而唔係轉去 HSI 先處理。

::: exam
- "The **HSI** color model **decouples intensity ($I$) from chromaticity ($H$ and $S$)**, making it ideal for histogram equalization (equalize $I$ only to avoid color distortion) and human-intuitive color segmentation (using $H$ and $S$, rarely $I$)."
- "Multiplying $(R, G, B)$ by a positive constant $c$ leaves **$H$ and $S$ unchanged** (since the scale factor cancels out in the ratios/differences) while scaling **$I$ by $c$**."
- "Smoothing all RGB channels separately and smoothing only the $I$ channel in HSI are **not equivalent**, though smoothing only $I$ is faster."
:::

---

## 自我檢查清單（L7）
- [ ] 可以準確背出並手計 RGB $\to$ HSI 嘅 $I, S, \theta, H$ 公式（特別記得 $B>G \Rightarrow 360^\circ - \theta$）
- [ ] 知道點解等比例縮放 RGB 唔會改變 $H$ 同 $S$，只會改 $I$
- [ ] 識做 RGB $\leftrightarrow$ CMY $\to$ CMYK 轉換
- [ ] 識解釋點解彩色 HE 要喺 HSI 嘅 $I$ 做而唔係分開對 R, G, B 做
- [ ] 識分別 HSI segmentation（用 H & S）同 RGB vector space segmentation（用距離 $D(\mathbf{c}, \mathbf{c}_T) \le T$）
