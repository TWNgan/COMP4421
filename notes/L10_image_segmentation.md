# Lecture 10: Image Segmentation（影像分割）

> **考試權重：極高（A3 Q4(a) 15分 Region Splitting & Merging + Quadtree；A3 Q4(b) 5分 Otsu $\sigma_B^2$ 推導；A3 Q5 20分 Otsu 演算法！）**
> 必考四大板塊：① Edge Detection（1st vs 2nd derivative 特性、Sobel/Prewitt、**Canny 四步 + Nonmaxima Suppression + Hysteresis Double Thresholding**）；② **Otsu's Method**（推導 $\sigma_B^2 = P_1 P_2 (m_1 - m_2)^2$、手計 $\sigma_B^2(k)$ 與 $\eta^*$、Basic Global Thresholding 迭代）；③ **Region Splitting & Merging (Quadtree)** 與 Region Growing；④ **K-Means Clustering** 與 **Graph Cuts (Min-cut 缺點 vs Normalized Cut $Ncut$)**。

---

## 1. Fundamentals of Segmentation（分割基礎）

將整幅影像區域 $R$ 分割成 $n$ 個子區域 $R_1, R_2, \dots, R_n$，必須滿足 **5 個條件**：
1. $\bigcup_{i=1}^{n} R_i = R$（覆蓋全圖，唔可以漏低像素）
2. 每個 $R_i$ 都係 **connected set**（連通區域）
3. $R_i \cap R_j = \emptyset$ for all $i \neq j$（互不相交）
4. $Q(R_i) = \text{TRUE}$ for all $i$（每個子區域內部滿足一致性謂詞 $Q$）
5. $Q(R_i \cup R_j) = \text{FALSE}$ for any **adjacent** regions $R_i, R_j$（相鄰區域合併後唔再滿足一致性，保證已極大合併）

**兩大基本思路**：
- **Discontinuity（不連續性）** $\rightarrow$ **Edge-based algorithms**（搵灰階突變邊界）
- **Similarity（相似性）** $\rightarrow$ **Region-based algorithms**（將相似像素聚埋一齊，如 Thresholding、Region Growing、Splitting & Merging、K-Means、Graph Cuts）

---

## 2. Point, Line, and Edge Detection（點、線、邊緣偵測）

### A. 1st-Order vs. 2nd-Order Derivatives（必背 4 大差異！）
- **1st-order central difference**：$\dfrac{\partial f}{\partial x} = \dfrac{f(x+1) - f(x-1)}{2}$（比 forward/backward 誤差更低）
- **2nd-order central difference**：$\dfrac{\partial^2 f}{\partial x^2} = f(x+1) - 2f(x) + f(x-1)$

| 比較項目 | 1st-Order Derivative（Gradient / Sobel） | 2nd-Order Derivative（Laplacian） |
|---|---|---|
| **Edge 粗幼** | **Produce thicker edges**（喺 ramp 邊緣整個斜坡都非零） | 喺 ramp/step 邊緣產生 **double-edge response**（一正一負，中間 **zero-crossing** 精準定位邊緣） |
| **細微細節 & 雜訊** | 反應較溫和 | **Stronger response to fine detail**（isolated points、thin lines）同 **extremely sensitive to noise** |
| **邊緣方向判別** | 由梯度方向得知 | **Sign of 2nd derivative** 可判別轉變方向（由暗入光係正、由光入暗係負） |

- **Isolated point detection**：用 8-neighbor Laplacian kernel $[-1,-1,-1; -1,8,-1; -1,-1,-1]$，若 $|R(x,y)| \ge T$ 則為孤立點（係數總和為 0，平滑區響應為 0）。
- **Line detection**：Laplacian 係 isotropic（無方向性）；若要偵測特定方向（Horizontal / Vertical / $+45^\circ$ / $-45^\circ$）嘅線，將目標方向嘅權重設為 $+2$、其餘設為 $-1$（總和仍為 0）。
- **Three Edge Models**：**Step edge**（階躍，理想突變）、**Ramp edge**（斜坡，真實影像最常見）、**Roof edge**（屋頂，細線經過背景）。
- **Gradient**：$\nabla f = [g_x, g_y]^T$，大小 $M(x,y) = \sqrt{g_x^2 + g_y^2} \approx |g_x| + |g_y|$，方向 $\alpha(x,y) = \arctan(g_y / g_x)$。
  - **必考**：Edge 嘅方向同 Gradient vector **互相垂直（orthogonal）**！Gradient vector 又叫 **edge normal**。
  - 因為微分對雜訊極度敏感，實際 Edge detection 必經 3 步：**(1) Smoothing for noise reduction $\to$ (2) Detection of edge points $\to$ (3) Edge localization**。

