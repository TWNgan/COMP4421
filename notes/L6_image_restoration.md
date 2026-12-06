# Lecture 6: Image Restoration（影像復原）

> **考試權重：極高（A2 Q2, Q3, Q4(2), Q5 + 2022 Midterm Q5 全部考呢課！）**
> 必考三大題型：① Mean / Order-statistic / Adaptive Median Filter 手計表；② 判斷 noise 類型並揀最適合 filter + 解釋原因（尤其 Contraharmonic $Q$ 正負、Median vs Contraharmonic）；③ Degradation model $G = HF + N$、Inverse Filtering 雜訊放大推導、Wiener Filter 公式與極限。

---

## 1. Image Restoration vs. Image Enhancement & Degradation Model

::: key
- **Image Enhancement**（影像增強）：**subjective** process（主觀改善視覺效果，例如令張相睇落靚啲）。
- **Image Restoration**（影像復原）：**objective** process（客觀復原），利用 **a priori knowledge of the degradation**（先驗退化知識），建立數學模型並套用逆向過程，盡量令估計影像 $\hat{f}(x,y)$ 貼近原始無失真影像 $f(x,y)$。
:::

### Linear, Position-Invariant Degradation Model
假設退化系統 $\mathcal{H}$ 係 **linear**（線性）同 **position-invariant**（空間不變），加上 **additive noise**（加性雜訊）$\eta(x,y)$：

- **Spatial domain（空間域）**：
  $$g(x,y) = h(x,y) \star f(x,y) + \eta(x,y)$$
  （註：講義用 $\star$ 代表 2D convolution）
- **Frequency domain（頻率域）**：
  $$G(u,v) = H(u,v)F(u,v) + N(u,v)$$

**兩大基本假設（Assumptions）**：
1. Noise is **independent of spatial location**（與空間位置無關，唯一例外：**periodic noise** 週期性雜訊係 spatially dependent）。
2. Noise is **uncorrelated with the image**（與影像本身無相關性，$E[FN^*] = 0$）。

::: exam
- "Image enhancement is a **subjective** process, whereas image restoration is an **objective** process that uses **a priori knowledge** of the degradation phenomenon to recover the original image."
- "Assuming the degradation operator $\mathcal{H}$ is **linear** and **position-invariant**, the degraded image is modeled as $g(x,y) = (h \star f)(x,y) + \eta(x,y)$ in the spatial domain, and $G(u,v) = H(u,v)F(u,v) + N(u,v)$ in the frequency domain."
:::

---

## 2. Noise Models & Parameter Estimation（雜訊模型與參數估計）

當 $H(u,v) = 1$（只有雜訊、冇模糊），退化模型簡化為 $g(x,y) = f(x,y) + \eta(x,y)$。

### 必背 6 大 Noise PDFs（睇圖認 Histogram + 記物理來源）

