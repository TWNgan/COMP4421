# 🔥 3 小時零基礎保底 60% 速成手冊（180 分鐘極限通關）

> **適用對象**：完全唔熟 COMP4421、只剩 3 小時溫書嘅聰明學生。
> **核心策略**：COMP4421 閉卷試超過 **70% 分數** 來自以下 **10 條固定套路嘅機械式計算題 + 標準英文短答**。你**唔需要**理解背後推導故事，只要每個套路「睇 1 次步驟 → 計 1 題操練 → 背 1 句英文」，3 小時後就可以穩拎 **60%–75%**！

---

## ⏱️ 180 分鐘時間分配總覽

| 時段 | 內容 | 預計考場佔分 | 完成即打勾 |
|---|---|---:|---|
| **0:00 – 0:35** (35m) | **套路 1–2**：L6 雜訊濾波器 + Inverse / Wiener | ~15–20% | - [ ] Block 1 完成 |
| **0:35 – 1:10** (35m) | **套路 3–4**：L8 Entropy / Huffman + Delta Modulation | ~15–20% | - [ ] Block 2 完成 |
| **1:10 – 1:40** (30m) | **套路 5–6**：L9 形態學 + L10 Otsu / Canny / Ncut | ~15–20% | - [ ] Block 3 完成 |
| **1:40 – 2:10** (30m) | **套路 7–9**：L7 RGB→HSI + L11–L13 必背公式 | ~15% | - [ ] Block 4 完成 |
| **2:10 – 2:35** (25m) | **套路 10**：L3–L5 高頻期中題（HE / Conv / 4-pt DFT） | ~15% | - [ ] Block 5 完成 |
| **2:35 – 3:00** (25m) | **鎖分衝刺**：混合測驗 15 題 + 英文金句 + 白紙默寫公式 | 保底鎖定 | - [ ] Block 6 完成 |

---

## Block 1 (0:00–0:35)：L6 影像復原（必考大題！）

### 套路 1：3×3 雜訊濾波器手計 + 揀 Filter 鐵律
給你一個 $3\times 3$ 數字窗口（$mn = 9$），直接代公式：
1. **Harmonic Mean**：$\hat{f} = \dfrac{9}{\sum \frac{1}{g}}$（**去 Salt，遇 Pepper(0) 必死**）。
2. **Geometric Mean**：$\hat{f} = \left(\prod g\right)^{1/9}$（**去 Salt，遇 0 必變 0**；所以 1-pixel 白線喺黑底上會**成條消失**！）。
3. **Contraharmonic Mean**：$\hat{f} = \dfrac{\sum g^{Q+1}}{\sum g^Q}$
   - **秒記「P 對 P」**：**P**ositive $Q > 0$ 去 **P**epper；Negative $Q < 0$ 去 Salt；$Q=0$ 係 Arithmetic；$Q=-1$ 係 Harmonic。**唔可以同時去 Salt & Pepper！**
4. **Mixed Salt-and-Pepper 必選**：**Median Filter**（排序取中間值）。
5. **Alpha-Trimmed Mean ($d=4$)**：將 9 個數由細到大排序 $\to$ 刪最細 $d/2=2$ 個同最大 $2$ 個 $\to$ 餘下 5 個取平均（適合 **S&P + Gaussian 混合**）。
6. **Adaptive Median Trace（背熟兩層判斷！）**：
   - **Level A**：$z_{\min} < z_{\text{med}} < z_{\max}$？**Pass** $\to$ 去 Level B；**Fail** $\to$ 放大窗口（如 $3\times 3 \to 5\times 5$）重試，到上限仍 Fail 則輸出 $z_{\text{med}}$。
   - **Level B**：$z_{\min} < z_{xy} < z_{\max}$？**True** $\to$ 輸出原中心值 $z_{xy}$；**False** $\to$ 輸出 $z_{\text{med}}$。
7. **Periodic (sinusoidal) noise**：Centered 2D DFT $\to$ locate symmetric **conjugate impulse pairs** $\to$ **Notch Reject Filter** (keep phase) $\to$ IDFT。

### 套路 2：$G = HF + N$、Inverse 雜訊爆炸 & Wiener Filter
- **功率譜推導（背 2 行就滿分！）**：因 $E[FN^*] = 0$（影像與雜訊無關），交叉項為 0：
  $$S_g = E[(HF+N)(HF+N)^*] = |H|^2 S_f + S_n$$