### B. The Canny Edge Detector（超常考！）

**三個設計目標（Three Basic Objectives）**：
1. **Low error rate**：搵齊所有真邊緣，冇假邊緣（no spurious responses）。
2. **Well localized**：偵測到嘅邊緣點盡量貼近真實邊緣中心。
3. **Single edge point response**：每條真邊緣只返回單一像素闊度（最少局部極大值）。

**Canny 四大步驟（必背！）**：
1. **Gaussian Smoothing**：用 Gaussian filter 平滑輸入影像 $f_s = G_\sigma \star f$ 去噪。
2. **Gradient Magnitude & Angle**：計出 $\|\nabla f_s\|$ 同角度 $\alpha(x,y)$。
3. **Nonmaxima Suppression (NMS)**（令粗邊緣變幼成 1-pixel 單線！）：
   - 將角度 $\alpha(x,y)$ 量化到最接近嘅 4 個基本方向之一（Horizontal, $-45^\circ$, Vertical, $+45^\circ$）。
   - 沿住該法線方向比較 $(x,y)$ 同前後兩個鄰居嘅梯度大小：如果 $(x,y)$ **唔係最大**（細過任何一邊鄰居），就壓成 `0`；否則保留原值 $K$。
4. **Hysteresis (Double) Thresholding & Connectivity Analysis**：
   - 用兩個門檻：低門檻 $T_L$ 同高門檻 $T_H$（通常比例 $T_L : T_H \approx 1:2$ 至 $1:3$）。
   - **Strong edge pixels**：$g_N \ge T_H$（必然保留）。
   - **Weak edge pixels**：$T_L \le g_N < T_H$（**只有當佢透過 8-connectivity 連通到任何一個 strong edge pixel 時先保留**，否則當雜訊刪除！）。
   - **低於 $T_L$**：直接刪除。

::: exam
"The Canny edge detector consists of four steps: (1) **Gaussian smoothing** to suppress noise; (2) computing **gradient magnitude and direction**; (3) **nonmaxima suppression** along the quantized gradient direction to thin edges to single-pixel width; and (4) **hysteresis (double) thresholding** using $T_H$ and $T_L$ with connectivity analysis to preserve weak edge pixels only if they are connected to strong edge pixels, thereby reducing false edges while keeping edge continuity."
:::

---

## 3. Thresholding & Otsu's Method（門檻分割與大津法 — A3 Q4(b) & Q5 必考！）

影響 Histogram 谷底清晰度嘅 5 個因素：峰值間距、雜訊、前景與背景相對面積（前景太細時直方圖睇唔到雙峰，即使用平滑都會令細前景被抹走而失敗！）、光照均勻度、反射率均勻度。

### A. Basic Global Thresholding（迭代法）
1. 揀一個初始估計值 $T$。
2. 用 $T$ 將像素分成兩組 $G_1$（$> T$）同 $G_2$（$\le T$）。
3. 計兩組嘅平均灰階值 $m_1$ 同 $m_2$。
4. 更新門檻：$T_{\text{new}} = \dfrac{1}{2}(m_1 + m_2)$。
5. 重複步驟 2–4，直到 $|T_{\text{new}} - T| < \Delta T$ 收斂。

### B. Optimum Global Thresholding: Otsu's Method（必背公式 + 推導！）
**核心理念**：揀出門檻 $k^*$ 去**最大化 Between-class variance（類間方差）$\sigma_B^2(k)$**（等價於最大化可分性指標 $\eta(k) = \sigma_B^2(k) / \sigma_G^2$，因為 $\sigma_G^2$ 係常數）。

