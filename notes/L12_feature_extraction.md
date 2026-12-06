# Lecture 12: Feature Extraction（特徵提取）

> **考試權重：中高（超多必考公式與概念題！）**
> 必考五大板塊：① Boundary Descriptors（Diameter, Major/Minor Axis, Signature, Statistical Moments）；② Region & Topological Descriptors（**Compactness, Circularity, Euler Number $E = C - H$**）；③ Texture Descriptors（Histogram 嘅缺點 + **GLCM 灰階共生矩陣手計！**）；④ **PCA / Hotelling Transform**（公式、去相關特性、降維重建誤差 $\text{MSE} = \sum_{j=k+1}^n \lambda_j$）；⑤ **SIFT 四大步驟**（DoG 26鄰居、低對比度與邊緣消除、主方向、$4\times 4\times 8 = 128$ 維描述子）。

---

## 1. Background & Boundary Descriptors（基礎與邊界描述子）

- **Feature Detection**（偵測特徵位置）vs **Feature Description**（為特徵賦予量化數值屬性）。
- 好的 feature descriptor 應該對 **scale, translation, rotation, illumination, viewpoint** 盡量不敏感（invariant / robust）。
- 三大類特徵：**Boundary features**（邊界）、**Region features**（區域）、**Whole image features**（整圖）。

### Basic Boundary Descriptors
- **Length（長度）**：沿邊界嘅像素數目近似。
- **Diameter（直徑）**：邊界上最遠兩點之間嘅距離：$\text{Diam}(B) = \max_{i,j}[D(p_i, p_j)]$。
- **Major Axis（主軸）**：連接構成直徑嘅兩個極端點 $(x_1, y_1)$ 與 $(x_2, y_2)$ 嘅線段；其方向角度（Orientation）為 $\theta = \arctan\left(\dfrac{y_2 - y_1}{x_2 - x_1}\right)$。
- **Minor Axis（次軸）**：垂直於主軸，且長度剛好令通過四個外圍交點嘅矩形完全包住邊界（該矩形稱為 **basic rectangle / bounding box**）。
- **Curvature（曲率）**：斜率變化率（rate of change of slope）。
- **Tortuosity（彎曲度）**：量度曲線嘅彎曲程度（如視網膜血管 ROP 分析）。
- **Signature（簽名）**：將 2D 邊界轉成 1D 函數（例如邊界點到質心嘅距離 vs 角度）；可用 **$n$-th Statistical Moments about the mean** 描述：
  $$\mu_n(z) = \sum_{i=0}^{L-1} (z_i - m)^n p(z_i), \qquad m = \sum_{i=0}^{L-1} z_i p(z_i)$$

---

## 2. Region, Topological & Texture Descriptors（區域、拓撲與紋理 — 必考手計！）

### A. Basic Region Descriptors（設 Area $= A$，Perimeter $= p$）
- **Compactness（緊湊度）**：
  $$\text{Compactness} = \frac{p^2}{A}$$
  （圓形嘅緊湊度最細，等於 $4\pi$！）
- **Circularity / Roundness（圓度）**：
  $$R_c = \frac{4\pi A}{p^2}$$
  - **完美圓形**：$R_c = 1$；正方形：$R_c = \pi / 4 \approx 0.785$；其他形狀介乎 $(0, 1]$。
- **Eccentricity（離心率）**：焦點距離與主軸長度之比（圓形 $= 0$，線段 $= 1$）。

### B. Topological Descriptors（拓撲描述子 — 橡皮泥變形不變！）
Topology 研究物件喺 **rubber-sheet distortions**（唔撕裂、唔黏合）下保持不變嘅性質：
- **$C$**：Number of **connected components**（連通分量數目）
- **$H$**：Number of **holes**（孔洞數目）
- **Euler Number（歐拉數 — 必考！）**：
  $$E = C - H$$
  - 例：字母 `B` 有 $C=1, H=2 \Rightarrow E = 1 - 2 = -1$；字母 `A` 有 $C=1, H=1 \Rightarrow E = 0$；兩個無孔實心圓 $C=2, H=0 \Rightarrow E = 2$。

### C. Texture Descriptors（紋理描述子）

#### 方法一：Statistical Approaches（基於 Intensity Histogram）
設 $z$ 為灰階，$p(z_i)$ 為歸一化直方圖，$m$ 為均值，$\sigma^2 = \mu_2$ 為方差：
- **Relative Smoothness（平滑度）**：
  $$R = 1 - \frac{1}{1 + \sigma^2}$$
  - 平滑常數區（$\sigma^2 = 0$）$\Rightarrow R = 0$；高對比粗糙區（$\sigma^2$ 大）$\Rightarrow R \to 1$。
- **Uniformity（均勻度）**：$U = \sum_{i=0}^{L-1} p^2(z_i)$（全圖單一灰階時最大 $= 1$）。
- **Average Entropy（熵）**：$e = -\sum_{i=0}^{L-1} p(z_i) \log_2 p(z_i)$（度量隨機度/變異度）。

