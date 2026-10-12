# L2 Image Fundamentals（影像基礎）

> **考試比重：中（★★☆）**｜建議用時：45 分鐘｜必計：**4/8/m-path、D4 / D8 / De / Dm**、storage bits、$f=i\cdot r$｜必背：sampling vs quantization、false contouring、cones vs rods、Mach band、simultaneous contrast。
> Assignment 1 Problem 2（adjacency + distance，15 分）完全出自本章 → 今年好大機會再考。

本章四大部分：① Human visual system ② Image acquisition ③ Image representation ④ Basic relationships among pixels。

---

## 1. Human Visual System（HVS，人類視覺系統）

**Eye** = sensory organ；**Central nervous system**（optic nerve → lateral geniculate nucleus → visual cortex）= respond, detect and process visible light。

### 1.1 Structure of Human Eye（三層 membrane + lens）

| 結構 | 功能（英文關鍵句） |
|---|---|
| **Cornea and sclera**（最外層） | Cornea：*tough and transparent tissue covering the (anterior) surface of the eye, and protects the eye*。Sclera：包住眼球其餘部分的不透明膜。 |
| **Choroid**（中層） | *Contains a network of blood vessels providing nutrition to the eye*。前端分成 ciliary body 同 **iris**：iris *controls the amount of light entering the eye by varying its central opening*（pupil 大細）。 |
| **Retina**（最內層） | 有 light receptors：**cones 和 rods**。*Light from an object is imaged on the retina.* **Fovea** = central portion of the retina。 |
| **Lens** | *Refracts light to be focused on the retina*；*changes the focal length of the eye to focus on objects at various distances*（靠改變 lens 的形狀）。 |

### 1.2 Cones vs Rods（★★ 必背對比表）

| | **Cones** | **Rods** |
|---|---|---|
| 數量 | **6–7 million** | **75–150 million** |
| 功能 | Resolve **colour and fine details**；high spatial acuity | **Vision at low light levels** |
| 分佈 | **Most dense in the centre of the retina (fovea)** | Most dense at **~20° off the fovea** |
| 光線條件 | Active at higher light levels → **photopic vision**（bright-light vision） | → **scotopic vision**（dim-light vision） |

- **Blind spot**：*absence of receptors*（optic nerve 離開眼球的位置）。

::: tip
記法：**C**ones = **C**olour + **C**entre；**R**ods = **R**eally dark（夜視）。photo**p**ic = **p**hoto（光）；**s**cotopic = **s**hadow。
:::

### 1.3 Image Formation in the Eye

- *Light receptors (cones and rods) transform light energy into electrical pulses which are finally decoded by the brain.*
- Focusing at different distances is achieved by **varying the shape of the lens**（相機就係郁 lens 位置）。Focal length 約 **14–17 mm**；**對遠物 focal length 較大（~17 mm）**。

::: example
**例題（retinal image size，相似三角形）**：一棵 15 m 高的樹，距離眼睛 100 m，focal length = 17 mm。Retina 上影像高度 $h$？

$$\frac{15}{100} = \frac{h}{17} \;\Rightarrow\; h = 2.55\ \text{mm}$$
:::

### 1.4 Brightness Discrimination：Perceived brightness is NOT a simple function of intensity（★ 概念題）

1. **Mach band effect**：在亮度階梯的邊界，人眼會見到 **overshoot / undershoot**（邊界附近似乎有較亮 / 較暗的帶），但實際 intensity 係平的。
2. **Simultaneous contrast**：同一個灰色正方形，**背景越亮，正方形看起來越暗**（inside appears darker as the background becomes lighter）。
3. **Optical illusions**：眼睛會「看到」**non-existing details**（例如 **Kanizsa triangle**，1955）或 **wrong geometrical properties**；Einstein / Marilyn Monroe hybrid image（近看 Einstein、遠看 Monroe）。

::: exam
Perceived brightness is not a simple function of intensity: the visual system tends to undershoot or overshoot around the boundary of regions of different intensities (**Mach bands**), and a region's perceived brightness depends on its background (**simultaneous contrast**).
:::

---

## 2. Image Acquisition（影像擷取）

**流程：Source of Energy →（reflection / transmission）→ Sensor →（digitization）→ Digital Image**

- **Illumination source**：Sun、radar、infrared、ultrasound、X-ray system 等。
- *Incoming energy is first transformed into **voltage** through a sensor, and then digitized to an image.*

### 2.1 Sensor 三種排列