| Noise Model | PDF $p(z)$ | Mean $\bar{z}$ & Variance $\sigma^2$ | Histogram 形狀 / 物理來源 |
|---|---|---|---|
| **Gaussian** | $\dfrac{1}{\sqrt{2\pi}\sigma} e^{-(z-\bar{z})^2 / (2\sigma^2)}$ | Mean $\bar{z}$, Var $\sigma^2$ | 左右對稱鐘形。來源：**electronic circuit noise**, sensor noise (poor illumination, high temperature)。 |
| **Rayleigh** | $\dfrac{2}{b}(z-a)e^{-(z-a)^2/b}$ ($z \ge a$) | $\bar{z} = a + \sqrt{\pi b / 4}$, $\sigma^2 = \dfrac{b(4-\pi)}{4}$ | **Skewed to the right**（右偏）。來源：**range imaging**, background model for **MRI**。 |
| **Erlang (Gamma)** | $\dfrac{a^b z^{b-1}}{(b-1)!}e^{-az}$ ($z \ge 0$) | $\bar{z} = \dfrac{b}{a}$, $\sigma^2 = \dfrac{b}{a^2}$ | 似 Rayleigh 但起點為 $0$。來源：**laser imaging**。 |
| **Exponential** | $a e^{-az}$ ($z \ge 0$) | $\bar{z} = \dfrac{1}{a}$, $\sigma^2 = \dfrac{1}{a^2}$ | Erlang 特例（$b=1$），起點最高跟住單調指數下跌。來源：laser imaging。 |
| **Uniform** | $\dfrac{1}{b-a}$ ($a \le z \le b$) | $\bar{z} = \dfrac{a+b}{2}$, $\sigma^2 = \dfrac{(b-a)^2}{12}$ | 平頂長方形。常用作量化雜訊或隨機數模擬基準。 |
| **Impulse (Salt-and-Pepper)** | $P_s$ at $2^k-1$ (salt/白); $P_p$ at $0$ (pepper/黑); $1-(P_s+P_p)$ otherwise | Noise density $P = P_s + P_p$ | 只有左右兩端出現尖峰（spikes）。如果得 $P_s$ 或 $P_p$ 其中一個係 0 叫 **unipolar**；兩個都非零叫 **bipolar**。來源：**quick transients / faulty switching**。 |

### Periodic Noise（週期性雜訊）
- 唯一 **spatially dependent** 嘅雜訊（通常來自電源干擾 / electrical or electromechanical interference）。
- 喺 **Fourier spectrum** 上會見到一對或多對對稱嘅 **conjugate impulses**（共軛亮點）。
- 必須用 **Frequency domain Notch Reject Filter** 去除！

### Estimation of Noise Parameters（點樣估計雜訊參數？）
1. **Periodic noise**：直接睇 **Fourier spectrum** 搵 conjugate impulses 嘅座標 $(u_k, v_k)$。
2. **Spatial noise PDFs**：如果可以用同一部相機影一幅 **flat image**，或者喺影像入面揀一塊 **constant background intensity** 嘅細區域（ROI / strip $S$），計佢嘅 sample mean 同 sample variance：
   $$\bar{z} = \sum_{i=0}^{L-1} z_i p_S(z_i), \qquad \sigma^2 = \sum_{i=0}^{L-1} (z_i - \bar{z})^2 p_S(z_i)$$
   再對照 histogram 形狀去配對 PDF 同反推參數（例如 Uniform 就用 $\bar{z}, \sigma^2$ 解 $a, b$）。

---

## 3. Spatial Filters for Noise-Only Restoration（必考手計！）

設 $S_{xy}$ 係以 $(x,y)$ 為中心、大細為 $m \times n$ 嘅鄰域窗口（例如 $3\times 3$ 即 $mn = 9$）。

### A. Mean Filters（均值濾波器家族）

| Filter | Formula $\hat{f}(x,y)$ | 線性？ | 適用 Noise | 致命弱點 / 特性 |
|---|---|---|---|---|
| **Arithmetic Mean** | $\dfrac{1}{mn}\sum_{(r,c)\in S_{xy}} g(r,c)$ | Linear | **Gaussian / Uniform** | 會令邊緣模糊（blurs edges & widens lines）。 |
| **Geometric Mean** | $\left(\prod_{(r,c)\in S_{xy}} g(r,c)\right)^{\frac{1}{mn}}$ | Non-linear | Gaussian / **Salt** | 比 Arithmetic 保留更多細節（preserves more detail），但 **fails for pepper noise (0)**：只要窗口入面有任何一格係 $0$，成個積變成 $0$！ |
| **Harmonic Mean** | $\dfrac{mn}{\sum_{(r,c)\in S_{xy}} \frac{1}{g(r,c)}}$ | Non-linear | **Salt noise**, Gaussian | **Fails for pepper noise (0)**（除以 0）。注意佢係 Contraharmonic 嘅 $Q = -1$ 特例。 |
| **Contraharmonic Mean** | $\dfrac{\sum_{(r,c)\in S_{xy}} g(r,c)^{Q+1}}{\sum_{(r,c)\in S_{xy}} g(r,c)^Q}$ | Non-linear | **$Q > 0$ 去 Pepper**<br>**$Q < 0$ 去 Salt** | **不能同時去 Salt & Pepper**！揀錯正負號會引發災難（放大雜訊成一嚿黑/白斑）。<br>特例：$Q=0 \Rightarrow$ Arithmetic mean；$Q=-1 \Rightarrow$ Harmonic mean。 |

