# Lecture 11: Image Registration（影像配準）

> **考試權重：中（概念清晰、公式少而精，極容易執滿分！）**
> 必考題型：① 3D Rigid vs Affine Transformation 矩陣與自由度（6 DOF vs 12 DOF，需要幾對對應點）；② 四大 Objective Functions（**SSD, SAD, CC, Mutual Information**）嘅公式、優缺點、同埋**邊種適合 multi-modal（例如 CT + MRI）**；③ Optimization 方法（Gradient Descent 更新公式、Coarse-to-fine / Multi-resolution、Multi-start）。

---

## 1. What is Image Registration?（定義與流程）

- **定義**：Image registration is the process of **transforming different sets of data (images from different modalities, angles, or times) into one coordinate system** — 等價於搵出一個空間變換 $T$，將 **floating (moving) image** $v$ 映射到 **reference (fixed) image** $u$。
- **本質**：一個 **Optimization problem（最佳化問題）**——搜尋最佳變換參數 $\hat{T}$ 以最小化或最大化目標函數（objective function）$F(u, v(T))$。

---

## 2. Geometric Transformations（幾何變換與自由度）

### A. 3D Rigid Body Transformation（剛體變換 — Euclidean）
只包含 **Translation（平移）+ Rotation（旋轉）**，**保持長度、角度同平行線不變**：
$$T(\vec{x}) = R\vec{x} + \vec{d}$$
- **自由度（DOF）**：**6 個參數** —— 3 個旋轉角 $(\theta_x, \theta_y, \theta_z)$ + 3 個平移量 $(d_x, d_y, d_z)$。
- 2D Rigid 則係 **3 個參數** $(\theta, d_x, d_y)$。
- 繞 $z$ 軸旋轉矩陣：
  $$R_z(\theta) = \begin{bmatrix} \cos\theta & \sin\theta & 0 \\ -\sin\theta & \cos\theta & 0 \\ 0 & 0 & 1 \end{bmatrix}$$
  （註：講義定義順時針沿正軸觀察；實際考題注意跟題目方向符號）。

### B. Scaling & Shearing & Affine Transformation（仿射變換）
- **Scaling（縮放）**：對角矩陣 $S = \operatorname{diag}(S_x, S_y, S_z)$。
- **Shearing（錯切）**：單位矩陣加非對角元素 $k_{xy}$ 等。**唔再保持長度同角度（no more preservation of lengths and angles），但保持平行線（parallel lines are preserved）！**
- **3D Affine Transformation**（Non-rigid linear registration：包含平移、旋轉、縮放、錯切）：
  $$\begin{bmatrix} x' \\ y' \\ z' \\ 1 \end{bmatrix} = \begin{bmatrix} a_{11} & a_{12} & a_{13} & a_{14} \\ a_{21} & a_{22} & a_{23} & a_{24} \\ a_{31} & a_{32} & a_{33} & a_{34} \\ 0 & 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} x \\ y \\ z \\ 1 \end{bmatrix}$$
  - **自由度**：**12 個未知參數** $\Rightarrow$ 至少需要 **4 對非共面（non-coplanar）嘅 3D 對應點**（每對點給 3 條方程，$4 \times 3 = 12$ 條方程解 12 個未知數！）。
  - **對比 2D Affine（L3 + A1 Q4）**：**6 個未知參數** $\Rightarrow$ 至少需要 **3 對非共線（non-collinear）嘅 2D 對應點**。

---

## 3. Objective Functions（目標函數 — 本課最重要！）

### A. Feature / Marker-Based Registration
- **External markers**：例如 **stereotactic frame**（立體定位頭架，剛性固定喺頭骨）或 **fiducial markers**（貼喺皮膚或植入骨頭嘅標記點），計每個 marker 嘅 volume centroid 再最小化對應點距離。優點係精準，缺點係具侵入性（invasive）。
- **Internal markers**：唔使外加標記，直接提取解剖結構嘅 **surfaces（表面）** 或 **edges（邊緣，由 gradient 提取）**，最小化對應表面/邊緣間嘅距離。

### B. Intensity-Based Objective Functions（四大公式 + 適用場景必背！）

設 $D$ 為空間重疊區域（$N$ 個像素/體素），$u(\vec{x})$ 為參考影像，$v(T(\vec{x}))$ 為變換後影像：