| 類型 | 說明 | 優缺點 / 例子 |
|---|---|---|
| **Single sensing element** | 例如 **photodiode**：*output voltage is proportional to light intensity*；前面加 filter 提高選擇性 | 要配 **mechanical motion**（drum rotation + lead screw 左→右移動）先砌到 2D 圖：**Pros: inexpensive；Cons: slow and not portable** |
| **In-line sensor strip** | 一行 sensors | **Linear strip**：每次直線移動得一行（flatbed scanner、**airborne imaging**）；**Circular (ring) strip**：**medical CT**，X-ray source 旋轉 → **cross-sectional images of 3D objects** |
| **Sensor arrays**（2D） | **Dominant arrangement in digital cameras** | **CCD (Charge-Coupled Device)**：*the response of each sensor is proportional to the integral of the light energy projected onto the surface of the sensor* |

### 2.2 Image Formation Model（★★ 公式必背）

$$f(x,y) = i(x,y)\, r(x,y)$$

| 符號 | 意思 | 範圍 |
|---|---|---|
| $f(x,y)$ | Energy received by the imaging system | $0 \le f < \infty$ |
| $i(x,y)$ | **Illumination**（光源照到幾多） | $0 \le i(x,y) < \infty$ |
| $r(x,y)$ | **Reflectance**（物件反射幾多） | $0 \le r(x,y) \le 1$（0 = total absorption，1 = total reflection） |

- *This equation also applies to image formation through **transmission** (e.g., chest X-ray): replace reflectance with **transmittance**.*
- 例：green objects reflect light with wavelength primarily in **500–570 nm**。
- **Typical illumination**（unit：lumen/m²）：Sunny day **90,000**；Cloudy day **10,000**；Office **1,000**；Night（full moon）**0.1**。
- **Typical reflectance**：Black velvet **0.01**；Stainless steel **0.65**；Flat-white wall paint **0.80**；Snow **0.93**。

::: example
Office 照明下的白牆：$f = 1000 \times 0.8 = 800$ lm/m²；陰天下的不鏽鋼：$f = 10000 \times 0.65 = 6500$。
:::

### 2.3 Sampling and Quantization（★★★ 必背定義）

::: exam
**Sampling:** digitizing the **coordinate values** $(x, y)$.
**Quantization:** digitizing the **amplitude (intensity) values**.
Digitization (spatial sampling and amplitude quantization) implies that a digital image is only an **approximation** of a continuous real scene.
:::

- Sampling 決定 **spatial resolution**（有幾多個 pixels）；Quantization 決定 **intensity resolution**（每個 pixel 有幾多個 gray levels）。
- 每個 element（pixel）都有 **a particular location and a value**。

---

## 3. Image Representation（影像表示法）

### 3.1 座標慣例（★ 計數題必用）

$$f(x,y),\quad x = 0,1,\dots,M-1 \text{（rows）},\quad y = 0,1,\dots,N-1 \text{（columns）}$$

- 原點 **(0,0) 在左上角**；$x$ 向下（rows），$y$ 向右（columns）。Image 大小 $M\times N$，共 $MN$ pixels。
- **本科 Assignment 規定：pixel coordinates = (row, column)。** 試題通常用 1-based 表格 —— 看清楚題目的 x/y 標示！

$$f = \begin{bmatrix} f(0,0) & \cdots & f(0,N-1)\\ \vdots & \ddots & \vdots\\ f(M-1,0) & \cdots & f(M-1,N-1)\end{bmatrix}$$

### 3.2 Intensity levels 同 storage（★★ 計數）

- Gray levels 數量 $L = 2^k$（for digital storage and quantizing hardware），levels 係 **equally spaced integers in $[0, L-1]$**。
- **Storage：$b = M \times N \times k$ bits**（實際因 compression 會少啲）。Typically $k=8$，$L = 256$。
- Larger $L$ can discriminate **smaller intensity changes**。

::: example
1. 1024×1024、8-bit：$b = 1024\times1024\times8 = 8{,}388{,}608$ bits $= 1{,}048{,}576$ bytes = **1 MB**。
2. 512×512、$L=64$ → $k=6$：$b = 512\times512\times6 = 1{,}572{,}864$ bits $=196{,}608$ bytes。
3. 一張 3-bit 圖：$L = 2^3 = 8$，intensity 範圍 $[0,7]$。
:::

### 3.3 False contouring（★★ 必背）

- 減少 intensity levels（L = 256 → 128 → … → 2），smooth 區域會出現**假的等高線狀邊界**。
- *Reducing the intensity levels (insufficient intensity resolution) will cause **false contouring**: ridge-like structures appear in areas of smooth intensity variation.*（slides 例子：L ≤ 16 開始明顯。）