設 normalized histogram 為 $p_i = n_i / (MN)$，用 $k$ 分成兩類 $C_1 = [0, k]$ 同 $C_2 = [k+1, L-1]$：
- **Cumulative probability（累積機率）**：
  $$P_1(k) = \sum_{i=0}^{k} p_i, \qquad P_2(k) = 1 - P_1(k) = \sum_{i=k+1}^{L-1} p_i$$
- **Cumulative mean up to $k$** & **Global mean**：
  $$m(k) = \sum_{i=0}^{k} i\, p_i, \qquad m_G = \sum_{i=0}^{L-1} i\, p_i$$
- **Class means（兩類各自平均）**：
  $$m_1(k) = \frac{m(k)}{P_1(k)}, \qquad m_2(k) = \frac{m_G - m(k)}{P_2(k)}$$
  且必然滿足 $P_1 m_1 + P_2 m_2 = m_G$ 及 $P_1 + P_2 = 1$。
- **Between-class variance（兩條等價公式，手計用第二條最快！）**：
  $$\sigma_B^2(k) = P_1(m_1 - m_G)^2 + P_2(m_2 - m_G)^2 = P_1 P_2 (m_1 - m_2)^2 = \frac{[m_G P_1(k) - m(k)]^2}{P_1(k)[1 - P_1(k)]}$$
- **最佳門檻 $k^*$**：對所有 $0 < P_1(k) < 1$ 嘅整數 $k$ 計 $\sigma_B^2(k)$，揀最大嗰個；**如果有多個 $k$ 並列最大，取佢哋嘅平均值**！
- **Separability measure（可分性指標）**：$\eta^* = \dfrac{\sigma_B^2(k^*)}{\sigma_G^2} \in [0, 1]$，愈接近 1 代表兩類愈容易分開。

::: example
**A3 Q4(b) 原題滿分推導**：證明 $P_1(m_1 - m_G)^2 + P_2(m_2 - m_G)^2 = P_1 P_2 (m_1 - m_2)^2$。
- 已知 $P_1 + P_2 = 1$ 及 $m_G = P_1 m_1 + P_2 m_2$。
- $m_1 - m_G = (1 - P_1)m_1 - P_2 m_2 = P_2(m_1 - m_2)$
- $m_2 - m_G = (1 - P_2)m_2 - P_1 m_1 = P_1(m_2 - m_1)$
- 代入原式：
  $$\sigma_B^2 = P_1 [P_2(m_1 - m_2)]^2 + P_2 [P_1(m_2 - m_1)]^2 = P_1 P_2 (m_1 - m_2)^2 (P_2 + P_1) = P_1 P_2 (m_1 - m_2)^2$$
:::

### C. Multiple & Variable Thresholding
- **Multiple Otsu ($K$ classes)**：搵 $K-1$ 個門檻最大化 $\sigma_B^2 = \sum_{j=1}^{K} P_j (m_j - m_G)^2$。
- **Variable / Dynamic Thresholding**（解決**不均勻光照 / spot or sinusoidal shading**，令 global Otsu 失效時用！）：
  1. **Local image properties**：用每個像素鄰域 $S_{xy}$ 嘅局部標準差 $\sigma_{xy}$ 同局部均值 $m_{xy}$ 定門檻：$T_{xy} = a \sigma_{xy} + b m_{xy}$（或 $b m_G$）。
  2. **Moving Averages（滑動平均）**：沿掃描線（scan lines，蛇形掃描減少偏差）計最近 $n$ 個像素嘅移動平均 $m(k+1) = m(k) + \dfrac{1}{n}(z_{k+1} - z_{k-n})$，令 $T_{xy} = c \cdot m_{xy}$（例如文字掃描去陰影極快又準！）。

---

## 4. Region-Based Segmentation（區域分割四法）

### A. Region Growing（區域生長）
由一組種子點（seed array $S(x,y)$）開始，逐步將滿足一致性謂詞 $Q$（例如灰階差小於門檻）且 **8-connected** 嘅鄰近像素併入區域，最後為每個連通分量編上不同標籤。