::: tip
**秒記 Contraharmonic $Q$ 正負號（絕對唔好撈亂！）**：
- **P**ositive $Q > 0$ $\rightarrow$ removes **P**epper noise（兩個都係 **P**！因為 $0^{Q+1}=0$、$0^Q=0$，pepper 像素完全唔影響分子分母，自然被隔離走；反而大數目會被高次方放大）。
- **N**egative $Q < 0$ $\rightarrow$ removes **S**alt noise（大數目嘅負次方趨向 0，所以極大嘅 salt impulse 被忽略）。
- 記住 **Harmonic ($Q=-1 < 0$)** 同 **Geometric** 都係 **去 Salt、死於 Pepper**！
:::

::: warn
**考試高頻陷阱（A2 Q2(2) & Q2(4)）**：
1. **Geometric mean 遇到 1-pixel-wide white line on black (0) background**：**會完全抹走條線！** 因為線上面每個 pixel 嘅 $3\times 3$ 窗口一定包到隔離嘅黑色像素（$0$），乘積立刻變 $0$，整條白線消失。
2. **Contraharmonic $Q=-1$ 極限推導（A2 Q2(4)）**：設 $3\times 3$ 窗口內有 8 個值為 $a>0$、1 個 impulse 為 $b>0$：
   $$\hat{f} = \frac{9}{\frac{8}{a} + \frac{1}{b}} = \frac{9ab}{8b + a}$$
   - 當 $b \to \infty$（bright **salt** impulse）：$\lim_{b\to\infty} \dfrac{9a}{8 + a/b} = \dfrac{9}{8}a = 1.125a$（只係輕微偏高，**成功抑制 salt impulse**！）。
   - 當 $b \to 0^+$（dark **pepper** impulse）：$\lim_{b\to 0^+} \dfrac{9ab}{8b+a} = 0$（成個輸出被拉去 $0$，**pepper impulse 會擴散成 $3\times 3$ 黑塊**！）。
:::

### B. Order-Statistic Filters（排序統計濾波器，全部 Non-linear）

1. **Median Filter**：$\hat{f}(x,y) = \operatorname{median}_{(r,c)\in S_{xy}} \{g(r,c)\}$
   - **最佳選擇**：同時處理 **bipolar (mixed) salt-and-pepper noise**（因為排序直接剔除最大同最小極端值），而且模糊程度遠低於同尺寸線性均值濾波器。
   - 重複套用（Iterated median filter）會收斂到一個 **root signal**（不變影像），但會令細節愈來愈平滑。
2. **Max Filter**：$\hat{f}(x,y) = \max\{g(r,c)\}$ — 搵最光點，**去除 pepper noise**（因為 $0$ 唔會係最大值），會擴大白色區域 / 侵蝕暗區。
3. **Min Filter**：$\hat{f}(x,y) = \min\{g(r,c)\}$ — 搵最暗點，**去除 salt noise**（因為 $255$ 唔會係最小值），會擴大黑色區域 / 侵蝕亮區。
4. **Midpoint Filter**：$\hat{f}(x,y) = \dfrac{1}{2}\left[\max\{g(r,c)\} + \min\{g(r,c)\}\right]$
   - 結合 order-statistic 同 averaging，最適合 **random distributed noise（Gaussian / Uniform）**；**唔適合 impulse noise**（因為直接用 max 同 min）。
