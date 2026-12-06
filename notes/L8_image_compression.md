# Lecture 8: Image Compression（影像壓縮）

> **考試權重：極高（A3 Q1 20分 Huffman + Entropy + CR/RD；A3 Q3 30分 Delta Modulation 表 + 兩種失真解釋！）**
> 必考題型：① 計算 Entropy $\hat{H}$、建構 Huffman Tree & Codebook、計 $L_{\text{avg}}$、總 bits、$CR$、$R_D$、編碼/解碼及解釋點解唔需要分隔符；② 三種 Redundancy 對應 Source Encoder 嘅三個模塊（邊個 reversible / irreversible）；③ Delta Modulation (DM) 完整手計表 + **Slope Overload** vs **Granular Noise** 解釋。

---

## 1. Fundamentals: Data, Redundancy & Compression Ratio

- **Data vs Information**：Data 係承載 information 嘅手段；同樣嘅 information 可以用唔同量嘅 data 表示。多餘或者無關緊要嘅部分叫做 **redundant data**。
- **Compression Ratio（壓縮比）** & **Relative Data Redundancy（相對數據冗餘度）**：設原圖用 $b$ bits，壓縮後用 $b'$ bits：
  $$C = \frac{b}{b'}, \qquad R = 1 - \frac{1}{C}$$
  - 例如 $C = 10$（10:1）$\Rightarrow R = 0.9$，代表原數據有 **90% 係冗餘**。

### 三大 Redundancy（必考配對！）

| Redundancy 類型 | 原因 | 消除方式 / 對應 Encoder 模塊 | 可逆性（Reversible?） |
|---|---|---|---|
| **1. Coding Redundancy**（編碼冗餘） | 用固定長度編碼（fixed-length code），無論常見定罕見嘅灰階值都用一樣多 bits。 | **Symbol Encoder**（例如 Variable-length coding / **Huffman coding**，常見給短碼、罕見給長碼）。 | **Reversible**（無損） |
| **2. Spatial & Temporal Redundancy**（空間/時間冗餘，又稱 Interpixel redundancy） | 相鄰像素（空間上）或相鄰影格（時間上）嘅亮度非常接近，存在高度相關性。 | **Mapper**（例如 **Run-length coding**, **Predictive coding**, **DCT** 等非視覺轉換）。 | 一般 **Reversible**（無損） |
| **3. Irrelevant Information / Psychovisual Redundancy**（感知冗餘） | 人眼/大腦對某些高頻細節或細微色差唔敏感，直接丟棄都睇唔出分別。 | **Quantizer**（量化：將連續/大範圍數值映射到較少層級）。 | **Irreversible**（有損！所以 Decoder **冇** Inverse Quantizer） |

### Source Encoder & Decoder Model（必記結構）
- **Encoder**：`Input f(x,y)` $\rightarrow$ **Mapper**（去 spatial/temporal redundancy）$\rightarrow$ **Quantizer**（去 irrelevant info，**lossy 專用**，lossless 系統省略此步）$\rightarrow$ **Symbol Encoder**（去 coding redundancy）。
- **Decoder**：`Compressed data` $\rightarrow$ **Symbol Decoder** $\rightarrow$ **Inverse Mapper** $\rightarrow$ `Reconstructed f̂(x,y)`。
  - **點解 Decoder 冇 Inverse Quantizer？** 因為 Quantization 係 **irreversible**（多對一映射，資訊已永久丟失），無法逆轉！
- **Lossless (Error-free)**：$\hat{f}(x,y) = f(x,y)$，用於醫療影像、法律文件，壓縮比一般 **2:1 至 10:1**。
- **Lossy**：$\hat{f}(x,y) \neq f(x,y)$，犧牲人眼唔易察覺嘅細節換取極高壓縮比。

---

## 2. Information Theory & Entropy（資訊熵 — 必考計算！）

- 單一隨機事件 $E$（機率 $P(E)$）嘅資訊量（Self-information）：
  $$I(E) = \log_2 \frac{1}{P(E)} = -\log_2 P(E) \quad (\text{bits})$$
  - 若 $P(E) = 1$（必然發生），則 $I(E) = 0$（冇不確定性，唔傳遞任何資訊）。
  - 若 $P(E) = 1/2$，則 $I(E) = 1$ bit。
- **Zero-memory source（無記憶信源，假設像素統計獨立）嘅 Entropy（平均資訊量）**：
  $$\hat{H} = -\sum_{k=0}^{L-1} p_r(r_k) \log_2 p_r(r_k) \quad (\text{bits/pixel})$$
- **Shannon's First Theorem (Noiseless Coding Theorem)**：
  - 對於統計獨立嘅像素，**無損編碼嘅平均碼長 $L_{\text{avg}}$ 唔可能細過 Entropy $\hat{H}$**（即 $L_{\text{avg}} \ge \hat{H}$）。
  - 注意計數機點撳 $\log_2(x)$：用換底公式 $\log_2(x) = \dfrac{\ln(x)}{\ln(2)}$ 或 $\dfrac{\log_{10}(x)}{\log_{10}(2)}$！

---

## 3. Huffman Coding（霍夫曼編碼 — A3 Q1 必考 20 分！）

### 建構步驟（嚴格跟題目 tie-breaking 規則！）
1. **Source Reduction（合併）**：將所有 symbol 按機率（或頻率）排序；每次將**最低機率嘅兩個節點**合併成一個新節點（新機率 = 兩者之和），放返入列表重新排序；重複直到剩低兩個節點。
   - **A3 常見 Tie-breaking 規則**：若兩個節點頻率相同，包含較細 intensity 值嘅排前面；合併時第一個標 `0`，第二個標 `1`（考試一定睇清楚題目指定 0/1 點派！）。
2. **Code Assignment（從右到左回推 / 由樹根行到樹葉）**：由根節點一路讀落每個葉節點（symbol），記低路徑上嘅 `0` 同 `1`。
3. **計算指標**：
   - **Average code length**：$L_{\text{avg}} = \sum_{k} l(r_k)\,p_r(r_k)$（bits/pixel）。
   - **Total coded bits**：$b' = MN \times L_{\text{avg}} = \sum_k n_k \cdot l(r_k)$。
   - **Compression ratio**：$CR = \dfrac{b}{b'}$（如果原圖係 8-bit $4\times 8$ 圖，則 $b = 4 \times 8 \times 8 = 256$ bits；亦可用 $8 / L_{\text{avg}}$）。
   - **Relative data redundancy**：$R_D = 1 - \dfrac{1}{CR}$。

::: exam
**點解 Huffman bitstream 可以唔使分隔符（separators）就無歧義解碼？（A3 Q1(4) 滿分答案！）**
"Huffman code is a **prefix-free (instantaneous, uniquely decodable) block code**: every source symbol corresponds to a **leaf node** of the binary tree, so **no codeword is a prefix of any other codeword**. Therefore, scanning the bitstream from left to right uniquely identifies the end of each codeword as soon as it is received, without needing any separators."
:::

::: warn
- **Huffman 係最優（optimal）嘅逐個符號無損編碼**（subject to coding symbols one at a time），只針對 **coding redundancy**，並冇利用相鄰像素嘅空間相關性。
- 寫完 codebook 之後，一定要快速 check：$L_{\text{avg}} \ge \hat{H}$！如果你計出嚟 $L_{\text{avg}} < \hat{H}$，即係你一定計錯數（違反 Shannon 第一定理）！
:::

---

## 4. Lossless & Lossy Predictive Coding（預測編碼與 Delta Modulation）

### A. Lossless Predictive Coding（去 Spatial/Temporal Redundancy）
因為相鄰像素高度相關，我哋用過去 $m$ 個像素嘅線性組合去預測當前像素：
$$\hat{f}(n) = \operatorname{round}\left[\sum_{i=1}^{m} \alpha_i f(n-i)\right]$$
- **Encoder**：計 prediction error $e(n) = f(n) - \hat{f}(n)$，再對 $e(n)$ 用 variable-length coding（因為 $e(n)$ 集中喺 0 附近，entropy 遠低於原圖 $f(n)$！）。
- **Decoder**：用同一個 predictor 計出 $\hat{f}(n)$，加返傳過嚟嘅誤差：$f(n) = e(n) + \hat{f}(n)$（完全無損）。

### B. Lossy Predictive Coding & Delta Modulation (DM)（A3 Q3 必考 30 分！）
喺預測編碼嘅閉環入面加入 **Quantizer**！
**最關鍵嘅架構細節**：Encoder 入面嘅 predictor **唔係**用原始像素 $f(n-1)$，而係用**重建像素** $\dot{f}(n-1) = \hat{f}(n-1) + \dot{e}(n-1)$ 去預測下一個像素！
**點解？** 因為 Decoder 手上冇原始 $f(n-1)$，只有重建嘅 $\dot{f}(n-1)$。Encoder 用同一個 $\dot{f}(n-1)$ 先可以確保兩邊嘅 predictor 保持同步，避免量化誤差無限累積（drift）！

#### Delta Modulation (DM) 公式（1-bit quantizer！）
- **Predictor**：$\hat{f}(n) = \alpha \dot{f}(n-1)$（通常 $\alpha = 1$）
- **Prediction error**：$e(n) = f(n) - \hat{f}(n)$
- **Quantizer（只輸出 $+\zeta$ 或 $-\zeta$，所以每個像素只需 1 bit！）**：
  $$\dot{e}(n) = \begin{cases} +\zeta & \text{if } e(n) > 0 \\ -\zeta & \text{otherwise (i.e., } e(n) \le 0\text{)} \end{cases}$$
- **Reconstructed pixel（Encoder 同 Decoder 完全一樣）**：
  $$\dot{f}(n) = \hat{f}(n) + \dot{e}(n)$$
- **Reconstruction error**：$f(n) - \dot{f}(n)$。

::: example
**A3 Q3(1) 快速複盤（$\alpha = 1, \zeta = 8$，初始 $\dot{f}(0) = f(0) = 5$）**：

| $n$ | $f(n)$ | $\hat{f}(n)=\dot{f}(n-1)$ | $e(n)=f(n)-\hat{f}(n)$ | $\dot{e}(n)$ | $\dot{f}(n)=\hat{f}(n)+\dot{e}(n)$ | Error $f(n)-\dot{f}(n)$ |
|---:|---:|---:|---:|---:|---:|---:|
| 0 | 5 | - | - | - | 5 | 0 |
| 1 | 10 | 5 | $+5 > 0$ | $+8$ | 13 | $-3$ |
| 2 | 15 | 13 | $+2 > 0$ | $+8$ | 21 | $-6$ |
| 3 | 20 | 21 | $-1 \le 0$ | $-8$ | 13 | $+7$ |
| 4 | 25 | 13 | $+12 > 0$ | $+8$ | 21 | $+4$ |
| 5 | 30 | 21 | $+9 > 0$ | $+8$ | 29 | $+1$ |
:::

::: exam
**Delta Modulation 兩大經典失真（A3 Q3(2) 必考 10 分！）**：
1. **Slope Overload（斜率過載）**：發生喺輸入訊號 $f(n)$ **急劇上升/下降**（steep slope）嘅區間。
   - *English*: "**Slope overload** occurs when the input signal $f(n)$ changes more rapidly than the step size $\zeta$ per sample. Because the reconstructed signal $\dot{f}(n)$ can only change by at most $\pm \zeta$ per step, it lags behind $f(n)$. **Cause**: step size $\zeta$ is **too small** for the steep slope."
2. **Granular Noise（顆粒雜訊）**：發生喺輸入訊號 $f(n)$ **平緩/幾乎不變**（flat / slowly varying）嘅區間。
   - *English*: "**Granular noise** occurs when the input signal $f(n)$ is nearly constant, yet the 1-bit quantizer must output either $+\zeta$ or $-\zeta$ (never $0$). As a result, $\dot{f}(n)$ oscillates (jumps up and down) around $f(n)$. **Cause**: step size $\zeta$ is **too large** for small signal variations."
- **Trade-off**：調大 $\zeta$ 減少 slope overload 但加重 granular noise；調細 $\zeta$ 相反。
:::

---

## 5. Fidelity Criteria & Compression Standards

### Objective vs. Subjective Fidelity Criteria
- **Objective（客觀指標）**：
  - **Root Mean Square Error ($e_{\text{rms}}$)**：
    $$e_{\text{rms}} = \left[\frac{1}{MN}\sum_{x=0}^{M-1}\sum_{y=0}^{N-1} \left(\hat{f}(x,y) - f(x,y)\right)^2\right]^{1/2}$$
  - **Mean-Square Signal-to-Noise Ratio ($SNR_{ms}$)**：
    $$SNR_{ms} = \frac{\sum_{x=0}^{M-1}\sum_{y=0}^{N-1} \hat{f}(x,y)^2}{\sum_{x=0}^{M-1}\sum_{y=0}^{N-1} \left[\hat{f}(x,y) - f(x,y)\right]^2}$$
- **Subjective（主觀指標）**：靠人類觀察者評分（如 TASO rating scale）。
- **重要結論**：客觀指標同主觀觀感**未必一致**（例如一張 $e_{\text{rms}} = 14.17$ 嘅圖，如果誤差集中喺明顯區塊/結構，人眼睇落可以比 $e_{\text{rms}} = 15.67$ 更差！）。
- **File Format vs Container vs Standard**：
  - **File format**：定義點樣組織同儲存影像數據（如 BMP, PNG）。
  - **Container**：類似 file format，但可同時容納多種類型嘅媒體數據（如 MP4, TIFF）。
  - **Compression standard**：定義壓縮與解壓縮嘅演算法程序（如 JPEG, MPEG, JBIG2）。

---

## 自我檢查清單（L8）
- [ ] 可以準確配對三種 Redundancy $\leftrightarrow$ Mapper / Quantizer / Symbol Encoder 及邊個可逆
- [ ] 可以無錯計算 Entropy $\hat{H}$、建 Huffman tree、計 $L_{\text{avg}}$, $CR$, $R_D$，並用英文解釋 prefix-free code
- [ ] 可以秒計 Delta Modulation 完整表格，注意 $e(n) \le 0 \Rightarrow -\zeta$ 同埋用 $\dot{f}(n-1)$ 預測
- [ ] 可以用英文準確寫出 **Slope Overload** 同 **Granular Noise** 嘅定義與成因
- [ ] 識寫 $e_{\text{rms}}$ 同 $SNR_{ms}$ 公式，並知道客觀指標與主觀評價可以不一致