### B. Region Splitting and Merging（區域分裂與合併 — A3 Q4(a) 必考 Quadtree！）
1. **Split（由上而下）**：對任何滿足 $Q(R_i) = \text{FALSE}$（即區域內唔係全部像素一致）嘅區域，**一分為四（four disjoint quadrants）**，形成一棵 **Quadtree（四叉樹）**，直到所有葉節點都滿足 $Q(R_i) = \text{TRUE}$（或達到最小區塊大小限制）。
2. **Merge（合併）**：當唔可以再分裂時，將任何**相鄰（adjacent）**且滿足 $Q(R_j \cup R_k) = \text{TRUE}$ 嘅區域合併。
3. **Stop**：當再冇任何相鄰區域可以合併時停止。

### C. K-Means Clustering（K 均值聚類）
- **目標函數（NP-hard）**：將樣本點 $\mathbf{z}$ 分成 $k$ 個群 $C_1, \dots, C_k$（質心 $\mathbf{m}_i$），最小化群內平方誤差總和：
  $$J = \sum_{i=1}^{k} \sum_{\mathbf{z} \in C_i} \|\mathbf{z} - \mathbf{m}_i\|^2$$
- **迭代演算法（Heuristic）**：
  1. 隨機初始化 $k$ 個聚類中心（centroids）。
  2. **Assign**：將每個數據點分配給距離最近嘅中心。
  3. **Update**：重新計算每個群內所有點嘅平均值作為新中心。
  4. 重複步驟 2–3 直到中心唔再變化（收斂）。

### D. Graph Cuts & Normalized Cut（圖割分割）
將影像視為無向加權圖 $G = (V, E)$：每個 pixel 係節點 $V$，邊權重 $w(i, j)$ 度量像素間嘅相似度（例如 $w(i,j) = \dfrac{1}{|I(n_i) - I(n_j)| + c}$，或結合強度與空間距離嘅高斯權重 $e^{-\|I_i - I_j\|^2 / \sigma_I^2} \cdot e^{-\text{dist}(i,j)^2 / \sigma_d^2}$）。
- **Cut cost**：將 $V$ 切成 $A, B$ 兩部分所需剪斷嘅邊權重總和：$\operatorname{cut}(A, B) = \sum_{u\in A, v\in B} w(u, v)$。
- **Minimum Cut 嘅致命缺點（必考！）**：**Favors cutting small sets of isolated nodes**（偏向切走邊角上得一兩粒孤立節點，因為只剪好少邊，cut 值好細，造成無意義分割！）。
- **Normalized Cut ($Ncut$) 解決方案（Shi & Malik, 2000）**：將 cut cost 除以該子圖連接到全圖嘅總邊權重 $\operatorname{Assoc}(A, V)$：
  $$\operatorname{Ncut}(A, B) = \frac{\operatorname{cut}(A, B)}{\operatorname{Assoc}(A, V)} + \frac{\operatorname{cut}(A, B)}{\operatorname{Assoc}(B, V)}$$
  - 如果切走一粒孤立點，$\operatorname{Assoc}(A, V)$ 好細，令第一項變到好大，所以 $Ncut$ **唔會再偏向孤立小點**！
  - 最小化 $Ncut$ 係 **NP-complete**，實務上透過 **generalized eigenvalue problem** 求近似解。
- （註：Intelligent Scissors 互動式分割係喺圖上用 **Dijkstra's algorithm** 搵起點到終點嘅 shortest path。）

---

## 自我檢查清單（L10）
- [ ] 可以背出 1st-order vs 2nd-order derivative 嘅 4 大差異
- [ ] 可以默寫 Canny Edge Detector 嘅 4 個步驟（尤其 NMS 同 Hysteresis Double Thresholding）
- [ ] 可以完整推導 Otsu $\sigma_B^2 = P_1 P_2 (m_1 - m_2)^2$ 並手計 $\sigma_B^2(k)$ 與 $\eta^*$
- [ ] 可以手畫 Region Splitting & Merging 嘅 Quadtree，並知道點樣做 Merge
- [ ] 識講 Min-Cut 嘅缺點（favors small isolated nodes）同點解 Normalized Cut ($Ncut$) 可以解決