- **Direct Inverse Filter**：$\hat{F} = \dfrac{G}{H} = F + \dfrac{N}{H}$ $\Rightarrow$ 雜訊功率 $= \dfrac{S_n}{|H|^2}$。當 $|H| \to 0$ 時雜訊功率 $\to \infty$ 淹沒原圖；$H=0$ 時 **undefined**。
- **Wiener (MMSE) Filter**：
  $$\hat{F} = \left[\frac{H^*}{|H|^2 + S_n/S_f}\right] G \approx \left[\frac{H^*}{|H|^2 + K}\right] G$$
  - $S_n = 0$（無雜訊）$\Rightarrow$ 退化為 **Direct Inverse Filter**；$H=0$ 時分母為 $K \neq 0$，**唔會除以零**。

::: tip
**Block 1 實戰檢查**：去「計數操練」即刻做 1 題 **L6 Restoration** + 1 題 **L6 Wiener/Inv**（10 分鐘內搞掂！）。
:::

---

## Block 2 (0:35–1:10)：L8 影像壓縮（A3 佔 50 分！）

### 套路 3：Entropy + Huffman Coding + $CR, R_D$
1. **Entropy**（計數機用 $\log_2 p = \dfrac{\ln p}{\ln 2}$！）：
   $$\hat{H} = -\sum p_k \log_2 p_k \quad (\text{bits/pixel})$$