5. **Alpha-Trimmed Mean Filter**：將 $mn$ 個像素排序，刪走最細嘅 $d/2$ 個同最大嘅 $d/2$ 個，再將餘下 $mn - d$ 個像素 $g_R(r,c)$ 取平均：
   $$\hat{f}(x,y) = \frac{1}{mn - d}\sum_{(r,c)\in S_{xy}} g_R(r,c)$$
   - **特例**：$d = 0 \Rightarrow$ Arithmetic mean；$d = mn - 1 \Rightarrow$ Median filter。
   - **用途**：最適合 **multiple types of noise**（例如 **salt-and-pepper + Gaussian/Uniform noise** 混合！先 trim 走 salt/pepper 極端值，再用平均壓低 Gaussian/Uniform）。

### C. Adaptive Filters（自適應濾波器）

#### 1. Adaptive, Local Noise Reduction Filter
利用局部均值 $\bar{z}_{S_{xy}}$、局部方差 $\sigma_{S_{xy}}^2$ 同已知嘅整體雜訊方差 $\sigma_\eta^2$：
$$\hat{f}(x,y) = g(x,y) - \frac{\sigma_\eta^2}{\sigma_{S_{xy}}^2}\left[g(x,y) - \bar{z}_{S_{xy}}\right]$$
**四個行為特例（必考解釋）**：
- 若 $\sigma_\eta^2 = 0$（無雜訊）：輸出直接等於 $g(x,y)$。
- 若 $\sigma_{S_{xy}}^2 = \sigma_\eta^2$（平滑背景區，所有變化都係雜訊）：比例 $= 1$，輸出等於 $\bar{z}_{S_{xy}}$（局部算術平均，強力去噪）。
- 若 $\sigma_{S_{xy}}^2 \gg \sigma_\eta^2$（邊緣/細節區，局部方差好大）：比例接近 $0$，輸出接近 $g(x,y)$，**保留邊緣（preserves edges）**。
- 若 $\sigma_{S_{xy}}^2 < \sigma_\eta^2$（估計誤差導致比例 $>1$）：強制設 $\dfrac{\sigma_\eta^2}{\sigma_{S_{xy}}^2} = 1$（避免過度補償）。

#### 2. Adaptive Median Filter（A2 Q3(c) 必考手寫 Trace Table！）
目的：處理**高密度 impulse noise**（一般固定大細 median 會失效），同時**保留未受污染嘅像素**唔好亂改。

定義：$z_{\min}, z_{\max}, z_{\text{med}}$ 為當前窗口 $S_{xy}$ 嘅最小、最大、中位數；$z_{xy}$ 為中心像素原值；$S_{\max}$ 為最大允許窗口。

- **Level A**（檢查 $z_{\text{med}}$ 係咪 impulse）：
  - 如果 $z_{\min} < z_{\text{med}} < z_{\max}$：Pass！代表 $z_{\text{med}}$ 唔係 impulse $\rightarrow$ **Go to Level B**。
  - 否則（Fail）：放大窗口 $S_{xy}$（例如 $3\times 3 \to 5\times 5$）。若新窗口 $\le S_{\max}$，重複 Level A；否則直接輸出 $z_{\text{med}}$ 並停止。
- **Level B**（檢查原中心像素 $z_{xy}$ 係咪 impulse）：
  - 如果 $z_{\min} < z_{xy} < z_{\max}$：True！代表中心像素冇中招 $\rightarrow$ **output $z_{xy}$**（保持原值，唔模糊！）。
  - 否則（False，即 $z_{xy}$ 等於 $z_{\min}$ 或 $z_{\max}$，好大機會係 impulse）：**output $z_{\text{med}}$**。

::: example
**A2 Q3(c) 快速複盤**：中心像素 $z_{xy} = 0$，$S_{\max} = 5\times 5$。
- $3\times 3$ 窗口排序：`0, 0, 0, 0, 0, 4, 5, 6, 7` $\Rightarrow z_{\min}=0, z_{\text{med}}=0, z_{\max}=7$。
  Level A 檢查 $0 < 0 < 7$：**Fail** $\rightarrow$ Expand to $5\times 5$。
