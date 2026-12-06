# 2026 Final Exam 模擬卷（90 分鐘 · 100 分 · Closed Book）

> **計時建議**：共 6 大題，滿分 100 分，限時 **90 分鐘**（平均每 1 分用 0.9 分鐘；手計大題每題約 15 分鐘）。帶計數機，全程唔准睇筆記，寫完先開答案對分！

---

## Q1. Spatial & Frequency Filtering + Restoration（18 分，L4/L5/L6）

考慮以下 3-bit（灰階 $0$–$7$）嘅 $3\times 3$ 局部影像窗口（中心為 $(3,3)$，其值為 $0$）：
$$\begin{bmatrix} 0 & 4 & 4 \\ 0 & 0 & 5 \\ 6 & 4 & 7 \end{bmatrix}$$

**(a) (4 分)** 計算該窗口中心像素套用 $3\times 3$ **Contraharmonic Mean Filter**（$Q = +1$）同 **Alpha-Trimmed Mean Filter**（$d = 4$）嘅輸出（四捨五入至小數點後 3 位）。

::: answer 顯示 Q1(a) 答案
- **Contraharmonic ($Q = +1$)**：
  - $\sum g = 0+4+4+0+0+5+6+4+7 = 30$
  - $\sum g^2 = 0+16+16+0+0+25+36+16+49 = 158$
  - $\hat{f} = 158 / 30 = \mathbf{5.267}$
- **Alpha-Trimmed Mean ($d = 4$)**：
  - 排序：`0, 0, 0, 4, 4, 4, 5, 6, 7`
  - 刪走最細 2 個（`0, 0`）同最大 2 個（`6, 7`），餘下 5 個：`0, 4, 4, 4, 5`
  - $\hat{f} = (0+4+4+4+5)/5 = 17/5 = \mathbf{3.400}$
:::

**(b) (6 分)** 假設對上述 $3\times 3$ 窗口執行 **Adaptive Median Filter**（$S_{\max} = 5\times 5$），外圍 $5\times 5$ 環繞嘅 16 個像素全部等於 $4$。請列出 $3\times 3$ 同 $5\times 5$ 嘅 Level A 判斷、Level B 判斷及最終輸出。

::: answer 顯示 Q1(b) 答案
- **$3\times 3$ 窗口**：$z_{\min} = 0,\ z_{\text{med}} = 4,\ z_{\max} = 7$。
  - **Level A**：$0 < 4 < 7$ 成立（**Pass**！）$\rightarrow$ 直接 **Go to Level B**（唔需要放大去 $5\times 5$！）。
- **Level B**（於 $3\times 3$ 窗口）：檢查 $z_{\min} < z_{xy} < z_{\max}$，即 $0 < 0 < 7$ $\rightarrow$ **False**（中心像素為 impulse）。
- **最終輸出**：current median $= \mathbf{4}$。
:::

**(c) (8 分)** 在線性空間不變退化模型 $G(u,v) = H(u,v)F(u,v) + N(u,v)$ 中，已知某頻率點 $|H| = 0.2$，$S_f = 25$，$S_n = 1$（且 $E[FN^*]=0$）。
1. 求 Direct Inverse Filter 輸出嘅雜訊功率（mean noise power），並解釋為何當 $|H|\to 0$ 時 Direct Inverse Filter 會失效。
2. 寫出 **Wiener Filter** 公式（用 $S_n / S_f$），計算該點嘅濾波增益 $|W(u,v)|$（設 $H = 0.2$ 為實數），並說明當 $S_n = 0$ 時 Wiener Filter 會退化為何種濾波器。

::: answer 顯示 Q1(c) 答案
1. Inverse filter $\hat{F} = F + N/H$，雜訊功率 $= S_n / |H|^2 = 1 / 0.04 = \mathbf{25}$。當 $|H| \to 0$ 時，$S_n/|H|^2 \to \infty$，雜訊項 $N/H$ 無限放大並淹沒原訊號 $F$（在 $H=0$ 更為 undefined）。
2. Wiener Filter：$\hat{F} = \left[\dfrac{1}{H}\dfrac{|H|^2}{|H|^2 + S_n/S_f}\right] G$。
   代入 $H=0.2, |H|^2=0.04, S_n/S_f = 1/25 = 0.04$：
   $$W = \frac{0.2}{0.04 + 0.04} = \frac{0.2}{0.08} = \mathbf{2.5}$$
   （對比 Inverse filter 增益 $1/0.2 = 5$，Wiener 明顯壓抑咗雜訊放大！）
   當 $S_n = 0$（noise-free）時，Wiener Filter 退化為 **Direct Inverse Filter**（$G/H$）。