### 3.4 Three ways to represent an image

1. **Image plotted as a surface**（3D 曲面，z = intensity）
2. **Display as a visual intensity array**（平時看的圖）
3. **2-D numeric array (matrix)**（電腦處理用；slides 例子 intensity 0.0–1.0）

**Common formats**：**Gray-scale**（1 value per pixel）、**Colour RGB**（3 values per pixel）、**RGBA**（Red, Green, Blue, **Alpha = opacity**；4 values per pixel）。

### 3.5 Spatial Resolution vs Intensity Resolution（★★ 對比）

| **Spatial resolution** | **Intensity resolution** |
|---|---|
| **Smallest discernible detail** | **Smallest discernible change in intensity level** |
| Line pairs per unit distance / dots (pixels) per unit distance；美國用 **dpi** | 用 **number of levels 或 number of bits** 描述 |
| 太低 → 失去細節、blocky（930 → 72 dpi 例子） | 太低 → **false contouring** |

### 3.6 Image Resolution 的誤解

- **Pixel count ($M\times N$) is commonly, but not so accurately, called the resolution.**
- **Pixel has no size** → digital image 沒有 physical size；要印出來（例如 4×6 photo）先計 "effective size" of pixel。
- **More pixels ≠ better quality**：可以用 **interpolation** 人工加 pixels（**digital zoom**），例如 36×50 → 360×500，但**唔會增加細節**。

---

## 4. Basic Relationships between Pixels（★★★ 本章最重要，必計）

### 4.1 Neighbors of a pixel $p=(x,y)$

| 名稱 | 包括 | 圖示 |
|---|---|---|
| **4-neighbors $N_4(p)$** | $(x\pm1,y)$、$(x,y\pm1)$ | 上下左右 |
| **Diagonal neighbors $N_D(p)$** | $(x\pm1,y\pm1)$ | 四個斜角 |
| **8-neighbors $N_8(p)$** | $N_4(p)\cup N_D(p)$ | 周圍 8 格 |

### 4.2 Adjacency（設 $V$ = 用來定義 adjacency 的 intensity 值集合，例如 binary 圖 $V=\{1\}$）

兩個 pixels $p, q$（值都屬於 $V$）：

1. **4-adjacent**：$q \in N_4(p)$
2. **8-adjacent**：$q \in N_8(p)$
3. **m-adjacent（mixed）**：
   - $q \in N_4(p)$，**或**
   - $q \in N_D(p)$ **且** $N_4(p)\cap N_4(q)$ **沒有任何值屬於 $V$ 的 pixel**。

::: why
**點解要 m-adjacency？** 8-adjacency 會產生 **ambiguity（多條路徑 / 迴路）**。例如 slides 例子（$V=\{1\}$）：

| 0 | 1 | 1 |
|---|---|---|
| 0 | **p=1** | 0 |
| 0 | 0 | 1 |

8-adjacency 下，p 去右上角可以直接斜行，亦可以經上面的 1 → 出現兩條路。m-adjacency 規定：**如果兩個斜角 pixel 有共同的 4-neighbor 屬於 V，就唔准斜行**（要行 4-連接的路）。所以 p→右上角 ✗（共同 4-neighbor「上面的 1」屬 V），p→右下角 ✓（共同 4-neighbors 都係 0）。
:::

::: exam
m-adjacency is a modification of 8-adjacency introduced to **eliminate the ambiguities (multiple paths) that often arise when 8-adjacency is used**.
:::

### 4.3 Path, Connectivity, Region, Boundary

- **Digital path** from $p=(x_0,y_0)$ to $q=(x_n,y_n)$：*a sequence of **distinct** pixels $(x_0,y_0),(x_1,y_1),\dots,(x_n,y_n)$ where $(x_i,y_i)$ and $(x_{i-1},y_{i-1})$ are adjacent, $1\le i\le n$*。
  - **Length of the path = $n$**（= 步數 = pixel 數 − 1）。
  - 若 $(x_0,y_0)=(x_n,y_n)$ → **closed path**。
  - 用邊種 adjacency 就叫 **4-path / 8-path / m-path**。