2. **Huffman Tree**：每次將**頻率最細嘅兩個節點**合併（按題目要求左標 `0` 右標 `1`），重複至剩 1 粒根。
3. **四個必計數值**：
   - $L_{\text{avg}} = \sum p_k l_k$（**必檢查 $L_{\text{avg}} \ge \hat{H}$**，細過即計錯！）
   - 總 bits $b' = MN \times L_{\text{avg}}$；原圖 bits $b = MN \times 8$（若 8-bit）
   - Compression Ratio $CR = \dfrac{b}{b'}$；Redundancy $R_D = 1 - \dfrac{1}{CR}$
4. **必考英文解釋**：*"Huffman code is a **prefix-free (instantaneous, uniquely decodable) code**: every symbol is a leaf node, so **no codeword is a prefix of another**, allowing left-to-right decoding without separators."*
5. **Source Encoder 三步**：**Mapper**（Spatial redundancy，Reversible）$\to$ **Quantizer**（Irrelevant info，**Irreversible**，所以 Decoder 冇 Inverse Quantizer！）$\to$ **Symbol Encoder**（Coding redundancy，Reversible）。

### 套路 4：Delta Modulation (DM) 表格 + 兩種失真
每一步（$n = 1, 2, \dots$，設 $\alpha = 1$）：
1. 預測：$\hat{f}(n) = \dot{f}(n-1)$（**注意係用上一格重建值 $\dot{f}$，唔係 $f$！**）
2. 誤差：$e(n) = f(n) - \hat{f}(n)$
3. 量化：$\dot{e}(n) = +\zeta$（若 $e(n) > 0$），否則 $-\zeta$（包括 $e=0$！）
4. 重建：$\dot{f}(n) = \hat{f}(n) + \dot{e}(n)$；最終誤差 $= f(n) - \dot{f}(n)$。

::: exam
**兩種失真必背英文**：
- **Slope overload**: $f(n)$ rises/falls faster than $\zeta$ per step, so $\dot{f}(n)$ lags behind. (**Cause: $\zeta$ is too small.**)
- **Granular noise**: $f(n)$ is nearly flat, yet the 1-bit quantizer only outputs $+\zeta$ or $-\zeta$ (no 0), causing $\dot{f}(n)$ to oscillate around $f(n)$. (**Cause: $\zeta$ is too large.**)
:::

::: tip
**Block 2 實戰檢查**：去「計數操練」即刻做 1 題 **L8 Entropy/CR** + 1 題 **L8 Delta Mod**！
:::

---

## Block 3 (1:10–1:40)：L9 形態學 + L10 影像分割

### 套路 5：Binary & Grayscale Morphology 速成
- **Erosion $A \ominus B$**：將 $B$ 原點放喺 $z$，**全部 $z+b$ 都係 1** 才留低（縮小、去細白雜點）。
- **Dilation $A \oplus B$**：對 $A$ 每個 1 嘅位置 $a$，**直接印出 $a+b$ 全部變 1**（擴大、填細縫，唔使手動反轉 $B$！）。
- **Opening $A \circ B = (A\ominus B)\oplus B \subseteq A$**：切幼橋、削細突起。
- **Closing $A \bullet B = (A\oplus B)\ominus B \supseteq A$**：填細縫、補細孔（**先喺全平面計 dilation，做完 erosion 先切返圖框！**）。
- **7 條必背公式（30 秒記晒）**：
  - Duality：$(A\ominus B)^c = A^c \oplus \hat{B}$
  - Hit-or-Miss：$(A\ominus B_1)\cap(A^c\ominus B_2)$
  - Boundary：$\beta(A) = A - (A\ominus B)$
  - Hole Filling：$X_k = (X_{k-1}\oplus B)\cap I^c$（洞喺背景 $I^c$！）
  - Connected Components：$X_k = (X_{k-1}\oplus B)\cap I$（物件喺前景 $I$！）
  - Grayscale Gradient：$g = (f\oplus b) - (f\ominus b)$（Flat Erosion = Min，Flat Dilation = Max）
  - **Top-Hat** $f - (f\circ b)$（暗底抽**亮**物 / 去不均勻光照）；**Bottom-Hat** $(f\bullet b) - f$（亮底抽**暗**物）。

### 套路 6：Otsu's Method + Canny + Normalized Cut
- **Otsu 3 行證明（A3 原題！）**：已知 $P_1+P_2=1,\ m_G=P_1m_1+P_2m_2$ $\Rightarrow m_1-m_G=P_2(m_1-m_2)$ 及 $m_2-m_G=P_1(m_2-m_1)$，代入得 $\sigma_B^2 = P_1 P_2(m_1-m_2)^2$。
- **Otsu 手計公式**：
  $$P_1(k)=\sum_{i=0}^k p_i,\quad m(k)=\sum_{i=0}^k i\,p_i,\quad m_G=\sum_{i=0}^{L-1} i\,p_i,\quad \sigma_B^2(k)=\frac{[m_G P_1(k)-m(k)]^2}{P_1(k)[1-P_1(k)]}$$
  揀令 $\sigma_B^2(k)$ 最大嘅 $k^*$（並列取平均）；可分性 $\eta^* = \sigma_B^2(k^*)/\sigma_G^2$。
- **Canny 4 步**：(1) Gaussian smoothing $\to$ (2) Gradient magnitude & angle $\to$ (3) **Nonmaxima suppression**（削成單像素幼邊）$\to$ (4) **Hysteresis double thresholding** ($T_H, T_L$：弱邊必須連通強邊先保留）。
- **Quadtree Split & Merge**：$Q(R_i)=\text{FALSE}$ 就一分為四；再將相鄰且 $Q(R_j\cup R_k)=\text{TRUE}$ 合併。
- **Min-cut vs Ncut**：Min-cut 偏向切走**細小孤立點（small sets of isolated nodes）**；**Normalized Cut** $\operatorname{Ncut}(A,B) = \frac{\operatorname{cut}}{\operatorname{Assoc}(A,V)} + \frac{\operatorname{cut}}{\operatorname{Assoc}(B,V)}$ 用分母懲罰細孤立點。

::: tip
**Block 3 實戰檢查**：去「計數操練」即刻做 1 題 **L10 Otsu**！
:::

---

## Block 4 (1:40–2:10)：L7 彩色 + L11–L13 必執公式分

### 套路 7：L7 RGB → HSI（A2 原題！）
$$I = \frac{R+G+B}{3},\qquad S = 1 - \frac{3\min(R,G,B)}{R+G+B},\qquad \theta = \arccos\frac{\frac{1}{2}[(R-G)+(R-B)]}{\sqrt{(R-G)^2+(R-B)(G-B)}}$$
- **防死陷阱**：若 **$B > G$**，必須用 **$H = 360^\circ - \theta$**！灰階 ($R=G=B$) 則 $H=0, S=0$。
- **縮放鐵律**：$(R,G,B)$ 同乘 $c>0$ $\Rightarrow$ **$H, S$ 不變，$I$ 乘以 $c$**。
- **彩色處理三句話**：HE 只做 HSI 嘅 $I$（否則色偏）；HSI 分割用 $H, S$（唔用 $I$）；單通道雜訊喺 RGB 去（轉 HSI 會擴散去三通道）。

### 套路 8：L11 Registration + L12 Features（背表執滿分！）
- **自由度**：3D Rigid = **6 DOF**；3D Affine = **12 DOF（4 對點）**；2D Affine = **6 DOF（3 對點）**；Shearing 保持平行線，唔保長度角度。
- **4 大配準目標函數**：**SSD**（Min，同模態，怕 outlier）、**SAD**（Min，抗 outlier）、**CC**（Max，線性關係）、**Mutual Information $MI = h(u)+h(v)-h(u,v)$**（Max，**Multi-modal 如 CT-MRI**，對齊時 joint entropy 最小！）。
- **L12 必計四式**：
  - **Circularity** $= \dfrac{4\pi A}{p^2}$（圓 $=1$）；**Euler Number** $E = C - H$（連通分量 $-$ 孔洞）。
  - **GLCM**：彌補 Histogram **無空間關係** 嘅缺點，數像素對 $(z_i, z_j)$ 喺位置算子 $Q$ 下出現次數。
  - **PCA 重建誤差**：丟棄最細特徵值，$\text{MSE} = \sum_{j=k+1}^n \lambda_j$；保留方差比例 $= \frac{\sum_{j=1}^k \lambda_j}{\sum_{j=1}^n \lambda_j}$。
  - **SIFT 4 步數字**：DoG 比較 **26 個鄰居** $\to$ 剔除 $|D(\hat{\mathbf{x}})|<0.03$ 同 Hessian 邊緣 $r>10$ $\to$ 主方向（旋轉不變）$\to$ **$4\times 4\times 8 = 128$-D** 描述子。

### 套路 9：L13 Classification & CNN
- **Minimum-Distance 邊界**：計 $d_j(\mathbf{x}) = \mathbf{x}^T\mathbf{m}_j - \frac{1}{2}\|\mathbf{m}_j\|^2$，令 $d_1(\mathbf{x}) - d_2(\mathbf{x}) = 0$（垂直平分線！）。
- **Perceptron**：$\mathbf{y}\in c_1$ 錯分（$\mathbf{w}^T\mathbf{y}\le 0$）就 $+\alpha\mathbf{y}$；$\mathbf{y}\in c_2$ 錯分（$\ge 0$）就 $-\alpha\mathbf{y}$；**搞唔掂 XOR**（非線性可分，要 MLP）。
- **CNN 輸出邊長**：$O = \left\lfloor \dfrac{N - F + 2P}{S} \right\rfloor + 1$；Pooling 給 **translational invariance**；防 Overfitting 靠 **Data Augmentation + Dropout**。

::: tip
**Block 4 實戰檢查**：去「計數操練」各做 1 題 **L7 RGB→HSI**、**L12 PCA/Euler**、**L13 Classifier/CNN**！
:::

---

## Block 5 (2:10–2:35)：L3–L5 期中高頻套路快掃

### 套路 10：HE + Convolution + 4-pt DFT
1. **Discrete HE**：$p_k = n_k / MN \to \text{CDF} \to s_k = \text{round}[(L-1)\text{CDF}] \to$ 合併相同 $s_k$ 嘅 $n_k$。HE 唔係永遠好（*may amplify background noise / wash out details*）。
2. **Dark 圖用 $\gamma < 1$ 或 Log；Washed-out 太光圖用 $\gamma > 1$**。
3. **Convolution**：將 kernel **rotate 180°** 再逐格乘加；Separable 加速比 $= \dfrac{mn}{m+n}$；Laplacian 中心係負（$-4$ 或 $-8$）$\Rightarrow g = f - \nabla^2 f$。
4. **4-point DFT 快捷式**：
   $$F(0)=f_0+f_1+f_2+f_3,\quad F(1)=(f_0-f_2)-j(f_1-f_3),\quad F(2)=f_0-f_1+f_2-f_3,\quad F(3)=F^*(1)$$
5. **Phase Swap**：重建圖睇落似用咗佢 **Phase** 嗰張圖！**Ideal filter 有 ringing**，Gaussian 無 ringing，Butterworth 喺 $D=D_0$ 時 $H = 0.5$。

::: tip
**Block 5 實戰檢查**：去「計數操練」各做 1 題 **L3 HE** + **L5 DFT**！
:::

---

## Block 6 (2:35–3:00)：最後 25 分鐘鎖分儀式
- [ ] **10 分鐘**：去「答題金句」撳「遮住英文」，口頭講晒 L6–L13 嘅英文關鍵句
- [ ] **10 分鐘**：去「測驗 → 混合測驗」做 15 題，訓練「一見題目即刻配對套路 1–10」
- [ ] **5 分鐘**：拎一張白紙，唔睇畫面默寫 10 條核心公式，漏邊條即刻補睇「公式總表」