:::

---

## Q2. Color Image Processing（14 分，L7）

**(a) (8 分)** 某像素嘅 RGB 值（$[0,255]$ 範圍）為 $(R, G, B) = (60, 60, 180)$。計算其 **HSI** 分量（$H \in [0^\circ, 360^\circ)$，$S \in [0,1]$，$I \in [0,255]$），並說明若將 $(R, G, B)$ 改為 $(120, 120, 360)$（假設無 clipping），$H, S, I$ 會如何變化。

::: answer 顯示 Q2(a) 答案
- $I = (60 + 60 + 180)/3 = \mathbf{100}$
- $S = 1 - \dfrac{3}{300}\min(60, 60, 180) = 1 - 0.6 = \mathbf{0.4}$
- $\cos\theta = \dfrac{\frac{1}{2}[(60-60)+(60-180)]}{\sqrt{(60-60)^2 + (60-180)(60-180)}} = \dfrac{-60}{120} = -0.5 \Rightarrow \theta = 120^\circ$
- 因為 $B = 180 > G = 60$，所以 $H = 360^\circ - 120^\circ = \mathbf{240^\circ}$。
- 全部乘以 $2$ 後：**$H$ 不變（$240^\circ$）、$S$ 不變（$0.4$）**（常數因子在差與比值中約掉），**$I$ 變為兩倍（$200$）**。
:::

**(b) (6 分)** 簡短用英文回答：
1. Why should histogram equalization of a full-color image be performed on the $I$ component of HSI instead of separately on R, G, and B?
2. If only the Green channel of an RGB image is corrupted by salt-and-pepper noise, should we denoise in RGB space or convert to HSI first? Explain why.

::: answer 顯示 Q2(b) 答案
1. Equalizing R, G, and B separately alters the relative ratios among the three channels, causing **erroneous colors / color distortion**. Equalizing only the **$I$ component in HSI** enhances contrast uniformly while keeping **hue ($H$) and saturation ($S$) unchanged**.
2. Denoise in **RGB space** (specifically on the G channel). Converting to HSI mixes R, G, and B nonlinearly into $H$, $S$, and $I$, causing the single-channel noise to **spread into all three HSI channels** (severely corrupting $H$ and $S$).
:::

---

## Q3. Image Compression: Huffman & Delta Modulation（20 分，L8）

**(a) (10 分)** 一幅 8-bit 灰階影像有 50 個像素，只包含 4 種灰階值：`{20: 25個, 80: 12個, 150: 8個, 220: 5個}`。
1. 計算此影像嘅 **Entropy** $\hat{H}$（bits/pixel，保留 3 位小數）。
2. 建構 Binary **Huffman Code**（每次合併兩個最少頻率節點，細者標 `0`、大者標 `1`），列出每個灰階值嘅碼字，計算平均碼長 $L_{\text{avg}}$、總編碼位元數、Compression Ratio $CR$ 及 Relative Data Redundancy $R_D$。

::: answer 顯示 Q3(a) 答案
1. 機率：$p(20)=0.50,\ p(80)=0.24,\ p(150)=0.16,\ p(220)=0.10$。
   $$\hat{H} = -(0.5\log_2 0.5 + 0.24\log_2 0.24 + 0.16\log_2 0.16 + 0.10\log_2 0.10)$$
   $$= 0.5000 + 0.4941 + 0.4230 + 0.3322 = \mathbf{1.749\text{ bits/pixel}}$$
2. 合併步驟：
   - Step 1：合併 `220(5)` (`0`) 同 `150(8)` (`1`) $\to N_1(13)$。剩：`80(12), N1(13), 20(25)`。
   - Step 2：合併 `80(12)` (`0`) 同 `N1(13)` (`1`) $\to N_2(25)$。剩：`20(25), N2(25)`。
   - Step 3：合併 `20(25)` (`0`) 同 `N2(25)` (`1`) $\to \text{Root}(50)$。
   - 碼字：`20 -> 0` (1 bit), `80 -> 10` (2 bits), `150 -> 111` (3 bits), `220 -> 110` (3 bits)。
   - $L_{\text{avg}} = 0.5(1) + 0.24(2) + 0.16(3) + 0.10(3) = 0.5 + 0.48 + 0.48 + 0.30 = \mathbf{1.76\text{ bits/pixel}}$（$\ge \hat{H} = 1.749$ ✓）。
   - 總位元數 $= 50 \times 1.76 = \mathbf{88\text{ bits}}$（原圖 $50\times 8 = 400$ bits）。
   - $CR = 400 / 88 = \mathbf{4.545}$；$R_D = 1 - 1/4.545 = \mathbf{0.780}$。
