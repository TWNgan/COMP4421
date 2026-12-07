# 🔥 3 小時零基礎保底 60% 完整通關手冊（180 分鐘自包含版）

> **誠實說明**：淨係「用眼掃過去」係拎唔到 60% 嘅——但只要你係一個聰明、識撳計數機嘅零基礎學生，**由頭到尾跟住呢一頁嘅 12 個套路，每個套路「睇完完整數字示範 → 自己遮住做 1 條即場自測 / 撳 1 條計數操練」**，180 分鐘後入去閉卷考場，你可以穩拎 **60%–75%**！

---

## ⏱️ 180 分鐘極速時間表（12 個必考套路）

| 時段 | 套路（全部喺呢一頁！） | 預計佔分 | 進度 |
|---|---|---:|---|
| **0:00 – 0:35** (35m) | **套路 1–2（L6）**：3×3 雜訊濾波 + Adaptive Median 表 + $S_g$ / Inverse / Wiener | ~15–20% | - [ ] Block 1 |
| **0:35 – 1:10** (35m) | **套路 3–4（L8）**：Entropy + Huffman 畫樹 + Delta Modulation 完整表 | ~15–20% | - [ ] Block 2 |
| **1:10 – 1:40** (30m) | **套路 5–6（L9–10）**：非對稱 SE 形態學網格 + Otsu 證明/手計 + Canny + Ncut | ~15–20% | - [ ] Block 3 |
| **1:40 – 2:10** (30m) | **套路 7–9（L7, L11–13）**：RGB→HSI + 配準 MI + GLCM/PCA/SIFT + Min-Dist/Perceptron/CNN | ~15% | - [ ] Block 4 |
| **2:10 – 2:40** (30m) | **套路 10–12（L2–L5）**：HE / Specification + 4/8/m-path + Conv 180° + 4-pt DFT + 認圖表 | ~15–20% | - [ ] Block 5 |
| **2:40 – 3:00** (20m) | **鎖分儀式**：白紙默寫 12 條公式 + 遮住背 10 句英文金句 + 混合測驗 10 題 | 鎖定 60%+ | - [ ] Block 6 |

---

## 套路 1（L6）：3×3 雜訊濾波器 + Adaptive Median 表（15–20 分常客）

**考題長咩樣？** 俾你一個 $5\times 5$ 或 $3\times 3$ 數字矩陣，叫你計中心格套用 Harmonic / Contraharmonic / Alpha-Trimmed / Adaptive Median 嘅輸出，再問點揀 filter 去 salt / pepper / periodic noise。

### 1. 五條必背公式（設 $3\times 3$ 窗口有 $mn=9$ 個數 $g$）
- **Harmonic Mean**：$\hat{f} = \dfrac{9}{\sum \frac{1}{g}}$（去 Salt；**遇 0/pepper 必死**）
- **Geometric Mean**：$\hat{f} = \left(\prod g\right)^{1/9}$（去 Salt；**窗口有 0 即變 0**，所以 1-pixel 白線喺黑底會**成條消失**！）
- **Contraharmonic Mean**：$\hat{f} = \dfrac{\sum g^{Q+1}}{\sum g^Q}$
  - **口訣「P 對 P」**：**P**ositive $Q > 0$ 去 **P**epper（黑點 0）；Negative $Q < 0$ 去 Salt（白點 255）；$Q=0$ 變 Arithmetic mean；$Q=-1$ 變 Harmonic mean。**唔可以同時去 Salt & Pepper！**
- **Mixed Salt-and-Pepper 必選**：**Median Filter**（排序取中間值）。
- **Alpha-Trimmed Mean ($d=4$)**：排序 $\to$ 刪最細 $d/2=2$ 個同最大 $2$ 個 $\to$ 餘下 $9-4=5$ 個取平均（適合 **S&P + Gaussian 混合**）。