::: warn
**Histogram 紋理描述子嘅致命缺點（必考！）**：
"**Histograms contain NO information regarding the spatial relationships between pixels.**"
（兩張像素值分佈完全相同、但空間排列截然不同嘅圖——例如一半黑一半白 vs 黑白格仔棋盤——佢哋嘅 histogram 同所有一階統計量完全一樣，無法分辨！）
:::

#### 方法二：Gray-Level Co-Occurrence Matrix (GLCM — 必考手計矩陣！)
**解決方案**：定義一個位置算子（position operator）$Q$（例如：**"one pixel immediately to the right"**，即偏移 $(0, +1)$）。
- **GLCM 元素 $g_{ij}$**：影像 $f$ 入面，左邊像素值係 $z_i$、右邊緊鄰像素值係 $z_j$ 嘅像素對 $(z_i, z_j)$ 出現嘅次數！
- **歸一化 GLCM**：$p_{ij} = \dfrac{g_{ij}}{n}$，其中 $n = \sum_i \sum_j g_{ij}$ 係總像素對數目（對 $M \times N$ 影像用向右一格算子 $Q$，總對數係 $M(N-1)$）。
- **常用 GLCM 統計指標**：
  - **Maximum probability**：$\max_{i,j} p_{ij}$
  - **Contrast（對比度）**：$\sum_i \sum_j (i - j)^2 p_{ij}$（對角線 $i=j$ 貢獻為 0；偏離對角線愈遠數值愈大）
  - **Uniformity / Energy**：$\sum_i \sum_j p_{ij}^2$
  - **Homogeneity（同質性）**：$\sum_i \sum_j \dfrac{p_{ij}}{1 + |i - j|}$（常數圖全部集中喺對角線 $\Rightarrow = 1$）
  - **Entropy**：$-\sum_i \sum_j p_{ij} \log_2 p_{ij}$

---

## 3. Principal Components (PCA / Hotelling Transform)（主成分分析 — 必考公式！）

將 $n$ 幅配準好的影像同一空間位置嘅像素排成 $n$ 維向量 $\mathbf{x}$：
- **Mean vector**：$\mathbf{m}_x = E\{\mathbf{x}\} \approx \dfrac{1}{K}\sum_{k=1}^K \mathbf{x}_k$
- **Covariance matrix ($n\times n$ real & symmetric)**：
  $$\mathbf{C}_x = E\{(\mathbf{x} - \mathbf{m}_x)(\mathbf{x} - \mathbf{m}_x)^T\}$$
  - 對角線 $c_{ii}$ 係第 $i$ 個分量嘅方差；非對角線 $c_{ij}$ 係協方差（不相關則為 0）。
  - 因為 $\mathbf{C}_x$ 係實對稱矩陣，必存在 $n$ 個**正交歸一特徵向量（orthonormal eigenvectors）** $\mathbf{e}_1, \dots, \mathbf{e}_n$，按特徵值**由大到小排序** $\lambda_1 \ge \lambda_2 \ge \dots \ge \lambda_n$。
- **Hotelling / PCA Transform**：設矩陣 $\mathbf{A}$ 嘅每一行（row）為排序後嘅特徵向量：
  $$\mathbf{y} = \mathbf{A}(\mathbf{x} - \mathbf{m}_x)$$
- **轉換後嘅兩大核心性質**：
  1. **Zero mean**：$\mathbf{m}_y = \mathbf{0}$。
  2. **Uncorrelated（完全去相關！）**：$\mathbf{C}_y = \mathbf{A}\mathbf{C}_x\mathbf{A}^T = \operatorname{diag}(\lambda_1, \lambda_2, \dots, \lambda_n)$，所有非對角線元素都係 $0$！
- **重建與降維（Dimensionality Reduction）**：
  - 完整重建（因為 $\mathbf{A}$ 正交，所以 $\mathbf{A}^{-1} = \mathbf{A}^T$）：$\mathbf{x} = \mathbf{A}^T \mathbf{y} + \mathbf{m}_x$。
  - **只保留前 $k$ 個最大特徵值對應嘅特徵向量**（構成 $k\times n$ 矩陣 $\mathbf{A}_k$）：
    $$\hat{\mathbf{x}} = \mathbf{A}_k^T \mathbf{y}_k + \mathbf{m}_x$$
  - **重建均方誤差（MSE — 必背公式！）**：
    $$e_{\text{ms}} = \sum_{j=1}^{n} \lambda_j - \sum_{j=1}^{k} \lambda_j = \sum_{j=k+1}^{n} \lambda_j$$
    - **點解要揀最大特徵值？** 因為 MSE 等於**被丟棄特徵值之和**，揀最大嘅 $k$ 個特徵值即係丟棄最細嘅 $n-k$ 個，從而**最小化重建 MSE**！

---

## 4. Scale-Invariant Feature Transform (SIFT)（超常考 4 大步驟！）