| Objective Function | Formula | Minimize or Maximize? | 假設條件 / 適用場景 | 優缺點（必考比較！） |
|---|---|---|---|---|
| **1. SSD**<br>(Sum of Squared Difference) | $\dfrac{1}{N}\sum_{\vec{x}\in D} \left[u(\vec{x}) - v(T(\vec{x}))\right]^2$ | **Minimize** | **Same modality**（同一模態，假設兩圖對應點亮度幾乎相等） | 除以 $N$ 令佢對體素數量不變；但平方罰項令佢 **very sensitive to outliers**（極易受少數大誤差點影響）。 |
| **2. SAD**<br>(Sum of Absolute Difference) | $\dfrac{1}{N}\sum_{\vec{x}\in D} \left|u(\vec{x}) - v(T(\vec{x}))\right|$ | **Minimize** | **Same modality**（相同亮度關係，但有雜訊/異常點） | 用絕對值代替平方，**reduces the effect of outliers**（對異常值更穩健）。 |
| **3. CC**<br>(Correlation Coefficient) | $\dfrac{\sum (u - \bar{u})(v - \bar{v})}{\sqrt{\sum (u - \bar{u})^2 \sum (v - \bar{v})^2}}$ | **Maximize**<br>($-1 \le CC \le 1$) | 假設兩圖亮度之間有 **linear relationship**（例如同模態但曝光/對比度不同：$v \approx au + b$） | 對線性亮度縮放與平移不變；但無法處理非線性關係嘅多模態影像。 |
| **4. MI**<br>(Mutual Information) | $MI(u,v) = h(u) + h(v) - h(u,v)$<br>其中 $h(x) = -\sum p(x)\log p(x)$，<br>$h(x,y) = -\sum\sum p(x,y)\log p(x,y)$ | **Maximize** | **Multi-modal registration**（例如 **CT 與 MRI / PET 配準**！唔需要假設任何線性或相等亮度關係！） | 當兩圖對齊時，**joint entropy $h(u,v)$ 最小**（聯合直方圖最集中、不確定性最低），從而 **MI 最大**！ |

::: exam
- "**SSD** assumes identical intensities (same modality) and is **sensitive to outliers** due to the quadratic penalty; **SAD** uses an absolute difference to **reduce the effect of outliers**."
- "**Correlation Coefficient (CC)** assumes a **linear relationship** between the intensities of the two images ($-1 \le CC \le 1$)."
- "**Mutual Information (MI)** $MI(u,v) = h(u) + h(v) - h(u,v)$ makes no assumption of a linear intensity relationship and is the standard objective function for **multi-modal image registration** (e.g., CT-to-MRI). Alignment minimizes the **joint entropy** $h(u,v)$, which **maximizes MI**."
:::

---

## 4. Optimization Methods（最佳化方法）

因為 3D 剛體變換已經係 6 維空間搜尋，**global exhaustive search**（窮舉搜尋）計算量太大唔可行，所以必須用局部迭代最佳化：
- **Gradient Descent（梯度下降，最通用）**：
  $$T^{t+1} \leftarrow T^t - \alpha \nabla_T F$$
  （若目標係最大化如 CC / MI，則用 gradient ascent $+ \alpha \nabla_T F$；進階方法如 Quasi-Newton methods 亦基於梯度）。
- **兩大防陷入 Local Minima（局部極值）策略**：
  1. **Multi-resolution approach (Coarse-to-fine)**：先喺低解像度（平滑/縮小圖）粗略對齊，再逐層提高解像度精修 —— 同時加速收斂同避開細微局部極值。
  2. **Multi-start approach**：由多個唔同初始參數出發跑梯度下降，揀最好嘅結果（提高穩定性 stability）。

---

## 自我檢查清單（L11）
- [ ] 知道 3D Rigid 有 6 個參數、3D Affine 有 12 個參數（最少 4 對點）；Shearing 保持平行線但唔保持長度與角度
- [ ] 可以寫出 SSD、SAD、CC、MI 四條公式，並準確答出各自係 Minimize 定 Maximize
- [ ] 識解釋點解 SAD 比 SSD 抗 outlier、CC 假設線性關係、MI 適合 Multi-modal（對齊時 joint entropy $h(u,v)$ 最小 $\Rightarrow$ MI 最大）
- [ ] 識寫 Gradient Descent 更新式同兩大搜尋策略（Coarse-to-fine / Multi-start）