::: example
**完整手算示範（A2 真題原數字）**：
設 $3\times 3$ 窗口為 $\begin{bmatrix} 0 & 0 & 4 \\ 0 & 0 & 5 \\ 0 & 6 & 7 \end{bmatrix}$，外圍 $5\times 5$ 全部係 `4`，中心像素 $z_{xy} = 0$。
1. **排序**：`0, 0, 0, 0, 0, 4, 5, 6, 7`
2. **$3\times 3$ Median**：第 5 個數 $= \mathbf{0}$。
3. **Alpha-Trimmed ($d=4$)**：刪最細 2 個（`0,0`）同最大 2 個（`6,7`），剩 `0, 0, 0, 4, 5` $\Rightarrow \dfrac{0+0+0+4+5}{5} = \mathbf{1.8}$。
4. **Adaptive Median Trace（$S_{\max} = 5\times 5$）**：
   - 規則 **Level A**：$z_{\min} < z_{\text{med}} < z_{\max}$？Pass $\to$ Level B；Fail $\to$ 放大窗口（到上限仍 Fail 則輸出 $z_{\text{med}}$）。
   - 規則 **Level B**：$z_{\min} < z_{xy} < z_{\max}$？True $\to$ 輸出原值 $z_{xy}$；False $\to$ 輸出 $z_{\text{med}}$。
   - **$3\times 3$**：$z_{\min}=0, z_{\text{med}}=0, z_{\max}=7 \Rightarrow 0 < 0 < 7$ **Fail** $\to$ **Expand to $5\times 5$**。
   - **$5\times 5$**（五個 0、十七個 4、5、6、7，第 13 個係 4）：$z_{\min}=0, z_{\text{med}}=4, z_{\max}=7 \Rightarrow 0 < 4 < 7$ **Pass** $\to$ **Go to Level B**。
   - **Level B**：檢查 $0 < z_{xy} < 7$ 即 $0 < 0 < 7$ **False** $\to$ 最終輸出 current median $= \mathbf{4}$！
:::

::: exam
- **Periodic (sinusoidal) noise 滿分 4 步**："Compute the centered 2D DFT, locate the symmetric **conjugate impulse pairs** in the magnitude spectrum, apply a **Notch Reject Filter** (e.g., Butterworth) centered at those frequencies while keeping the phase, and compute the inverse DFT."
:::

---

## 套路 2（L6）：$G = HF + N$ 功率譜推導 + Inverse vs Wiener（10 分送分題）

**考題長咩樣？** 俾 $G = HF + N$ 同 $E[FN^*] = 0$，叫你證 $S_g = |H|^2 S_f + S_n$、代數字計 Inverse 雜訊功率同 Wiener filter。

::: example
**完整推導 + 計算示範（A2 原題）**：
1. **證明 $S_g = |H|^2 S_f + S_n$**：
   $$S_g = E[|G|^2] = E[(HF+N)(HF+N)^*] = |H|^2 E[|F|^2] + E[|N|^2] + H\,E[FN^*] + H^*\,E[F^*N]$$
   因 $E[FN^*] = 0$（影像與雜訊不相關），最後兩項交叉項為 $0$，得 $S_g = |H|^2 S_f + S_n$。
2. **代入 $H = 0.5,\ S_f = 16,\ S_n = 1$**：
   - $S_g = (0.5)^2(16) + 1 = 4 + 1 = \mathbf{5}$。
   - **Direct Inverse Filter**：$\hat{F} = \dfrac{G}{H} = F + \dfrac{N}{H}$ $\Rightarrow$ 雜訊功率 $= \dfrac{S_n}{|H|^2} = \dfrac{1}{0.25} = \mathbf{4}$。
   - **$|H| \to 0$ 發生咩事？** $S_n / |H|^2 \to \infty$（雜訊無限放大淹沒原圖）；喺 $H = 0$ 更加係 **undefined**（除以零）。
