# 🔥 3 小時「真・零基礎」保底 60% 保姆級手冊

> **寫給完全未聽過書嘅你**：呢一頁假設你對 Image Processing **零概念**。
> 唔使驚，數位影像其實就係**一張裝滿數字嘅 Excel 表格**（每個格仔叫一個 **pixel 像素**，數字代表光暗：`0` = 全黑，8-bit 圖最大 `255` = 全白；3-bit 圖即 $2^3=8$ 級，數字 `0` 至 `7`）。
> 下面 **12 個套路** 涵蓋咗 COMP4421 閉卷試超過 **70% 分數**。每個套路都由「人話概念 $\to$ 符號翻譯 $\to$ 手把手計一次 $\to$ 考場英文句」講到明，跟住做 3 小時穩拎 **60%–75%**！

---

## ⏱️ 3 小時通關路線（12 個必考套路）

| 時段 | 套路 | 預計佔分 | 打勾 |
|---|---|---:|---|
| **0:00 – 0:35** (35m) | **套路 1–2（L6 影像復原）**：去雜訊濾波器 + Adaptive Median + 退化/Wiener | ~15–20% | - [ ] Block 1 |
| **0:35 – 1:10** (35m) | **套路 3–4（L8 影像壓縮）**：Entropy + Huffman 畫樹 + Delta Modulation 表 | ~15–20% | - [ ] Block 2 |
| **1:10 – 1:40** (30m) | **套路 5–6（L9–10 形態學與分割）**：黑白網格腐蝕膨脹 + Otsu + Canny + Ncut | ~15–20% | - [ ] Block 3 |
| **1:40 – 2:10** (30m) | **套路 7–9（L7, L11–13）**：RGB→HSI + 配準 MI + GLCM/PCA/SIFT + 分類/CNN | ~15% | - [ ] Block 4 |
| **2:10 – 2:40** (30m) | **套路 10–12（L2–L5 期中必考）**：HE/Specification + 路徑 + Convolution + 4-pt DFT | ~15–20% | - [ ] Block 5 |
| **2:40 – 3:00** (20m) | **最後 20 分鐘鎖分**：白紙默寫公式 + 混合測驗 10 題 + 背英文金句 | 保底鎖定 | - [ ] Block 6 |

---

## 套路 1（L6）：3×3 去雜訊濾波器 + Adaptive Median

### 1. 人話秒懂：咩係 Noise 同 Spatial Filter？
張相有雪花（**Noise 雜訊**），常見分三種：
- **Salt noise（鹽雜訊）**：隨機出現極光嘅**白點**（例如 3-bit 圖係 `7`，8-bit 圖係 `255`）。
- **Pepper noise（胡椒雜訊）**：隨機出現全黑嘅**黑點**（數值係 `0`）。
- **Gaussian noise**：成張相均勻起微粒（鐘形分佈，唔係極端黑/白點）。

**點樣去噪？** 喺目標像素 $(x,y)$ 周圍框一個 **$3\times 3$ 窗口**（共 $mn = 9$ 個數字，叫 $g$），用下面嘅公式計出一個新數字取代中間嗰格！

### 2. 五條公式 + 揀 Filter 鐵律（零基礎必背）
| Filter 名稱 | 公式（$3\times 3$ 即 $mn=9$） | 幾時用 / 致命弱點 |
|---|---|---|
| **Arithmetic Mean**（算術平均） | $\dfrac{1}{9}\sum g$（9 個數加埋除以 9） | 去 **Gaussian / Uniform**；缺點：令邊緣模糊。 |
| **Geometric Mean**（幾何平均） | $\left(\prod g\right)^{1/9}$（9 個數**相乘**再開 9 次方） | 去 Gaussian / **Salt**；**致命弱點：只要窗口有任何一格係 `0`（Pepper），成個乘積即刻變 `0`！**（所以黑底上嘅 1-pixel 白線會成條消失！） |
| **Harmonic Mean**（調和平均） | $\dfrac{9}{\sum \frac{1}{g}}$（9 除以「每個數嘅倒數之和」） | 去 **Salt** / Gaussian；**遇 `0`（Pepper）會除以 0 失效！** |
| **Contraharmonic Mean** | $\dfrac{\sum g^{Q+1}}{\sum g^Q}$（$Q$ 係題目俾嘅階數） | **秒記「P 對 P」**：**P**ositive $Q > 0$ 去 **P**epper；Negative $Q < 0$ 去 Salt。特例：$Q=0 \Rightarrow$ Arithmetic；$Q=-1 \Rightarrow$ Harmonic。**不能同時去 Salt & Pepper！** |
| **Median / Alpha-Trimmed** | **Median**：9 個數排大細取第 5 個。<br>**Alpha-Trimmed ($d=4$)**：排大細 $\to$ 刪最細 2 個、最大 2 個 $\to$ 餘下 5 個取平均。 | **Mixed Salt & Pepper 必選 Median**（同時踢走 0 同 255）；**S&P + Gaussian 混合必選 Alpha-Trimmed**。 |

::: example
**保姆級手算示範（一步步跟住撳計數機！）**：
設 $3\times 3$ 窗口（中心係 `0`）為：
$$\begin{bmatrix} 0 & 0 & 4 \\ 0 & \mathbf{0} & 5 \\ 0 & 6 & 7 \end{bmatrix}$$
且外圍 $5\times 5$ 全部係 `4`（即 5×5 共 25 個數：五個 `0`、十七個 `4`、以及 `5, 6, 7`）。