- **Connected**：設 $S$ 為一組 pixels；若 $p, q$ 之間存在一條**完全由 $S$ 內 pixels 組成**的 path，則 $p, q$ connected in $S$。
- **Connected component**：與 $p$ 在 $S$ 中相連的所有 pixels。
- **Connected set**：$S$ **只有一個** connected component。
- **Region**：$R$ 是 image 的子集，若 $R$ 是 **connected set** 則 $R$ 是 region。
- **Adjacent regions**：$R_i \cup R_j$ 是 connected set → adjacent；否則 **disjoint**。（講 regions 時只用 **4- 或 8-adjacency**。）
  - 例：兩區只靠一個**斜角**相連 → 用 8-adjacency 係 adjacent，用 4-adjacency 係 disjoint。
- **Boundary（border / contour）of region $R$**：*the set of pixels in $R$ that are adjacent to pixels in the complement of $R$* ⇔ *the set of pixels each of which has **at least one background neighbor***。
  - 注意：如果某 pixel 只有**斜角**接觸 background，用 4-adjacency 判斷佢**唔係** boundary，用 8-adjacency 就**係**。所以 region 與 background 之間通常用 **8-adjacency** 去定 boundary。
  - **Inner boundary**：boundary pixels 在 region 內；**Outer boundary**：*the boundary pixels in the background*（圍住 region 的 background pixels，例如單 pixel 寬的線，outer boundary 先會形成 closed path）。

### 4.4 Distance Measures（★★★ 必計）

設 $p=(x,y)$、$q=(u,v)$：

| Distance | 公式 | $D=1$ 的點 / 等距輪廓 |
|---|---|---|
| **Euclidean** $D_e$ | $\sqrt{(x-u)^2+(y-v)^2}$ | 圓形 |
| **$D_4$（city-block）** | $\lvert x-u\rvert+\lvert y-v\rvert$ | $D_4=1$ 就係 $N_4$；等距輪廓為**菱形（diamond）** |
| **$D_8$（chessboard）** | $\max(\lvert x-u\rvert,\lvert y-v\rvert)$ | $D_8=1$ 就係 $N_8$；等距輪廓為**正方形（square）** |
| **$D_m$** | **Shortest m-path** 的長度 | 視乎 pixel 值 |

$D_4$ 等距輪廓（中心 0）：
```
    2
  2 1 2
2 1 0 1 2
  2 1 2
    2
```
$D_8$ 等距輪廓：
```
2 2 2 2 2
2 1 1 1 2
2 1 0 1 2
2 1 1 1 2
2 2 2 2 2
```

::: key
- **$D_4$、$D_8$、$D_e$ 只取決於座標**，*independent of any paths that might exist between the points*（同 pixel 值無關）。
- **$D_m$ 取決於沿路 pixel 的值同埋佢哋 neighbors 的值**（因為 m-adjacency 要檢查共同 4-neighbors）。
- 永遠有 $D_8 \le D_e \le D_4$。最短 4-path 長度 $\ge D_4$；最短 8-path 長度 $\ge D_8$（如果有阻擋就更長）。
:::

<!-- private -->
::: example
**例 1（Assignment 1 P2c）**：$r=(1,1)$、$a=(1,6)$、$b=(4,4)$。
- $D_4(r,a)=0+5=5$，$D_8(r,a)=\max(0,5)=5$
- $D_4(r,b)=3+3=6$，$D_8(r,b)=\max(3,3)=3$
- 用 $D_4$：$a$ 較近（5<6）；用 $D_8$：$b$ 較近（3<5）。原因：$D_4$ 只准上下左右，斜行一步要算 2；$D_8$ 斜行一步只算 1，而 $b$ 剛好在 $r$ 的對角方向。
- （$D_e(r,a)=5$，$D_e(r,b)=\sqrt{18}\approx4.24$）
:::
<!-- /private -->

::: example
**例 <!-- private -->2<!-- /private --><!-- public: 1 -->（slides p.70，$D_m$）**：排列如下，設 $p, p_2, p_4$ 的值 = 1（$V=\{1\}$），未標示的位置 = 0：
```
      p3  p4
  p1  p2
  p
```
- $p_1=p_3=0$：$p \to p_2 \to p_4$，$D_m = 2$（兩次斜行都合法，因為共同 4-neighbors 都唔屬 V）
- $p_1=1, p_3=0$：$p\to p_1\to p_2\to p_4$，$D_m=3$（$p\to p_2$ 斜行不合法，因為 $p_1\in V$）
- $p_1=1, p_3=1$：$p\to p_1\to p_2\to p_3\to p_4$，$D_m=4$
:::

### 4.5 計 shortest 4/8/m-path 的標準步驟（★★★ 考試用）