3. **Wiener (MMSE) Filter**：
   $$\hat{F} = \left[\frac{H^*}{|H|^2 + S_n/S_f}\right] G \approx \left[\frac{H^*}{|H|^2 + K}\right] G$$
   - 上例增益 $= \dfrac{0.5}{0.25 + 1/16} = \dfrac{0.5}{0.3125} = \mathbf{1.6}$（比 Inverse 嘅 $2.0$ 穩陣）。
   - **兩大極限**：無雜訊（$S_n=0$）$\Rightarrow$ 退化為 **Direct Inverse Filter**；$H=0$ 時分母為 $K > 0$，唔會爆炸。
:::

---

## 套路 3（L8）：Entropy + Huffman 畫樹 + $CR, R_D$（20 分必考！）

**考題長咩樣？** 俾你一張細圖或各灰階出現次數，叫你計 Entropy $\hat{H}$、畫 Huffman 樹寫碼字、計 $L_{\text{avg}}, CR, R_D$，再問點解解碼唔需要分隔符。

::: example
**完整手算示範（A3 Q1 原題）**：
8-bit $4\times 8$ 圖（共 $32$ 像素，原大小 $b = 32\times 8 = 256$ bits）：
`10: 12個 (0.375)`、`60: 8個 (0.25)`、`120: 6個 (0.1875)`、`180: 4個 (0.125)`、`240: 2個 (0.0625)`。
1. **Entropy**（計數機用 $\log_2 x = \dfrac{\ln x}{\ln 2}$！）：
   $$\hat{H} = -\sum p_k \log_2 p_k = -(0.375\log_2 0.375 + 0.25\log_2 0.25 + \dots) = \mathbf{2.108\text{ bits/pixel}}$$
2. **畫 Huffman 樹（每次合併最細兩個節點；細標 `0`、大標 `1`）**：
   - 合併 `240(2)` (`0`) + `180(4)` (`1`) $\to A(6)$
   - 剩 `120(6), A(6), 60(8), 10(12)` $\to$ 合併 `120(6)` (`0`) + `A(6)` (`1`) $\to B(12)$
   - 剩 `60(8), 10(12), B(12)` $\to$ 合併 `60(8)` (`0`) + `10(12)` (`1`) $\to C(20)$
   - 合併 `B(12)` (`0`) + `C(20)` (`1`) $\to \text{Root}(32)$
   - 由 Root 讀落樹葉：`10 -> 11` (2b)、`60 -> 10` (2b)、`120 -> 00` (2b)、`180 -> 011` (3b)、`240 -> 010` (3b)。
3. **計指標**：
   - $L_{\text{avg}} = 0.375(2)+0.25(2)+0.1875(2)+0.125(3)+0.0625(3) = \mathbf{2.1875}$ bits/pixel（**檢查 $L_{\text{avg}} \ge \hat{H}$ ✓**）
   - 總 bits $b' = 32 \times 2.1875 = \mathbf{70}$ bits
   - $CR = \dfrac{256}{70} = \mathbf{3.657}$；$R_D = 1 - \dfrac{1}{3.657} = \mathbf{0.727}$。
:::

::: exam
- **點解唔需要分隔符？** "Huffman code is a **prefix-free (instantaneous, uniquely decodable) code**: every symbol is a **leaf node**, so **no codeword is a prefix of any other codeword**, allowing unique left-to-right decoding without separators."
- **Source Encoder 3 模塊**：**Mapper**（去 spatial redundancy，reversible）$\to$ **Quantizer**（去 irrelevant info，**irreversible**，故 Decoder 冇 Inverse Quantizer）$\to$ **Symbol Encoder**（去 coding redundancy，reversible）。
:::

---

## 套路 4（L8）：Delta Modulation (DM) 填表 + 兩種失真（20–30 分超易執！）

**考題長咩樣？** 俾你 $\alpha=1$、步長 $\zeta$、一串輸入 $f(0), f(1), \dots$，叫你填成張表，再問圖中兩段出現咩失真。