- $5\times 5$ 窗口：$z_{\min}=0, z_{\text{med}}=4, z_{\max}=7$。
  Level A 檢查 $0 < 4 < 7$：**Pass** $\rightarrow$ Go to Level B。
- Level B 檢查 $z_{\min} < z_{xy} < z_{\max}$ 即 $0 < 0 < 7$：**False** $\rightarrow$ 輸出 current median $= 4$。
:::

---

## 4. Periodic Noise Reduction: Notch Filtering（陷波濾波）

週期性雜訊（sinusoidal interference）喺中心化 DFT 頻譜會產生對稱嘅 **conjugate impulses** $(u_k, v_k)$ 同 $(-u_k, -v_k)$。
- **Notch Reject Filter**（去除週期性雜訊）：由 $Q$ 對分別以 $(u_k, v_k)$ 同 $(-u_k, -v_k)$ 為中心嘅 highpass filter 相乘：
  $$H_{NR}(u,v) = \prod_{k=1}^{Q} H_k(u,v) H_{-k}(u,v)$$
  其中距離為（注意中心在 $(M/2, N/2)$）：
  $$D_k(u,v) = \sqrt{(u - M/2 - u_k)^2 + (v - N/2 - v_k)^2}, \quad D_{-k}(u,v) = \sqrt{(u - M/2 + u_k)^2 + (v - N/2 + v_k)^2}$$
- **Notch Pass Filter**（抽取出雜訊本身睇佢個樣）：
  $$H_{NP}(u,v) = 1 - H_{NR}(u,v)$$
- 常用 **Butterworth Notch Reject Filter**（平滑過渡，避免 Ideal notch 造成嘅 ringing）。

::: exam
"To remove periodic (sinusoidal) noise: (1) compute the centered 2D DFT of the image; (2) inspect the magnitude spectrum to locate the symmetric conjugate impulse pairs caused by the periodic interference; (3) apply a **Notch Reject Filter** (e.g., Butterworth notch reject filter) centered at those impulse frequencies to attenuate them while preserving the phase; (4) compute the inverse DFT to obtain the restored image."
:::

---

## 5. Estimating the Degradation Function $H(u,v)$（估計退化函數三法）

1. **Observation（觀察法）**：冇系統資訊。喺退化影像中揀一塊強訊號（high SNR，noise negligible）嘅子圖 $g_s$，靠經驗/處理手動還原成 $\hat{f}_s$，則 $H_s(u,v) = G_s(u,v) / \hat{F}_s(u,v)$，再推回全圖 $H(u,v)$。
2. **Experimentation（實驗法）**：如果部相機/系統仲喺度，用相同設定影一粒極光嘅點光源（**impulse** of strength $A$，令雜訊可忽略）。因為 impulse 嘅 Fourier transform 係常數 $A$，所以 $H(u,v) = G(u,v) / A$。
3. **Mathematical Modeling（數學建模）**：根據物理原理推導，例如大氣湍流（**Atmospheric turbulence**）：
   $$H(u,v) = e^{-k(u^2 + v^2)^{5/6}}$$
   或勻速直線運動模糊（motion blur）。

---

## 6. Inverse Filtering vs. Wiener Filtering（必考推導 + 比較！）

### A. Direct Inverse Filtering（直接逆濾波）
$$\hat{F}(u,v) = \frac{G(u,v)}{H(u,v)} = F(u,v) + \frac{N(u,v)}{H(u,v)}$$