1. 標出所有值屬於 $V$ 的格（其他格當牆）。
2. **4-path**：只可上下左右。由 $p$ 做 BFS（一層層擴散），數到 $q$ 的步數；如果 $p$ 的 4-connected component 去唔到 $q$ → **no 4-path**（要講原因：p 的 4-neighbors 不在 V…）。
3. **8-path**：八個方向都可以，同樣 BFS。下限 = $D_8(p,q)$。
4. **m-path**：每次想**斜行**，先檢查兩格的**共同 4-neighbors**（即構成那個 2×2 方塊的另外兩格）：只要其中一格屬於 $V$，**就唔准斜行**，必須繞 4-步。
5. 答案寫：path 經過的座標序列 + length（步數）。

<!-- private -->
::: example
**例 3（Assignment 1 P2，$p=(3,6)$、$q=(6,5)$，(row, col)）**
```
     c1 c2 c3 c4 c5 c6
r1:   1  2  0  3  2  1
r2:   0  2  2  3  0  1
r3:   1  0  2  1  2  2   ← p=(3,6)=2
r4:   2  2  3  0  1  0
r5:   3  1  2  2  2  3
r6:   1  0  1  3  2  2   ← q=(6,5)=2
```
**(a) $V=\{0,1,2\}$：**
- 4-path：$(3,6)\to(4,6)\to(4,5)\to(5,5)\to(6,5)$，值 2,0,1,2,2 都屬 V → **length 4**（$=D_4(p,q)=3+1=4$，所以必定最短）。
- 8-path：$(3,6)\to(4,6)\to(5,5)\to(6,5)$ → **length 3**（$=D_8=3$，最短）。
- m-path：試長度 3 的所有可能：$(3,6)\to(4,5)$ 斜行 ✗（共同 4-nbr $(3,5)=2,(4,6)=0$ 屬 V）；$(4,6)\to(5,5)$ 斜行 ✗（$(4,5)=1$ 屬 V）；$(5,6)=3$ 不屬 V ✗。所以最短 m-path = **length 4**（同 4-path）。

**(b) $V=\{2,3\}$：**
- 4-path：**不存在**。$p$ 的 4-neighbors 只有 $(3,5)=2$ 屬 V；$(3,5)$ 的其他 4-neighbors $(2,5)=0,(4,5)=1,(3,4)=1$ 都唔屬 V → $p$ 的 4-component 只有 $\{(3,6),(3,5)\}$，到唔到 $q$。
- 8-path：$(3,6)\to(3,5)\to(2,4)\to(3,3)\to(4,3)\to(5,4)\to(6,5)$ → **length 6**。
- m-path：$(3,6)\to(3,5)\to(2,4)\to(2,3)\to(3,3)\to(4,3)\to(5,3)\to(5,4)\to(6,4)\to(6,5)$ → **length 9**。
  （$(3,5)\to(2,4)$ 斜行 OK：共同 4-nbrs $(2,5)=0,(3,4)=1$ 都唔屬 V；但 $(2,4)\to(3,3)$ ✗ 因 $(2,3)=2$；$(4,3)\to(5,4)$ ✗ 因 $(5,3)=2$；$(5,4)\to(6,5)$ ✗ 因 $(5,5),(6,4)$ 屬 V → 每個都要多行一步。）
:::
<!-- /private -->

<div class="demo" data-demo="paths"></div>

::: warn
**常見錯誤：**
1. Path length 數 pixel 數（錯）→ 應該數**步數**（pixel 數 − 1）。
2. 忘記檢查 path 上**每一格**的值是否屬於 $V$（包括 $p, q$ 本身）。
3. m-path 斜行時忘記檢查共同 4-neighbors。
4. 搞亂 (row, col) 同 (x, y)：本科 $x$ = row，$y$ = column。
5. 以為 $D_4/D_8$ 會受 pixel 值影響 —— 唔會，只有 $D_m$（同實際 path）先會。
:::

---

## ✅ 本章 Checklist

- [ ] Cones vs rods（數量、功能、分佈、photopic / scotopic）、blind spot、fovea。
- [ ] Mach band、simultaneous contrast 各用一句英文解釋。
- [ ] $f(x,y)=i(x,y)r(x,y)$ 及範圍；transmission 時用 transmittance。
- [ ] Sampling vs quantization；false contouring；spatial vs intensity resolution。
- [ ] $b = M N k$；$L=2^k$。
- [ ] $N_4, N_D, N_8$；4/8/m-adjacency 定義；path length = 步數。
- [ ] 識用 BFS 搵 shortest 4/8/m-path；識計 $D_e, D_4, D_8, D_m$。
- [ ] Region、connected component、boundary（inner/outer）定義。