::: example
**完整填表示範（A3 Q3 原題：$\alpha=1, \zeta=8, \dot{f}(0)=5$）**：
規則：$\hat{f}(n) = \dot{f}(n-1)$（**切忌用 $f(n-1)$！**）；$e(n)=f(n)-\hat{f}(n)$；若 $e(n)>0$ 則 $\dot{e}=+8$ 否則 $-8$；$\dot{f}(n)=\hat{f}(n)+\dot{e}(n)$。

| $n$ | $f(n)$ | $\hat{f}(n)=\dot{f}(n-1)$ | $e(n)=f-\hat{f}$ | $\dot{e}(n)$ | $\dot{f}(n)=\hat{f}+\dot{e}$ | Error $f-\dot{f}$ |
|---:|---:|---:|---:|---:|---:|---:|
| 0 | 5 | - | - | - | **5** | 0 |
| 1 | 10 | 5 | $+5 > 0$ | $+8$ | **13** | $-3$ |
| 2 | 15 | 13 | $+2 > 0$ | $+8$ | **21** | $-6$ |
| 3 | 20 | 21 | $-1 \le 0$ | $-8$ | **13** | $+7$ |
| 4 | 25 | 13 | $+12 > 0$ | $+8$ | **21** | $+4$ |
:::

::: exam
- **Slope overload**（急升/急降區）：$f(n)$ changes faster than $\zeta$ per step, so $\dot{f}(n)$ lags behind. (**Cause: $\zeta$ is too small.**)
- **Granular noise**（平緩區）：$f(n)$ is nearly flat, yet the 1-bit quantizer only outputs $+\zeta$ or $-\zeta$ (no 0), causing oscillation around $f(n)$. (**Cause: $\zeta$ is too large.**)
:::

---

## 套路 5（L9）：非對稱 SE Binary 形態學網格 + 7 條必背公式（10–15 分）

**考題長咩樣？** 俾你一個 $5\times 5$ 或 $7\times 7$ 黑白網格 $A$ 同一個有 `x`（原點）嘅形狀 $B$，叫你畫 Erosion、Dilation、Opening、Closing。

::: example
**零基礎最唔易錯手計法（唔使手動反轉 $B$！）**：
設 $B = \{(0,0), (0,1)\}$（即「自己 + 右邊 1 格」），$A$ 其中一行係 `[0, 1, 1, 0, 1]`：
- **Erosion $A \ominus B$**：逐格檢查「自己同右邊係咪**全部都係 1**」$\Rightarrow$ 只有第 2 格滿足 $\Rightarrow$ `[0, 1, 0, 0, 0]`。
- **Dilation $A \oplus B$**：見到 $A$ 有 1，就**喺該格同右邊一格都蓋章寫 1** $\Rightarrow$ `[0, 1, 1, 1, 1]`（最尾個 1 嘅右邊出咗界）。
- **Opening $A \circ B = (A\ominus B)\oplus B$**：先做上面 Erosion 得 `[0, 1, 0, 0, 0]`，再做 Dilation 蓋章 $\Rightarrow$ `[0, 1, 1, 0, 0]`（尾端孤立單格 `1` 被切走！）。
- **Closing $A \bullet B = (A\oplus B)\ominus B$**：**記住出界嘅 1 唔好提早切走！** 做完 dilation `[0, 1, 1, 1, 1, (1出界)]` 再做 erosion $\Rightarrow$ `[0, 1, 1, 1, 1]`（中間個洞填滿咗！）。
:::