**目標**：提取對 **scale（尺度）** 同 **rotation（旋轉）** 不變（invariant），並對 affine distortion、3D viewpoint、noise、illumination 具穩健性（robust）嘅局部特徵點（keypoints）及特徵向量。

### SIFT 四大步驟（必背！）

1. **Step 1: Scale-Space Extrema Detection（尺度空間極值偵測）**
   - 建立 **Scale space**：將原圖 $f(x,y)$ 與不同尺度 $\sigma$ 嘅高斯核捲積：$L(x,y,\sigma) = G(x,y,\sigma) \star f(x,y)$（分多個 octaves，每個 octave 縮細一半解像度）。
   - 計算相鄰高斯層之差 —— **Difference of Gaussians (DoG)**：$D(x,y,\sigma) = L(x,y,k\sigma) - L(x,y,\sigma)$（高效近似 LoG）。
   - 搵局部極值：將 DoG 空間入面每點同佢周圍 **26 個鄰居**（同一層 8 個 + 上一層 9 個 + 下一層 9 個）比較，**嚴格大於或嚴格小於全部 26 個鄰居**先選為候選 keypoint！

2. **Step 2: Keypoint Localization（精確定位與剔除壞點）**
   - 用 3D **Taylor series expansion**（對 $\mathbf{x}=(x,y,\sigma)$ 求導設零）搵出亞像素級精確極值點 $\hat{\mathbf{x}}$。
   - **剔除兩類不穩定點（必背門檻！）**：
     1. **Low-contrast points（低對比度平滑點）**：若 $|D(\hat{\mathbf{x}})| < 0.03$（影像歸一化到 $[0,1]$），丟棄！
     2. **Edge responses（邊緣響應點）**：邊緣喺一個方向曲率大（大特徵值 $\alpha$）、垂直方向曲率細（細特徵值 $\beta$）。利用 $2\times 2$ **Hessian matrix $\mathbf{H}$** 嘅特徵值比例 $r = \alpha / \beta$：
        $$\frac{\operatorname{Tr}(\mathbf{H})^2}{\operatorname{Det}(\mathbf{H})} = \frac{(r+1)^2}{r}$$
        若 **$r > 10$**（即比值大於 $11^2/10 = 12.1$），代表佢係邊緣點（容易沿邊緣滑動、定位不穩），**丟棄**！

3. **Step 3: Orientation Assignment（主方向分配 — 實現 Rotation Invariance！）**
   - 喺 keypoint 所在尺度嘅高斯圖上，計算鄰域內每個像素嘅梯度大小 $m(x,y)$ 同方向 $\theta(x,y)$，建立 36-bin 方向直方圖（用高斯窗加權）。
   - 將最高峰嘅方向設為 keypoint 嘅主方向（任何達到主峰 80% 以上嘅副峰亦會產生額外 keypoint）。每個 keypoint 帶有 $(x, y, \sigma, \theta)$ 四個資訊。

4. **Step 4: Keypoint Descriptor（128 維描述子建構）**
   - 將 keypoint 周圍 $16\times 16$ 鄰域旋轉對齊主方向（保證旋轉不變），再分成 **$4 \times 4$ 個子區域**（每個 $4\times 4$ 像素）。
   - 喺每個子區域計算 **8 個方向 bins** 嘅高斯加權梯度方向直方圖（用線性插值 $1-d$ 分攤到鄰近 bins 避免邊界跳變）。
   - 串接成 **$4 \times 4 \times 8 = 128$-dimensional feature vector**，最後 **normalize to unit length**（實現對線性光照變化不變！）。

::: exam
"SIFT achieves **scale invariance** by detecting local extrema across a multi-scale **Difference-of-Gaussians (DoG)** pyramid (comparing each point to its **26 neighbors**), removes unstable points via low-contrast rejection ($|D(\hat{\mathbf{x}})| < 0.03$) and Hessian eigenvalue ratio edge rejection ($r > 10$), achieves **rotation invariance** by assigning a canonical **dominant orientation** from local gradients, and constructs a unit-normalized **$4 \times 4 \times 8 = 128$-dimensional descriptor**."
:::

---

## 自我檢查清單（L12）
- [ ] 可以計 Compactness ($p^2/A$)、Circularity ($4\pi A / p^2$) 同 Euler number ($E = C - H$)
- [ ] 知道 Histogram 紋理特徵嘅缺點（無空間關係），同埋識由一張細圖手計 GLCM（指定 position operator $Q$）
- [ ] 可以寫出 PCA / Hotelling Transform 公式 $\mathbf{y} = \mathbf{A}(\mathbf{x}-\mathbf{m}_x)$、性質（$\mathbf{C}_y$ 對角、去相關）同重建誤差 $\text{MSE} = \sum_{j=k+1}^n \lambda_j$
- [ ] 可以默寫 SIFT 嘅 4 大步驟、26 個鄰居、$|D(\hat{\mathbf{x}})| < 0.03$、$r > 10$、以及 $4\times 4\times 8 = 128$ 維描述子