:::

**(b) (10 分)** Delta Modulation (DM) 使用 $\hat{f}(n) = \dot{f}(n-1)$（$\alpha=1$），步長 $\zeta = 5$，當 $e(n) > 0$ 時 $\dot{e}(n)=+5$ 否則 $-5$。輸入序列 $f = [10, 12, 22, 30, 31]$（初始 $\dot{f}(0) = 10$）。
1. 填寫 $n=1..4$ 嘅 $\hat{f}(n), e(n), \dot{e}(n), \dot{f}(n)$ 及誤差 $f(n)-\dot{f}(n)$。
2. 指出並解釋 DM 嘅兩種主要失真（distortions）及其成因。

::: answer 顯示 Q3(b) 答案
| $n$ | $f(n)$ | $\hat{f}(n)$ | $e(n)$ | $\dot{e}(n)$ | $\dot{f}(n)$ | Error $f-\dot{f}$ |
|---:|---:|---:|---:|---:|---:|---:|
| 0 | 10 | - | - | - | 10 | 0 |
| 1 | 12 | 10 | $+2$ | $+5$ | 15 | $-3$ |
| 2 | 22 | 15 | $+7$ | $+5$ | 20 | $+2$ |
| 3 | 30 | 20 | $+10$ | $+5$ | 25 | $+5$ |
| 4 | 31 | 25 | $+6$ | $+5$ | 30 | $+1$ |

2. **Slope overload**（$\zeta$ 過細，訊號急升/急降時每步最多變 $\pm\zeta$ 追唔上而滯後）同 **Granular noise**（$\zeta$ 過大，訊號平緩時 1-bit 量化器無 0 輸出，喺原值上下來回震盪）。
:::

---

## Q4. Morphological Image Processing（14 分，L9）

給定 $5\times 5$ Binary Image $A$（`1` 為前景）同非對稱 Structuring Element $B = \{(0,0), (0,1)\}$（原點在左格，即自己加右邊一格）：
$$A = \begin{bmatrix} 0 & 0 & 0 & 0 & 0 \\ 0 & 1 & 1 & 0 & 0 \\ 0 & 1 & 1 & 1 & 0 \\ 0 & 0 & 1 & 0 & 0 \\ 0 & 0 & 0 & 0 & 0 \end{bmatrix}$$

**(a) (8 分)** 計算 $A \ominus B$（Erosion）、$A \oplus B$（Dilation）同 $A \circ B$（Opening）嘅 $5\times 5$ 結果（圖外為 0）。

::: answer 顯示 Q4(a) 答案
- **Erosion $A \ominus B$**（自己同右鄰皆為 1 才保留）：
  $$\begin{bmatrix} 0 & 0 & 0 & 0 & 0 \\ 0 & 1 & 0 & 0 & 0 \\ 0 & 1 & 1 & 0 & 0 \\ 0 & 0 & 0 & 0 & 0 \\ 0 & 0 & 0 & 0 & 0 \end{bmatrix}$$
- **Dilation $A \oplus B$**（每個 1 保留自己並點亮右鄰）：
  $$\begin{bmatrix} 0 & 0 & 0 & 0 & 0 \\ 0 & 1 & 1 & 1 & 0 \\ 0 & 1 & 1 & 1 & 1 \\ 0 & 0 & 1 & 1 & 0 \\ 0 & 0 & 0 & 0 & 0 \end{bmatrix}$$
- **Opening $A \circ B = (A \ominus B) \oplus B$**（將上面 Erosion 結果嘅每個 1 連同右鄰點亮）：
  $$\begin{bmatrix} 0 & 0 & 0 & 0 & 0 \\ 0 & 1 & 1 & 0 & 0 \\ 0 & 1 & 1 & 1 & 0 \\ 0 & 0 & 0 & 0 & 0 \\ 0 & 0 & 0 & 0 & 0 \end{bmatrix}$$
  （可見第 4 行孤立嘅單格突出 `(4,3)` 被 Opening 削走，其餘完全保留！）