**7 條秒背公式（必考選擇/填空）**：
1. **Duality**：$(A\ominus B)^c = A^c \oplus \hat{B}$
2. **Opening** $(A\ominus B)\oplus B \subseteq A$（切幼橋、削細突起）；**Closing** $(A\oplus B)\ominus B \supseteq A$（填細縫、補細孔）；兩者皆 **idempotent**（重複做不變）。
3. **Hit-or-Miss**：$(A\ominus B_1)\cap(A^c\ominus B_2)$（偵測精確形狀）
4. **Boundary**：$\beta(A) = A - (A\ominus B)$
5. **Hole Filling**：$X_k = (X_{k-1}\oplus B)\cap I^c$（喺背景洞 $I^c$ 膨脹）；**Connected Components**：$X_k = (X_{k-1}\oplus B)\cap I$（喺前景 $I$ 膨脹）。
6. **Grayscale Flat Erosion = Min filter**；**Flat Dilation = Max filter**；**Gradient** $= (f\oplus b) - (f\ominus b)$。
7. **Top-Hat** $= f - (f\circ b)$（暗底抽**亮**物 / 校正不均勻光照）；**Bottom-Hat** $= (f\bullet b) - f$（亮底抽**暗**物）。

---

## 套路 6（L10）：Otsu 證明與手計 + Canny 4 步 + Normalized Cut（15–20 分）

::: example
**Otsu 完整示範（證明 + 手計一次搞掂！）**：
1. **3 行必考證明（A3 Q4(b)）**：
   已知 $P_1 + P_2 = 1$ 及 $m_G = P_1 m_1 + P_2 m_2$：
   - $m_1 - m_G = (1-P_1)m_1 - P_2 m_2 = P_2(m_1 - m_2)$
   - $m_2 - m_G = (1-P_2)m_2 - P_1 m_1 = P_1(m_2 - m_1)$
   - 代入 $\sigma_B^2 = P_1(m_1-m_G)^2 + P_2(m_2-m_G)^2 = P_1 P_2(m_1-m_2)^2(P_2+P_1) = \mathbf{P_1 P_2(m_1 - m_2)^2}$。
2. **2-bit 影像手計**：設 $p_0=0.4, p_1=0.1, p_2=0.2, p_3=0.3$。
   - Global mean：$m_G = 0(0.4)+1(0.1)+2(0.2)+3(0.3) = \mathbf{1.4}$。
   - 用快公式 $\sigma_B^2(k) = \dfrac{[m_G P_1(k) - m(k)]^2}{P_1(k)[1 - P_1(k)]}$：
     - $k=0$：$P_1=0.4,\ m(0)=0 \Rightarrow \frac{(0.56-0)^2}{0.4\times 0.6} = 1.307$
     - $k=1$：$P_1=0.5,\ m(1)=0.1 \Rightarrow \frac{(0.70-0.1)^2}{0.5\times 0.5} = \mathbf{1.440}$（**最大 $\Rightarrow k^* = 1$**！）
     - $k=2$：$P_1=0.7,\ m(2)=0.5 \Rightarrow \frac{(0.98-0.5)^2}{0.7\times 0.3} = 1.097$
   - 若多個 $k$ 並列最大，取平均值！Separability $\eta^* = \sigma_B^2(k^*)/\sigma_G^2$。
:::