- **Step 1：將 $3\times 3$ 嘅 9 個數由細到大排好** $\Rightarrow$ `0, 0, 0, 0, 0, 4, 5, 6, 7`
  - **$3\times 3$ Median**：第 5 個數 $= \mathbf{0}$。
  - **Alpha-Trimmed ($d=4$)**：刪頭 2 個（`0,0`）同尾 2 個（`6,7`），剩 `0, 0, 0, 4, 5` $\Rightarrow (0+0+0+4+5)/5 = \mathbf{1.8}$。
- **Step 2：Adaptive Median Filter（點解要分 Level A 同 Level B？）**
  - **設計意圖**：普通 $3\times 3$ Median 上面計出 `0`（失敗！因為雜訊太多，連中位數都係 `0`！）。所以 Adaptive Median 會**動態放大窗口**去搵一個「唔係雜訊嘅中位數」，而且如果原中心像素本身好地地冇中招，就**唔亂改佢**！
  - **符號**：當前窗口最細值 $z_{\min}$、中位數 $z_{\text{med}}$、最大值 $z_{\max}$；中心原值 $z_{xy} = 0$；最大允許窗口 $S_{\max} = 5\times 5$。
  - **Level A（問：中位數 $z_{\text{med}}$ 係咪雜訊？）**：檢查 $z_{\min} < z_{\text{med}} < z_{\max}$。
    - 喺 $3\times 3$：$z_{\min}=0,\ z_{\text{med}}=0,\ z_{\max}=7$。$0 < 0 < 7$ **唔成立（Fail！）** $\Rightarrow$ 中位數都係 0，唔信佢！**放大窗口去 $5\times 5$**！
    - 喺 $5\times 5$：25 個數第 13 個係 `4`，所以 $z_{\min}=0,\ z_{\text{med}}=4,\ z_{\max}=7$。$0 < 4 < 7$ **成立（Pass！）** $\Rightarrow$ 中位數安全，進入 **Level B**！
  - **Level B（問：原中心點 $z_{xy}$ 係咪雜訊？）**：檢查 $z_{\min} < z_{xy} < z_{\max}$。
    - 檢查 $0 < 0 < 7$：**False！** 代表原中心點的確係雜訊（`0`），唔要原值，輸出安全嘅 **$z_{\text{med}} = \mathbf{4}$**！（如果係 True，就代表原中心點冇事，直接輸出原值 $z_{xy}$！）
:::

::: exam
- **Periodic（週期性波紋）noise 點去？（背呢句穩執 5 分）**："Compute the centered 2D DFT, locate the symmetric **conjugate impulse pairs** in the magnitude spectrum, apply a **Notch Reject Filter** (e.g., Butterworth) centered at those impulse frequencies while keeping the phase, and compute the inverse DFT."
:::

---

## 套路 2（L6）：影像模糊退化 $G = HF + N$、Inverse 爆炸與 Wiener Filter

### 1. 人話秒懂 & 符號翻譯
張相既**模糊**又有**雜訊**，轉去頻率域（Frequency domain，即做完 Fourier Transform 之後）會變做簡單加減乘除：
$$G = H F + N$$
- $F$ = 原始靚圖嘅頻譜；$H$ = 模糊函數（退化系統）；$N$ = 雜訊頻譜；$G$ = 你手上張爛圖嘅頻譜。
- $S_f = E[|F|^2]$（原圖能量/功率譜）、$S_n = E[|N|^2]$（雜訊功率譜）、$S_g = E[|G|^2]$（爛圖功率譜）。
- $E[FN^*] = 0$ 嘅意思：原圖同雜訊**完全無關（uncorrelated）**，星號 `*` 代表複數共軛（complex conjugate）。

### 2. 兩個必考步驟（直接背！）
::: example
**Step 1：證明 $S_g = |H|^2 S_f + S_n$（4 分送分題！）**
因為任何複數 $|z|^2 = z \cdot z^*$，所以展開 $S_g = E[|G|^2]$：
$$S_g = E[(HF+N)(HF+N)^*] = |H|^2 E[|F|^2] + E[|N|^2] + H\,E[FN^*] + H^*\,E[F^*N]$$
因為題目假設 **$E[FN^*] = 0$**（同埋其共軛 $E[F^*N] = 0$），最後兩項變 0，即得 **$S_g = |H|^2 S_f + S_n$**！

**Step 2：點解 Direct Inverse Filter 會失效？Wiener 點救？**
- **Direct Inverse Filter**（天真地直接除以 $H$）：$\hat{F} = \dfrac{G}{H} = F + \dfrac{N}{H}$。
  - 雜訊項係 $\dfrac{N}{H}$，佢嘅平均雜訊功率係 **$\dfrac{S_n}{|H|^2}$**。
  - **代入數字例子**（$H = 0.5, S_f = 16, S_n = 1$）：
    - $S_g = (0.5)^2(16) + 1 = \mathbf{5}$
    - Inverse 雜訊功率 $= \dfrac{1}{0.5^2} = \mathbf{4}$（雜訊被放大咗 4 倍！）
    - 當 $|H| \to 0$ 時，$\dfrac{S_n}{|H|^2} \to \infty$（雜訊無限爆炸淹沒原圖）；喺 $H = 0$ 更係 **undefined**（唔可以除以零）。
- **Wiener (MMSE) Filter**（喺分母加個安全墊 $S_n/S_f$，唔怕 $H=0$！）：
  $$\hat{F} = \left[\frac{H^*}{|H|^2 + S_n/S_f}\right] G \approx \left[\frac{H^*}{|H|^2 + K}\right] G$$
  - 上例 $H=0.5, S_n/S_f = 1/16 = 0.0625$ $\Rightarrow$ 增益 $= \dfrac{0.5}{0.25 + 0.0625} = \mathbf{1.6}$（唔會亂放大雜訊）。
  - **考場必問極限**：若冇雜訊（$S_n = 0$ 或 $K=0$），Wiener 退化為 **Direct Inverse Filter**（$G/H$）。