:::

**(b) (6 分)** 寫出以下三個操作嘅形態學公式及核心用途：(1) Binary Hole Filling；(2) Grayscale Morphological Gradient；(3) White Top-Hat Transformation。

::: answer 顯示 Q4(b) 答案
1. **Hole Filling**：$X_k = (X_{k-1} \oplus B) \cap I^c$，由洞內種子點 $X_0$ 迭代至 $X_k = X_{k-1}$，最後取 $X_k \cup I$。用途：填滿被前景邊界包圍嘅背景孔洞。
2. **Morphological Gradient**：$g = (f \oplus b) - (f \ominus b)$。用途：突出灰階影像中劇烈亮度過渡（邊緣）。
3. **White Top-Hat**：$T_{\text{hat}}(f) = f - (f \circ b)$。用途：提取暗背景上嘅細小亮物件，並校正不均勻光照。
:::

---

## Q5. Image Segmentation: Otsu, Canny & Graph Cuts（18 分，L10）

**(a) (10 分)** 一幅 2-bit 灰階影像（灰階 $i \in \{0, 1, 2, 3\}$）嘅 normalized histogram 為：$p_0 = 0.4,\ p_1 = 0.1,\ p_2 = 0.2,\ p_3 = 0.3$。
使用 **Otsu's method** 計算所有候選門檻 $k \in \{0, 1, 2\}$ 嘅 $P_1(k), m(k), \sigma_B^2(k)$，找出最佳門檻 $k^*$，並計算可分性指標 $\eta^* = \sigma_B^2(k^*)/\sigma_G^2$。

::: answer 顯示 Q5(a) 答案
- Global mean：$m_G = 0(0.4) + 1(0.1) + 2(0.2) + 3(0.3) = 0 + 0.1 + 0.4 + 0.9 = \mathbf{1.4}$
- Global variance：$\sigma_G^2 = \sum (i - 1.4)^2 p_i = 1.96(0.4) + 0.16(0.1) + 0.36(0.2) + 2.56(0.3) = 0.784 + 0.016 + 0.072 + 0.768 = \mathbf{1.64}$
- 逐個 $k$ 計 $\sigma_B^2(k) = \dfrac{[m_G P_1(k) - m(k)]^2}{P_1(k)(1 - P_1(k))}$：
  - $k = 0$：$P_1 = 0.4,\ m(0) = 0 \Rightarrow \sigma_B^2(0) = \dfrac{(1.4 \times 0.4 - 0)^2}{0.4 \times 0.6} = \dfrac{0.3136}{0.24} = \mathbf{1.307}$
  - $k = 1$：$P_1 = 0.5,\ m(1) = 0.1 \Rightarrow \sigma_B^2(1) = \dfrac{(1.4 \times 0.5 - 0.1)^2}{0.5 \times 0.5} = \dfrac{0.36}{0.25} = \mathbf{1.440}$
  - $k = 2$：$P_1 = 0.7,\ m(2) = 0.5 \Rightarrow \sigma_B^2(2) = \dfrac{(1.4 \times 0.7 - 0.5)^2}{0.7 \times 0.3} = \dfrac{0.2304}{0.21} = \mathbf{1.097}$
- 最佳門檻 **$k^* = 1$**（將 $\{0,1\}$ 同 $\{2,3\}$ 分開），最大 $\sigma_B^2(1) = 1.440$。
- Separability：$\eta^* = 1.440 / 1.64 = \mathbf{0.878}$。
:::

**(b) (8 分)** 簡短用英文回答：
1. Explain the role of **Nonmaxima Suppression** and **Hysteresis (Double) Thresholding** in the Canny edge detector.
2. What is the major drawback of **Minimum Graph Cut**, and how does **Normalized Cut (Ncut)** solve it?