- **Canny 4 步（必背英文）**：(1) **Gaussian smoothing** $\to$ (2) **Gradient magnitude & angle** $\to$ (3) **Nonmaxima suppression (NMS)**（削成單像素幼邊）$\to$ (4) **Hysteresis double thresholding** ($T_H, T_L$：弱邊必須 8-connected 到強邊先保留）。
- **Quadtree Split & Merge**：任何 $Q(R_i)=\text{FALSE}$ 就一分為四；再將相鄰且 $Q(R_j\cup R_k)=\text{TRUE}$ 合併。
- **Min-Cut vs Normalized Cut ($Ncut$)**：Min-cut 偏向切走**細小孤立節點（favors cutting small sets of isolated nodes）**；$Ncut(A,B) = \frac{\operatorname{cut}}{\operatorname{Assoc}(A,V)} + \frac{\operatorname{cut}}{\operatorname{Assoc}(B,V)}$ 用分母懲罰細孤立點。

---

## 套路 7（L7）：RGB → HSI 手計 + 色彩三大鐵律（10 分送分題）

$$I = \frac{R+G+B}{3},\qquad S = 1 - \frac{3\min(R,G,B)}{R+G+B},\qquad \theta = \arccos\frac{\frac{1}{2}[(R-G)+(R-B)]}{\sqrt{(R-G)^2+(R-B)(G-B)}}$$

::: example
**完整手算示範（A2 Q4(1) 原題，含 $B>G$ 陷阱！）**：
像素 $(R, G, B) = (60, 60, 180)$：
- $I = (60+60+180)/3 = \mathbf{100}$
- $S = 1 - \dfrac{3\times 60}{300} = \mathbf{0.4}$
- $\cos\theta = \dfrac{0.5[(60-60)+(60-180)]}{\sqrt{0 + (-120)(-120)}} = \dfrac{-60}{120} = -0.5 \Rightarrow \theta = 120^\circ$（計數機用 **DEG 模式**！）
- **必檢 $B > G$**：因為 $180 > 60$，所以 $H = 360^\circ - 120^\circ = \mathbf{240^\circ}$！（若 $R=G=B$ 灰階則 $H=0, S=0$。）
- **若 $(R,G,B)$ 同乘 $0.5$**：**$H, S$ 不變**（常數約掉），**$I$ 減半變 $50$**！
:::

- **色彩處理三句滿分**：HE 只做 **HSI 嘅 $I$**（分開做 RGB 會色偏）；HSI 分割用 **$H, S$**（唔用 $I$）；單通道雜訊喺 **RGB** 去（轉 HSI 會擴散去三通道）。

---

## 套路 8（L11–L12）：配準 MI + GLCM 手計 + PCA MSE + SIFT（10–15 分）

- **L11 配準**：3D Rigid = **6 DOF**；3D Affine = **12 DOF（最少 4 對點）**；2D Affine = **6 DOF（最少 3 對點）**；Shearing 保平行線、唔保長度角度。
  - **SSD**（Min，怕 outlier）、**SAD**（Min，抗 outlier）、**CC**（Max，線性關係）、**Mutual Information $MI = h(u)+h(v)-h(u,v)$**（Max，**Multi-modal CT-MRI 首選**，對齊時 joint entropy 最小！）。
- **L12 區域與紋理**：**Circularity** $= \frac{4\pi A}{p^2}$（圓 $=1$）；**Euler Number** $E = C - H$（連通數 $-$ 孔洞數）。
  - Histogram 紋理缺點：**no spatial relationship information** $\Rightarrow$ 用 **GLCM**！

::: example
**GLCM 10 秒手計示範**：
設 $2\times 3$ 圖 $\begin{bmatrix} 0 & 1 & 1 \\ 1 & 0 & 1 \end{bmatrix}$，位置算子 $Q =$「右邊緊鄰一格」。
逐行讀出所有「左 $\to$ 右」像素對：Row 1 有 `(0,1), (1,1)`；Row 2 有 `(1,0), (0,1)`（共 4 對）。
所以 $2\times 2$ GLCM 為：$g_{00}=0,\ g_{01}=2,\ g_{10}=1,\ g_{11}=1$；歸一化除以 4 得 $p_{01}=0.5, p_{10}=0.25, p_{11}=0.25$！
:::

- **PCA 重建誤差**：協方差特徵值 $\lambda = [12, 5, 2, 1]$，降維到 $k=2$ $\Rightarrow$ **$\text{MSE} = \lambda_3 + \lambda_4 = 2 + 1 = 3$**，保留方差 $= (12+5)/20 = 85\%$。
- **SIFT 4 步數字**：DoG 比較 **26 個鄰居** $\to$ 剔除 $|D(\hat{\mathbf{x}})|<0.03$ 同 Hessian 邊緣 $r>10$ $\to$ 主方向（旋轉不變）$\to$ **$4\times 4\times 8 = 128$-D** 描述子。

---

## 套路 9（L13）：Min-Distance 邊界 + Perceptron + CNN 尺寸（10 分送分題）

::: example
**完整手算示範（L13 講義原題）**：
1. **Minimum-Distance 決策邊界**：已知 $\mathbf{m}_1 = [4, 2]^T,\ \mathbf{m}_2 = [2, 0]^T$。
   - $d_1(\mathbf{x}) = \mathbf{x}^T\mathbf{m}_1 - \frac{1}{2}\|\mathbf{m}_1\|^2 = 4x_1 + 2x_2 - 10$
   - $d_2(\mathbf{x}) = 2x_1 - 2$
   - 邊界 $d_1 - d_2 = 0 \Rightarrow \mathbf{2x_1 + 2x_2 - 8 = 0}$（代測試點 $>0$ 屬 $c_1$，else $c_2$）。
2. **Perceptron 更新（$\alpha=1,\ \mathbf{w}(1)=[0,0,0]^T$）**：$\mathbf{y}_1=[3,3,1]^T \in c_1$，$\mathbf{y}_2=[1,1,1]^T \in c_2$。
   - $k=1$: $\mathbf{w}^T\mathbf{y}_1 = 0 \le 0$（$c_1$ 錯分 $\Rightarrow$ 加！）$\mathbf{w}(2) = [3,3,1]^T$。
   - $k=2$: $\mathbf{w}^T\mathbf{y}_2 = 7 \ge 0$（$c_2$ 錯分 $\Rightarrow$ 減！）$\mathbf{w}(3) = [3,3,1]^T - [1,1,1]^T = [2,2,0]^T$。
   - 單層 Perceptron 只能分線性可分數據，**解決唔到 XOR**（要 MLP + 非線性激活）。
3. **CNN 輸出尺寸**：輸入 $32\times 32$，經 $5\times 5$ Conv（$P=0, S=1$）$\Rightarrow O = \lfloor\frac{32-5+0}{1}\rfloor+1 = \mathbf{28}$；再經 $2\times 2$ Max-Pool（stride 2）$\Rightarrow \mathbf{14\times 14}$。
   - Pooling 給 **translational invariance**；防 Overfitting 靠 **Data Augmentation + Dropout**。
:::

---

## 套路 10（L3）：Histogram Equalization & Specification（15–20 分期中常客）

::: example
**離散 HE + 連續 Specification 兩大模板**：
1. **Discrete HE**（3-bit, $L-1=7$, $MN=100$）：逐列計 $p_k = n_k / MN \to \text{CDF} \to s_k = \operatorname{round}(7\times \text{CDF}) \to$ **把 map 去同一個 $s_k$ 嘅 $n_k$ 加埋**！（HE 唔係永遠好：*may amplify background noise / wash out details*。）
2. **Continuous Specification（2022 Q2 / A2 P1）**：
   - 若給目標 CDF $G(z) = z^2 / 49$，先計 $s_k = \text{CDF}(r_k)$，反解 $z_k^* = G^{-1}(s_k) = 7\sqrt{s_k}$，最後一步先 `round`！
   - 若給 PDF $p_r(r), p_z(z)$：$s = (L-1)\int_0^r p_r(w)\,dw$，$G(z) = (L-1)\int_0^z p_z(t)\,dt$，令 $G(z)=s$ 反解 $z = G^{-1}(s)$！
- **認增強變換**：太暗（Fourier 頻譜）$\to$ **Log 或 $\gamma < 1$**；太光/泛白（washed-out）$\to$ **$\gamma > 1$**。
:::

---

## 套路 11（L2 & L4）：4/8/m-path + Convolution 180° + Laplacian

- **距離與路徑（L2）**：$D_4 = |x-u|+|y-v|$，$D_8 = \max(|x-u|, |y-v|)$，Path length = **步數（點數 $-1$）**。**m-path 鐵律**：只有當兩個對角點嘅**共同 4-鄰居都唔屬於 $V$** 時，先准斜行！
- **Correlation vs Convolution（L4）**：Convolution 先將 $3\times 3$ kernel **上下左右反轉（rotate 180°）** 再逐格乘加；Separable 加速比 $= \dfrac{mn}{m+n}$；Laplacian 中心係負（$-4$ 或 $-8$）$\Rightarrow g = f - \nabla^2 f$。

---

## 套路 12（L5）：4-point DFT 快捷式 + 睇圖認 Filter 速查表

::: example
**4-point DFT 10 秒心算（2022 Q4(3) 原題）**：$f = [3, 2, 5, 7]$：
- $F(0) = f_0+f_1+f_2+f_3 = 3+2+5+7 = \mathbf{17}$
- $F(1) = (f_0-f_2) - j(f_1-f_3) = (3-5) - j(2-7) = \mathbf{-2 + 5j}$
- $F(2) = f_0-f_1+f_2-f_3 = 3-2+5-7 = \mathbf{-1}$
- $F(3) = F^*(1) = \mathbf{-2 - 5j}$
:::

- **睇圖認題速查表（直接背！）**：
  - **Phase Swap**（張 A 嘅 Magnitude 配張 B 嘅 Phase）$\Rightarrow$ 重建圖睇落似 **B（用咗佢 Phase 嗰張！）**。
  - **ILPF / IHPF**：有明顯波紋（**ringing**）；**GLPF / GHPF**：完全冇 ringing；**BLPF**：喺 $D=D_0$ 時 $H = 0.5$，$n$ 愈大愈似 Ideal。
  - **$D_0$ 愈細**：Lowpass 愈模糊；Highpass 保留愈多中低頻（愈似原圖邊緣）。

---

## 🎯 讀完即做：4 題 5 分鐘自我驗收（全部啱 = 已達 60% 門檻！）

1. **Q1 (L6)**：像素窗口有 8 個 `4` 同 1 個 `0`（pepper），用 $Q=+1$ 定 $Q=-1$ 嘅 Contraharmonic 去走粒 `0`？
::: answer 驗收答案 Q1
**$Q = +1$**（P 對 P：Positive $Q$ removes Pepper！用 $Q=-1$ 會令輸出變 0 擴大黑斑）。
:::

2. **Q2 (L7)**：$(R,G,B)=(60,60,180)$ 算出 $\theta=120^\circ$，咁 $H$ 係幾多？若 RGB 全部乘 2，$S$ 會點變？
::: answer 驗收答案 Q2
因 $B=180 > G=60$，所以 $H = 360^\circ - 120^\circ = \mathbf{240^\circ}$。RGB 全部乘 2 後，**$S$ 不變**（只係 $I$ 變 2 倍）。
:::

3. **Q3 (L8 & L10)**：Delta Modulation 平緩區上下震盪叫咩失真？Min-cut 點解唔好用、要改用 Normalized Cut？
::: answer 驗收答案 Q3
- DM 平緩區震盪：**Granular noise**（cause: $\zeta$ too large）。
- Min-cut 缺點：**favors cutting small sets of isolated nodes**；$Ncut$ 透過除以 $\operatorname{Assoc}(A,V)$ 懲罰細孤立點。
:::

4. **Q4 (L11–13)**：CT 配準 MRI 揀咩 objective function？4D PCA 特徵值 `[10, 6, 3, 1]` 降到 2D 嘅 MSE 係幾多？$28\times 28$ 經 $3\times 3$ Conv ($P=0,S=1$) 輸出幾大？
::: answer 驗收答案 Q4
- CT-MRI（multi-modal）：**Mutual Information (MI)**。
- PCA MSE $= 3 + 1 = \mathbf{4}$。
- CNN Conv 輸出 $= (28-3+0)/1 + 1 = \mathbf{26\times 26}$。
:::