:::

---

## 套路 3（L8）：Entropy + Huffman 畫樹 + 壓縮比（20 分大題！）

### 1. 人話秒懂：咩係 Entropy 同 Huffman？
原本每個 pixel 都用 8 個 bit（例如 `00001010`）儲存好浪費。
- **Huffman Coding 概念**：好似摩斯密碼——**最常出現嘅灰階值俾最短嘅 0/1 碼**，罕見嘅俾長碼，就可以慳好多容量！
- **Entropy（資訊熵 $\hat{H}$）**：理論上**無損壓縮嘅極限下限**（平均每個 pixel 最少要幾多 bits）。你計出嚟嘅平均碼長 $L_{\text{avg}}$ **一定大過或等於 $\hat{H}$**！

### 2. 保姆級手算示範（由零畫樹到計完 4 個數！）
::: example
**題目**：一幅 8-bit 影像共 $32$ 像素（原大小 $b = 32 \times 8 = 256$ bits），各灰階出現次數：
`10: 12個`、`60: 8個`、`120: 6個`、`180: 4個`、`240: 2個`。

**Step 1：計每個符號機率 $p_k = \text{次數}/32$，再計 Entropy $\hat{H}$**
- $p = [12/32, 8/32, 6/32, 4/32, 2/32] = [0.375, 0.25, 0.1875, 0.125, 0.0625]$
- 計數機撳 $\log_2(p)$ 要用換底公式 **$\dfrac{\ln(p)}{\ln(2)}$**！例如 $-0.375 \times \dfrac{\ln(0.375)}{\ln(2)} = 0.5306$。
- 五項加埋：$\hat{H} = 0.5306 + 0.5000 + 0.4528 + 0.3750 + 0.2500 = \mathbf{2.108\text{ bits/pixel}}$。

**Step 2：畫 Huffman 樹（每次將「最細嗰兩個數」合埋一齊，細/左寫 `0`、大/右寫 `1`）**
- 起始列表（由細到大）：`240(2)`, `180(4)`, `120(6)`, `60(8)`, `10(12)`
- ① 合併最細兩個 `240(2)` [0] + `180(4)` [1] $\to$ 新節點 **N1(6)**。列表剩：`120(6)`, `N1(6)`, `60(8)`, `10(12)`
- ② 合併最細兩個 `120(6)` [0] + `N1(6)` [1] $\to$ 新節點 **N2(12)**。列表剩：`60(8)`, `10(12)`, `N2(12)`
- ③ 合併最細兩個 `60(8)` [0] + `10(12)` [1] $\to$ 新節點 **N3(20)**。列表剩：`N2(12)`, `N3(20)`
- ④ 最後合併 `N2(12)` [0] + `N3(20)` [1] $\to$ **Root(32)**。

```
               Root(32)
              0/      \1
           N2(12)     N3(20)
          0/   \1    0/    \1
       120(6) N1(6) 60(8)  10(12)
             0/  \1
          240(2) 180(4)
```
**Step 3：由樹頂（Root）一路行落樹葉，抄低經過嘅 0 同 1 就係碼字！**
- `10` $\to$ `11` (2 bits)；`60` $\to$ `10` (2 bits)；`120` $\to$ `00` (2 bits)；`180` $\to$ `011` (3 bits)；`240` $\to$ `010` (3 bits)。