::: answer 顯示 Q5(b) 答案
1. **Nonmaxima suppression** thins thick gradient ridges to **single-pixel-wide edges** by suppressing any pixel whose gradient magnitude is not a local maximum along the quantized gradient direction. **Hysteresis thresholding** uses $T_H$ and $T_L$ so that weak edge pixels ($T_L \le g_N < T_H$) are retained **only if connected** to strong edge pixels ($g_N \ge T_H$), reducing spurious noise edges while preserving continuous contours.
2. **Minimum cut** favors cutting **small sets of isolated nodes** (because few edges are cut, giving a trivially small cut cost). **Normalized cut** divides $\operatorname{cut}(A,B)$ by $\operatorname{Assoc}(A,V)$ and $\operatorname{Assoc}(B,V)$ ($\operatorname{Ncut}(A,B) = \frac{\operatorname{cut}(A,B)}{\operatorname{Assoc}(A,V)} + \frac{\operatorname{cut}(A,B)}{\operatorname{Assoc}(B,V)}$), heavily penalizing small isolated partitions since their $\operatorname{Assoc}$ denominator is tiny.
:::

---

## Q6. Registration, Feature Extraction & Classification（16 分，L11/L12/L13）

**(a) (4 分)** 你需要將同一病人的 **CT 掃描**與 **MRI 掃描**進行 3D 配準。在 SSD、SAD、CC、Mutual Information (MI) 中應選哪一個目標函數？請解釋原因並寫出公式。

::: answer 顯示 Q6(a) 答案
應選 **Mutual Information (MI)**：$MI(u,v) = h(u) + h(v) - h(u,v)$（Maximize）。
CT 與 MRI 屬於 **multi-modal images**，兩者灰階強度之間既唔相等亦唔係線性關係（所以 SSD、SAD、CC 都會失效）。MI 唔假設任何線性強度關係；當兩幅影像正確對齊時，**joint entropy $h(u,v)$ 達到最小**，從而令 **MI 最大化**。
:::

**(b) (6 分)** 一個 4 維特徵集做 PCA（Hotelling Transform），協方差矩陣 $\mathbf{C}_x$ 嘅特徵值為 $\lambda_1 = 12,\ \lambda_2 = 5,\ \lambda_3 = 2,\ \lambda_4 = 1$。
1. 若將維度由 4 降到 $k = 2$，重建均方誤差（MSE）是多少？保留了多少百分比的總方差？
2. 寫出 SIFT 中剔除低對比度點同邊緣響應點嘅兩個數值準則，以及 SIFT 最終描述子嘅維度。

::: answer 顯示 Q6(b) 答案
1. 丟棄最小兩個特徵值 $\lambda_3, \lambda_4$：$\text{MSE} = \lambda_3 + \lambda_4 = 2 + 1 = \mathbf{3}$。
   總方差 $= 12+5+2+1 = 20$，保留百分比 $= (12+5)/20 = \mathbf{85\%}$。
2. 低對比度剔除：$|D(\hat{\mathbf{x}})| < 0.03$；邊緣剔除：Hessian 特徵值比 $r > 10$（$\frac{(r+1)^2}{r} > 12.1$）；描述子維度：$4 \times 4 \times 8 = \mathbf{128}$ 維。
:::

**(c) (6 分)** 兩個類別嘅均值向量為 $\mathbf{m}_1 = [4, 2]^T$ 同 $\mathbf{m}_2 = [2, 0]^T$。
1. 用 **Minimum-Distance Classifier** 求兩類之間嘅線性決策邊界方程 $d_{12}(\mathbf{x}) = 0$，並分類測試點 $\mathbf{x} = [2, 3]^T$。
2. 一個 CNN 輸入為 $32\times 32$ 影像，經過一層 kernel $5\times 5$、padding $P=0$、stride $S=1$ 嘅卷積層，再經過 $2\times 2$ Max-Pooling（stride $2$），輸出 feature map 尺寸係幾多？

::: answer 顯示 Q6(c) 答案
1. $d_1(\mathbf{x}) = 4x_1 + 2x_2 - \frac{1}{2}(16+4) = 4x_1 + 2x_2 - 10$；
   $d_2(\mathbf{x}) = 2x_1 + 0x_2 - \frac{1}{2}(4+0) = 2x_1 - 2$；
   決策邊界：$d_1(\mathbf{x}) - d_2(\mathbf{x}) = \mathbf{2x_1 + 2x_2 - 8 = 0}$（即 $x_1 + x_2 - 4 = 0$）。
   代入 $\mathbf{x} = [2, 3]^T$：$2 + 3 - 4 = +1 > 0 \Rightarrow$ 屬於 **$c_1$**。
2. Conv 輸出：$\lfloor(32 - 5 + 0)/1\rfloor + 1 = 28 \Rightarrow \mathbf{28 \times 28}$；
   $2\times 2$ Max-Pooling（stride 2）輸出：$\mathbf{14 \times 14}$。
:::