::: warn
**致命缺點（A2 Q4(2) 必考！）**：
- 即使完全知道 $H(u,v)$，但因為唔知 $N(u,v)$，當 $|H(u,v)|$ **好細或等於 0** 時（通常發生喺高頻區），雜訊項 $\dfrac{N(u,v)}{H(u,v)}$ 會爆炸（mean noise power $= \dfrac{S_n}{|H|^2} \to \infty$ as $|H|\to 0$），徹底淹沒原圖 $F(u,v)$！
- 當 $H(u,v) = 0$ 時，直接逆濾波係 **undefined**（除以零）。
- **兩個補救方法**：
  1. Thresholding：只喺 $|H(u,v)| > T$ 時先除，否則設為 $0$。
  2. **Radially limited inverse filtering（Cutoff radius）**：只喺原點附近 $D(u,v) < \epsilon$ 先做逆濾波（因為 $H(0,0)$ 通常最大，靠近低頻唔易遇到零點），但結果對 cutoff radius 非常敏感。
:::

### B. Power Spectrum Derivation（A2 Q4(2) 原題推導！）
已知 $G = HF + N$，$H$ 為決定性常數，$S_f = E[|F|^2]$，$S_n = E[|N|^2]$，$S_g = E[|G|^2]$，且 $E[FN^*] = 0$（影像與雜訊無關）：
$$S_g = E[|G|^2] = E[(HF+N)(HF+N)^*] = |H|^2 E[|F|^2] + E[|N|^2] + H\,E[FN^*] + H^*\,E[F^*N]$$
因為 $E[FN^*] = 0$（所以其共軛 $E[F^*N] = 0$），兩個 cross terms 消去，得：
$$S_g = |H|^2 S_f + S_n$$

### C. Minimum Mean Square Error (Wiener) Filtering（維納濾波）
目標：同時考慮退化函數 $H$ 同雜訊統計特性，最小化均方誤差 $e^2 = E\{(f - \hat{f})^2\}$（假設 noise 與 image **uncorrelated** 且 noise **zero mean**）：
$$\hat{F}(u,v) = \left[\frac{1}{H(u,v)} \frac{|H(u,v)|^2}{|H(u,v)|^2 + S_\eta(u,v)/S_f(u,v)}\right] G(u,v) = \left[\frac{H^*(u,v)}{|H(u,v)|^2 + S_\eta(u,v)/S_f(u,v)}\right] G(u,v)$$
其中 $S_\eta(u,v) = |N(u,v)|^2$ 係雜訊功率譜，$S_f(u,v) = |F(u,v)|^2$ 係原圖功率譜。實際應用因為未知 $S_\eta / S_f$，常用常數 $K$ 近似：
$$\hat{F}(u,v) = \left[\frac{1}{H(u,v)} \frac{|H(u,v)|^2}{|H(u,v)|^2 + K}\right] G(u,v)$$

**Wiener Filter 兩個必考極限**：
1. **Noise-free case**（$S_\eta = 0$ 或 $K = 0$）：Wiener filter 退化為 **Direct Inverse Filter** $\hat{F} = G/H$。
2. **When $H(u,v) = 0$**（且 $K > 0$）：寫成 $\dfrac{H^*}{|H|^2 + K} G$ 可見分母唔係 $0$，輸出自動平滑變為 $0$，**唔會出現除以零或雜訊爆炸**！比 Inverse filter 更穩健，並能更好保留高頻細節。

---

## 自我檢查清單（L6）
- [ ] 可以寫出 Restoration vs Enhancement 嘅關鍵字（objective + a priori knowledge vs subjective）
- [ ] 可以即刻背出 Contraharmonic $Q>0$ 去 Pepper、$Q<0$ 去 Salt、$Q=0$ Arithmetic、$Q=-1$ Harmonic
- [ ] 可以解釋點解 Geometric / Harmonic 遇 Pepper (0) 會失效，同埋點解 Mixed S&P 要用 Median
- [ ] 可以無錯手寫 Adaptive Median Filter Level A / Level B 嘅 Trace Table
- [ ] 可以寫出 Notch Reject Filter 點處理 Periodic Noise
- [ ] 可以完整推導 $S_g = |H|^2 S_f + S_n$ 同埋寫出 Wiener Filter 公式與極限