**Step 4：計 4 個必考數值**
- 平均碼長 $L_{\text{avg}} = \sum p_k l_k = 0.375(2)+0.25(2)+0.1875(2)+0.125(3)+0.0625(3) = \mathbf{2.1875}$ bits/pixel（比 $\hat{H}=2.108$ 略大 ✓）
- 總編碼 bits $b' = 32 \times 2.1875 = \mathbf{70}$ bits
- 壓縮比 $CR = \dfrac{b}{b'} = \dfrac{256}{70} = \mathbf{3.657}$；相對冗餘度 $R_D = 1 - \dfrac{1}{CR} = 1 - \dfrac{1}{3.657} = \mathbf{0.727}$。
:::

::: exam
- **點解解碼唔需要分隔符？** "Huffman code is a **prefix-free (instantaneous, uniquely decodable) code**: every symbol is a **leaf node**, so **no codeword is a prefix of any other codeword**. Scanning left to right uniquely identifies each codeword's end."
- **壓縮系統三步**：**Mapper**（去 spatial redundancy，可逆）$\to$ **Quantizer**（去人眼唔覺嘅 irrelevant info，**不可逆**，所以 Decoder 冇 Inverse Quantizer！）$\to$ **Symbol Encoder**（去 coding redundancy，可逆）。
:::

---

## 套路 4（L8）：Delta Modulation (DM) 填表 + 兩種失真（20–30 分超易滿分！）

### 1. 人話秒懂：咩係 Delta Modulation？
想像你要用「樓梯級」去追住一條曲線 $f(n)$ 行，每行一步你只可以**向上行一級 ($+\zeta$)** 或者 **向下行一級 ($-\zeta$)**（因為只有兩個選擇，每步只需傳 1 個 bit！）。
- $f(n)$ = 真正目標高度；
- $\hat{f}(n)$ = 你依家企緊嘅高度（上一格嘅重建高度 $\dot{f}(n-1)$！**千祈唔好睇錯用 $f(n-1)$！**）；
- $e(n) = f(n) - \hat{f}(n)$ = 目標喺你上面（$>0$）定下面（$\le 0$）？
- $\dot{e}(n)$ = 決定上樓梯 ($+\zeta$) 定落樓梯 ($-\zeta$)；
- $\dot{f}(n) = \hat{f}(n) + \dot{e}(n)$ = 行完呢步後你嘅新高度！

::: example
**保姆級逐行手算示範（$\alpha=1$，樓梯級高度 $\zeta = 8$，起點 $\dot{f}(0) = 5$）**：
- **$n=1$（目標 $f(1)=10$）**：你企喺 `5` $\to$ 差 $e = 10 - 5 = +5 > 0$（目標喺上面！）$\to$ 上一級 $\dot{e}=+8$ $\to$ 新高度 $\dot{f}(1) = 5 + 8 = \mathbf{13}$；誤差 $10 - 13 = -3$。
- **$n=2$（目標 $f(2)=15$）**：你依家企喺 **`13`** $\to$ 差 $e = 15 - 13 = +2 > 0$ $\to$ 上一級 $+8$ $\to$ 新高度 $\dot{f}(2) = 13 + 8 = \mathbf{21}$；誤差 $15 - 21 = -6$。
- **$n=3$（目標 $f(3)=20$）**：你依家企喺 **`21`** $\to$ 差 $e = 20 - 21 = -1 \le 0$（目標喺下面！）$\to$ 落一級 $-8$ $\to$ 新高度 $\dot{f}(3) = 21 - 8 = \mathbf{13}$；誤差 $20 - 13 = +7$。
:::

::: exam
**兩種必考失真（直接想像行樓梯！）**：
1. **Slope overload（斜率過載）**：條曲線升得太急，每步升超過 $\zeta$，你上樓梯追唔上而落後。*English*: "$f(n)$ changes faster than $\zeta$ per step, so $\dot{f}(n)$ lags behind. **Cause: $\zeta$ is too small.**"
2. **Granular noise（顆粒雜訊）**：條曲線係平嘅，但你冇得企喺度唔郁（冇 0 輸出），逼住上完一級又落一級咁上下震。*English*: "$f(n)$ is nearly flat, yet the 1-bit quantizer must output $+\zeta$ or $-\zeta$ (never 0), causing oscillation around $f(n)$. **Cause: $\zeta$ is too large.**"
:::

---

## 套路 5（L9）：黑白形態學（Erosion / Dilation / Opening / Closing）

### 1. 人話秒懂：咩係 Binary Image $A$ 同 Structuring Element $B$？
- $A$ 係一張黑白格仔圖（`1` = 物件前景，`0` = 背景）。
- $B$ 係一個**小印章（Structuring Element, SE）**，上面標咗一個 `x` 做**原點（origin）**。

### 2. 保姆級 2D 網格示範（最防錯「檢查法」與「蓋章法」！）
::: example
設印章 $B$ 係 $1\times 2$ 橫條 `[(x), 1]`（即原點係左格，連埋右邊 1 格；偏移量 $\{(0,0), (0,1)\}$）。
原圖 $A$（$3\times 5$）：
$$\begin{bmatrix} 0 & 1 & 1 & 0 & 0 \\ 0 & 1 & 1 & 1 & 0 \\ 0 & 0 & 1 & 0 & 0 \end{bmatrix}$$
1. **Erosion（腐蝕 $A \ominus B$）＝「完全塞得入先留低」**：
   將印章 `x` 逐格放喺每個位置，問「**自己同右邊嗰格係咪全部都係 `1`？**」係就寫 `1`，唔係就 `0`：
   - Row 1：只有 `(1,2)` 自己係 1 且右邊 `(1,3)` 係 1 $\to$ `[0, 1, 0, 0, 0]`
   - Row 2：`(2,2)` 同 `(2,3)` 都滿足 $\to$ `[0, 1, 1, 0, 0]`
   - Row 3：`(3,3)` 右邊係 0，冇人滿足 $\to$ `[0, 0, 0, 0, 0]`
2. **Dilation（膨脹 $A \oplus B$）＝「見到 1 就蓋印章」（唔使手動反轉 $B$！）**：
   對 $A$ 入面**每一個 `1`**，將印章 `x` 對齊佢蓋落去（即令自己同右邊一格都變 `1`）：
   - Row 1 變 `[0, 1, 1, 1, 0]`；Row 2 變 `[0, 1, 1, 1, 1]`；Row 3 變 `[0, 0, 1, 1, 0]`。
3. **Opening（開運算 $A \circ B = (A \ominus B) \oplus B$）＝先腐蝕，再膨脹**：
   將第 1 步 Erosion 結果再蓋印章 $\to$ Row 1 `[0,1,1,0,0]`、Row 2 `[0,1,1,1,0]`、Row 3 `[0,0,0,0,0]`。**睇到嗎？Row 3 凸出嚟嗰粒孤立單格 `1` 被削走咗！**
4. **Closing（閉運算 $A \bullet B = (A \oplus B) \ominus B$）＝先膨脹，再腐蝕**：
   會填滿細縫同細孔！（**防錯**：如果第一步膨脹有 `1` 凸出圖框外，保留住嚟做第二步腐蝕，最後先切返圖框大細！）
:::

### 3. 必背 7 條公式（選擇題與短答秒殺）
- **Duality**：$(A\ominus B)^c = A^c \oplus \hat{B}$（$\hat{B}$ 係 $B$ 旋轉 $180^\circ$）
- **Opening**（$A\circ B \subseteq A$）：**切幼橋（breaks narrow bridges）、削細突起（eliminates thin protrusions）**；**Closing**（$A \subseteq A\bullet B$）：**連細縫（fills narrow gaps）、補細孔（fills small holes）**。兩者重複做結果不變（**idempotent**）。
- **Hit-or-Miss**：$(A\ominus B_1)\cap(A^c\ominus B_2)$（形狀偵測）；**Boundary**：$\beta(A) = A - (A\ominus B)$。
- **Hole Filling（填背景洞）**：$X_k = (X_{k-1}\oplus B)\cap I^c$；**Connected Components（抽前景物件）**：$X_k = (X_{k-1}\oplus B)\cap I$。
- **灰階形態學（Flat SE）**：Erosion = **Min filter**；Dilation = **Max filter**；**Gradient** $= (f\oplus b) - (f\ominus b)$；**Top-Hat** $= f - (f\circ b)$（暗底抽**亮**物 / 校正不均勻光照）；**Bottom-Hat** $= (f\bullet b) - f$（亮底抽**暗**物）。

---

## 套路 6（L10）：Otsu 門檻分割 + Canny 邊緣偵測 + Normalized Cut

### 1. 人話秒懂：咩係 Otsu's Method？
你想將一張灰階圖切成**兩類**：暗（背景 $C_1 = \{0 \dots k\}$）同光（前景 $C_2 = \{k+1 \dots L-1\}$）。邊個切點 $k$ 最好？
**Otsu 嘅想法**：試勻每個整數 $k$，計兩類之間嘅「分開程度」——**Between-class variance（類間方差）$\sigma_B^2(k)$**，揀令 $\sigma_B^2(k)$ **最大**嗰個 $k^*$！

- **符號翻譯**：$p_i =$ 灰階 $i$ 嘅比例（加埋等於 1）；$P_1(k) = \sum_{i=0}^k p_i$（暗類總比例）；$P_2 = 1 - P_1$（光類總比例）；$m(k) = \sum_{i=0}^k i\,p_i$（累積加權和）；$m_G = \sum_{i=0}^{L-1} i\,p_i$（全圖平均亮度）。

::: example
**保姆級示範（證明 + 手計一次識晒！）**：
1. **必考 3 行代數證明（A3 Q4(b)）**：證 $\sigma_B^2 = P_1(m_1-m_G)^2 + P_2(m_2-m_G)^2 = P_1 P_2(m_1 - m_2)^2$。
   - 已知 $P_1 + P_2 = 1$ 同 $m_G = P_1 m_1 + P_2 m_2$。
   - 所以 $m_1 - m_G = (1-P_1)m_1 - P_2 m_2 = P_2(m_1 - m_2)$；同理 $m_2 - m_G = P_1(m_2 - m_1)$。
   - 代入原式：$\sigma_B^2 = P_1 P_2^2(m_1-m_2)^2 + P_2 P_1^2(m_2-m_1)^2 = P_1 P_2(m_1-m_2)^2(P_2+P_1) = \mathbf{P_1 P_2(m_1-m_2)^2}$！
2. **手計示範**：設 4 個灰階 $i=0,1,2,3$ 嘅比例為 $p = [0.4, 0.1, 0.2, 0.3]$。
   - **Step 1**：計全圖平均 $m_G = 0(0.4) + 1(0.1) + 2(0.2) + 3(0.3) = \mathbf{1.4}$。
   - **Step 2**：對 $k=0,1,2$ 逐個代快公式 $\sigma_B^2(k) = \dfrac{[m_G P_1(k) - m(k)]^2}{P_1(k)[1 - P_1(k)]}$：
     - $k=0$：$P_1=0.4,\ m(0)=0 \Rightarrow \dfrac{(1.4\times 0.4 - 0)^2}{0.4\times 0.6} = \dfrac{0.3136}{0.24} = 1.307$
     - $k=1$：$P_1=0.4+0.1=0.5,\ m(1)=0+0.1=0.1 \Rightarrow \dfrac{(1.4\times 0.5 - 0.1)^2}{0.5\times 0.5} = \dfrac{0.36}{0.25} = \mathbf{1.440}$
     - $k=2$：$P_1=0.7,\ m(2)=0.1+2(0.2)=0.5 \Rightarrow \dfrac{(1.4\times 0.7 - 0.5)^2}{0.7\times 0.3} = 1.097$
   - **Step 3**：最大係 $k=1$ $\Rightarrow$ 最佳門檻 **$k^* = 1$**！（若多個 $k$ 並列最大，取平均；可分性 $\eta^* = \sigma_B^2(k^*)/\sigma_G^2$。）
:::

- **Canny Edge Detector 4 步（必背！）**：(1) **Gaussian smoothing**（先去噪）$\to$ (2) **Gradient magnitude & angle**（計邊緣強度同方向）$\to$ (3) **Nonmaxima suppression (NMS)**（沿梯度方向只留最高峰，令粗邊變 1-pixel 幼線）$\to$ (4) **Hysteresis double thresholding**（用 $T_H, T_L$：弱邊必須連通到強邊先保留，去假邊兼保連貫）。
- **Quadtree Split & Merge**：塊入面顏色唔一致（$Q=\text{FALSE}$）就切四份；切完再將相鄰同色塊合併。
- **Min-Cut vs Normalized Cut ($Ncut$)**：Min-cut 嘅缺點係**偏向切走邊角極細嘅孤立點（favors cutting small sets of isolated nodes）**；$Ncut(A,B) = \frac{\operatorname{cut}}{\operatorname{Assoc}(A,V)} + \frac{\operatorname{cut}}{\operatorname{Assoc}(B,V)}$ 除以總邊權重去懲罰細孤立點。

---

## 套路 7（L7）：RGB → HSI 色彩轉換（10 分計算送分題）

### 1. 人話秒懂：點解要轉 HSI？
電腦用 **RGB**（紅綠藍燈光強度），但人類睇顏色係分三樣嘢：
- **$H$ (Hue 色調)**：色環角度 $0^\circ$–$360^\circ$（紅 $=0^\circ$、綠 $=120^\circ$、藍 $=240^\circ$）。
- **$S$ (Saturation 飽和度)**：顏色幾純（`0` = 灰色冇彩度，`1` = 純色）。
- **$I$ (Intensity 亮度)**：純粹光暗（R, G, B 嘅平均值）。
**好處**：將**光暗 ($I$)** 同 **色彩 ($H, S$)** 分開（**decouples intensity from chromaticity**）！

::: example
**保姆級手算示範（計數機必須設喺 DEG 角度模式！）**：
將像素 $(R, G, B) = (60, 60, 180)$ 轉成 HSI：
1. **$I$（平均數）**：$I = \dfrac{60 + 60 + 180}{3} = \mathbf{100}$。
2. **$S$（純度）**：$S = 1 - \dfrac{3 \min(R,G,B)}{R+G+B} = 1 - \dfrac{3 \times 60}{300} = 1 - 0.6 = \mathbf{0.4}$。
3. **$\theta$（先計中間角）**：
   $$\cos\theta = \frac{\frac{1}{2}[(R-G)+(R-B)]}{\sqrt{(R-G)^2+(R-B)(G-B)}} = \frac{\frac{1}{2}[(0)+(-120)]}{\sqrt{0 + (-120)(-120)}} = \frac{-60}{120} = -0.5 \Rightarrow \theta = \arccos(-0.5) = 120^\circ$$
4. **防死最後一步（必 Check $B > G$！）**：因為 $B = 180 > G = 60$，必須用 **$H = 360^\circ - \theta = 360^\circ - 120^\circ = \mathbf{240^\circ}$**！（如果 $B \le G$ 就直接 $H = \theta$；如果 $R=G=B$ 係灰色就 $H=0, S=0$。）
5. **考場最愛問**：如果 $(R,G,B)$ 同時乘以常數 $c$（例如 $\times 0.5$）：**$H$ 同 $S$ 完全不變**（分子分母約掉），**只有 $I$ 乘以 $c$**！
:::

- **三大彩色處理鐵律**：彩色做 HE 只做 **HSI 嘅 $I$**（分開做 RGB 會色偏）；HSI 分割只用 **$H, S$**（唔用 $I$）；單一通道中雜訊要喺 **RGB** 去（轉 HSI 會令雜訊擴散去三個通道）。

---

## 套路 8（L11–L12）：影像配準 MI + GLCM + PCA + SIFT

### 1. L11 Image Registration（將兩張圖對齊去同一個坐標系）
- **幾何變換自由度**：3D Rigid（平移+旋轉）= **6 個參數**；3D Affine（加縮放+錯切）= **12 個參數（最少 4 對點）**；2D Affine = **6 個參數（最少 3 對點）**；Shearing（錯切）**保平行線，唔保長度同角度**。
- **點揀 4 大配準目標函數（背表！）**：
  - **SSD**（平方差，Minimize）：同模態影像，**極怕 outliers**。
  - **SAD**（絕對差，Minimize）：同模態影像，**比 SSD 抗 outliers**。
  - **CC**（相關係數，Maximize）：假設兩圖亮度有**線性關係**（如曝光唔同）。
  - **Mutual Information $MI = h(u)+h(v)-h(u,v)$**（Maximize）：**不同模態（Multi-modal，例如 CT 配準 MRI）唯一選擇**！對齊時 **joint entropy $h(u,v)$ 最小 $\Rightarrow$ MI 最大**。

### 2. L12 Feature Extraction（抽數字去形容一張圖/物件）
- **基本形狀**：**Circularity** $= \dfrac{4\pi A}{p^2}$（$A=$面積，$p=$周長，圓形 $=1$）；**Euler Number** $E = C - H$（$C=$連通物件數，$H=$孔洞數，例如字母 `B` 有 1 個物件 2 個洞 $\Rightarrow E = 1-2 = -1$）。
- **點解要學 GLCM？** 因為普通 Histogram **冇像素空間排列資訊（no spatial relationships）**。

::: example
**GLCM 10 秒保姆手計示範**：
設 $2\times 3$ 圖只得灰階 `0` 同 `1`：$\begin{bmatrix} 0 & 1 & 1 \\ 1 & 0 & 1 \end{bmatrix}$，算子 $Q =$「右邊緊鄰一格」。
- 橫排逐對讀「(左格, 右格)」：第一行有 `(0,1)` 同 `(1,1)`；第二行有 `(1,0)` 同 `(0,1)`（總共 4 對）。
- 填 $2\times 2$ 矩陣（Row = 左格，Col = 右格）：`(0,0)` 出現 0 次、`(0,1)` 出現 **2** 次、`(1,0)` 出現 **1** 次、`(1,1)` 出現 **1** 次 $\Rightarrow G = \begin{bmatrix} 0 & 2 \\ 1 & 1 \end{bmatrix}$；全部除以總對數 4 就係歸一化 GLCM！
:::

- **PCA（降維）重建誤差（超簡單！）**：特徵值 $\lambda_1 \ge \lambda_2 \ge \dots \ge \lambda_n$ 代表每個主軸帶有幾多資訊量。如果 4D 數據 $\lambda = [12, 5, 2, 1]$ 降去 $k=2$ 維（留最大兩個、丟最細兩個）：
  - **重建誤差 $\text{MSE} =$ 被丟棄特徵值之和** $= 2 + 1 = \mathbf{3}$！
  - **保留方差百分比** $= \dfrac{12+5}{12+5+2+1} = \dfrac{17}{20} = \mathbf{85\%}$！
- **SIFT 4 大步驟（記 4 個必考數字：26、0.03、10、128）**：
  1. 喺多尺度 **DoG** 金字塔搵極值（同周圍 **26 個鄰居**比）；
  2. 精修位置並剔除低對比度點（**$|D(\hat{\mathbf{x}})| < 0.03$**）同邊緣點（Hessian 特徵值比 **$r > 10$**）；
  3. 分配主方向（實現**旋轉不變**）；
  4. 砌成 **$4 \times 4 \times 8 = 128$-D** 單位歸一化描述子。

---

## 套路 9（L13）：影像分類（Min-Distance / Perceptron / CNN）

::: example
**保姆級三合一示範（全部小學加減乘除！）**：
1. **Minimum-Distance Classifier（畫兩點之間嘅垂直平分線）**：
   已知兩類中心 $\mathbf{m}_1 = [4, 2]^T$、$\mathbf{m}_2 = [2, 0]^T$。套公式 $d_j(\mathbf{x}) = \mathbf{x}^T\mathbf{m}_j - \frac{1}{2}\|\mathbf{m}_j\|^2$：
   - $d_1(\mathbf{x}) = 4x_1 + 2x_2 - \frac{1}{2}(4^2 + 2^2) = 4x_1 + 2x_2 - 10$
   - $d_2(\mathbf{x}) = 2x_1 + 0x_2 - \frac{1}{2}(2^2 + 0^2) = 2x_1 - 2$
   - 兩式相減令等於 0 就是決策邊界：$d_1 - d_2 = \mathbf{2x_1 + 2x_2 - 8 = 0}$！
   - 測試新點 $\mathbf{x}=[2, 3]^T$：代入得 $2(2)+2(3)-8 = +2 > 0 \Rightarrow$ 分入 **$c_1$**（$<0$ 則 $c_2$）。
2. **Perceptron 權重更新（分錯先改，分啱唔改！）**：
   喺特徵尾加個 `1` 包埋 bias。設 $\alpha = 1$、初始 $\mathbf{w}(1)=[0,0,0]^T$，樣本 $\mathbf{y}_1=[3,3,1]^T \in c_1$、$\mathbf{y}_2=[1,1,1]^T \in c_2$：
   - 規則：$c_1$ 希望 $\mathbf{w}^T\mathbf{y} > 0$（若 $\le 0$ 即錯分 $\Rightarrow \mathbf{w} \leftarrow \mathbf{w} + \alpha\mathbf{y}$）；$c_2$ 希望 $< 0$（若 $\ge 0$ 即錯分 $\Rightarrow \mathbf{w} \leftarrow \mathbf{w} - \alpha\mathbf{y}$）。
   - $k=1$：$\mathbf{w}^T\mathbf{y}_1 = 0 \le 0$（錯）$\Rightarrow \mathbf{w}(2) = [0,0,0]^T + [3,3,1]^T = \mathbf{[3,3,1]^T}$。
   - $k=2$：$\mathbf{w}^T\mathbf{y}_2 = 3+3+1 = 7 \ge 0$（錯）$\Rightarrow \mathbf{w}(3) = [3,3,1]^T - [1,1,1]^T = \mathbf{[2,2,0]^T}$。
   - **必考弱點**：單層 Perceptron 只畫到一條直線，**搞唔掂 XOR**（非線性可分），必須用 **Multi-layer NN (MLP) + 非線性激活函數**。
3. **CNN 輸出尺寸公式**：輸入 $N\times N$、卷積核 $F\times F$、補邊 $P$、步長 $S$ $\Rightarrow$ 輸出邊長 $O = \left\lfloor\dfrac{N - F + 2P}{S}\right\rfloor + 1$。
   - 例：$32\times 32$ 經 $5\times 5$ Conv ($P=0,S=1$) $\Rightarrow (32-5+0)/1 + 1 = \mathbf{28\times 28}$；再經 $2\times 2$ Max-Pool (stride 2) $\Rightarrow 28/2 = \mathbf{14\times 14}$。
   - **兩大概念**：Pooling 提供 **translational invariance（平移不變性）**；防 **Overfitting** 靠 **Data Augmentation + Dropout**。
:::

---

## 套路 10（L3）：Histogram Equalization (HE) & Specification

### 1. 人話秒懂：咩係 Histogram 同 HE？
**Histogram（直方圖）** 就係統計每個灰階值 $r_k$ 有幾多粒像素 $n_k$。如果張相太暗（全部像素擠喺 0, 1, 2），**HE** 就係將佢哋均勻拉開去成個 $[0, L-1]$ 範圍增強對比度！

::: example
**保姆級 4 步填表（2-bit 圖，$L-1 = 3$，總共 $MN = 100$ 像素）**：
| 原灰階 $r_k$ | 像素數 $n_k$ | 比例 $p_k = n_k/100$ | 累積比例 $\text{CDF}$ | $\text{CDF} \times 3$ | 四捨五入 $s_k$ |
|---:|---:|---:|---:|---:|---:|
| 0 | 50 | 0.50 | 0.50 | 1.50 | **2** |
| 1 | 30 | 0.30 | 0.80 | 2.40 | **2** |
| 2 | 15 | 0.15 | 0.95 | 2.85 | **3** |
| 3 | 5 | 0.05 | 1.00 | 3.00 | **3** |

- **最後必做「合併 bins」**：$r=0$ 同 $r=1$ 都去咗 $s=2$，所以新直方圖：`s=0: 0`、`s=1: 0`、`s=2: 50+30=80`、`s=3: 15+5=20`（總和仍係 100 ✓）！
- **Histogram Specification（指定目標分佈）**：只係把最後一步改成代目標反函數 $z_k^* = G^{-1}(\text{CDF})$（例如題目給 $G(z)=z^2/49 \Rightarrow z_k^* = 7\sqrt{\text{CDF}}$），最後先 `round`！
- **必考短答**：HE 係咪永遠好？**"No. HE may amplify background noise or reduce/wash out useful small details."**
- **太暗（如 Fourier 頻譜）** $\to$ **Log 或 $\gamma < 1$**；**太光泛白（washed-out）** $\to$ **$\gamma > 1$**。
:::

---

## 套路 11（L2 & L4）：4/8/m-path + Convolution 反轉 180°

- **L2 距離與路徑**：$D_4 = |x-u|+|y-v|$（只能上下左右），$D_8 = \max(|x-u|,|y-v|)$（可斜行），Path length = **步數（經過格數 $- 1$）**。
  - **m-path 唯一規則**：由 $p$ 斜行去 $q$ 時，望吓佢哋共用嗰兩個「十字鄰居」——**只要其中一格屬於 $V$，就唔准斜行（一定要行 L 字直角）**！
- **L4 Correlation vs Convolution**：
  - **Correlation**：將 $3\times 3$ kernel 直接疊喺影像上，9 格對應相乘再相加。
  - **Convolution**：**先將 kernel 上下顛倒、左右顛倒（rotate 180°）**，再對應相乘相加！
  - 例如 $w = \begin{bmatrix} 1 & 2 & 1 \\ 0 & 0 & 0 \\ -1 & -2 & -1 \end{bmatrix}$ 轉 $180^\circ$ 變 $\begin{bmatrix} -1 & -2 & -1 \\ 0 & 0 & 0 \\ 1 & 2 & 1 \end{bmatrix}$（剛好變負號！）。
  - **Separable speedup** $= \dfrac{mn}{m+n}$（$3\times 3$ 即 $9/6 = 1.5$ 倍）；**Laplacian 銳化**：如果中心係負數（`-4` 或 `-8`），用減號 **$g = f - \nabla^2 f$**！

---

## 套路 12（L5）：4-point DFT 快捷式 + 睇圖認 Filter 速查表

### 1. 4-point DFT 10 秒套公式（完全唔使計 $\cos/\sin$！）
記住 $j = \sqrt{-1}$，$F^*(1)$ 就係把 $F(1)$ 入面 $j$ 前面個正負號反轉：
$$F(0)=f_0+f_1+f_2+f_3,\quad F(1)=(f_0-f_2)-j(f_1-f_3),\quad F(2)=f_0-f_1+f_2-f_3,\quad F(3)=F^*(1)$$

::: example
**即場示範（2022 真題）**：$f = [3, 2, 5, 7]$：
- $F(0) = 3+2+5+7 = \mathbf{17}$
- $F(1) = (3-5) - j(2-7) = -2 - j(-5) = \mathbf{-2 + 5j}$
- $F(2) = 3-2+5-7 = \mathbf{-1}$
- $F(3) = F^*(1) = \mathbf{-2 - 5j}$
:::

### 2. 頻域睇圖認 Filter 速查表（直接背！）
- **Phase Swap（幅值同相位交換）**：用張 A 嘅 Magnitude + 張 B 嘅 Phase 重建 $\Rightarrow$ 出嚟張圖睇落似 **B（用咗佢 Phase 嗰張！）**，因為 Phase 決定物體邊緣同結構位置。
- **ILPF / IHPF（Ideal）**：有明顯一圈圈波紋（**ringing**）；**GLPF / GHPF（Gaussian）**：完全**冇 ringing**；**BLPF（Butterworth）**：喺截止頻率 $D = D_0$ 時 **$H = 0.5$**。
- **$D_0$ 愈細**：Lowpass 濾走愈多高頻 $\Rightarrow$ **愈模糊**；Highpass 保留愈多頻率 $\Rightarrow$ **留低愈多原圖內容**。

---

## 🎯 讀完即做：4 條終極驗收（全對 = 已過 60% 及格線！）

1. **Q1 (L6)**：像素窗口有 8 個 `4` 同 1 個 `0`（pepper），用 $Q=+1$ 定 $Q=-1$ 嘅 Contraharmonic 去走粒 `0`？
::: answer 顯示答案 Q1
**$Q = +1$**（口訣 **P 對 P**：Positive $Q$ removes Pepper！用 $Q=-1$ 會除以 0 令整格變黑）。
:::

2. **Q2 (L7)**：$(R,G,B)=(60,60,180)$ 算出 $\theta=120^\circ$，咁 $H$ 係幾多？若 RGB 全部乘 2，$S$ 會點變？
::: answer 顯示答案 Q2
因 $B=180 > G=60$，所以 $H = 360^\circ - 120^\circ = \mathbf{240^\circ}$。RGB 全部乘 2 後，**$S$ 不變**（只有 $I$ 變 2 倍）。
:::

3. **Q3 (L8 & L10)**：Delta Modulation 平緩區上下震盪叫咩失真？Min-cut 點解唔好用、要改用 Normalized Cut？
::: answer 顯示答案 Q3
- DM 平緩區震盪：**Granular noise**（cause: $\zeta$ too large）。
- Min-cut 缺點：**favors cutting small sets of isolated nodes**；$Ncut$ 透過除以 $\operatorname{Assoc}(A,V)$ 懲罰細孤立點。
:::

4. **Q4 (L11–13)**：CT 配準 MRI 揀咩 objective function？4D PCA 特徵值 `[10, 6, 3, 1]` 降到 2D 嘅 MSE 係幾多？$28\times 28$ 經 $3\times 3$ Conv ($P=0,S=1$) 輸出幾大？
::: answer 顯示答案 Q4
- CT-MRI（multi-modal）：**Mutual Information (MI)**。
- PCA MSE $= 3 + 1 = \mathbf{4}$。
- CNN Conv 輸出 $= (28-3+0)/1 + 1 = \mathbf{26\times 26}$。
:::
