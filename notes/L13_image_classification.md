# Lecture 13: Image Classification & Deep Learning（影像分類與深度學習）

> **考試權重：中高（計算題極易搶分！）**
> 必考四大板塊：① **Minimum-Distance Classifier**（手計兩類均值 $\mathbf{m}_1, \mathbf{m}_2$ 嘅線性決策邊界 $d_{12}(\mathbf{x}) = 0$！）；② **Template Matching**（Correlation coefficient $\gamma(x,y)$）；③ **Perceptron Training Algorithm**（手計權重更新 $\mathbf{w}(k+1) = \mathbf{w}(k) \pm \alpha \mathbf{x}(k)$ + 點解搞唔掂 **XOR**！）與 **MLP Backpropagation**；④ **CNN 核心概念**（Receptive field、Weight sharing、Stride、Pooling、LeNet、Overfitting 解決方案如 Data Augmentation & Dropout、Vanishing Gradient）。

---

## 1. Background（模式識別系統基礎）

- **Pattern（模式）**：特徵嘅空間排列（常表示為 $n$ 維特徵向量 $\mathbf{x} = [x_1, \dots, x_n]^T$）。
- **Pattern Class（模式類別）**：具有共同屬性嘅一組模式。
- **Pattern Recognition System 四大步驟**：**Sensing $\to$ Preprocessing $\to$ Feature Extraction $\to$ Classification**。
- **Supervised learning**（有標籤 labeled）vs **Unsupervised learning**（無標籤 unlabeled，例如 K-means）。
- 數據集分為三份：**Training set**（訓練參數）、**Validation set**（調 hyperparameter / 選模型）、**Test set**（最終評估泛化能力）。

---

## 2. Prototype Matching Classifiers（原型匹配分類器 — 必考手計！）

### A. Minimum-Distance Classifier（最小距離分類器）
每個類別 $c_j$ 用該類所有訓練樣本嘅均值向量（prototype）代表：
$$\mathbf{m}_j = \frac{1}{N_j} \sum_{\mathbf{x} \in c_j} \mathbf{x}$$
將未知樣本 $\mathbf{x}$ 分配給**歐氏距離 $D_j(\mathbf{x}) = \|\mathbf{x} - \mathbf{m}_j\|$ 最小**嘅類別。

**展開等價形式（線性判別函數 — 必背！）**：
因為 $\|\mathbf{x} - \mathbf{m}_j\|^2 = \mathbf{x}^T\mathbf{x} - 2\left(\mathbf{x}^T \mathbf{m}_j - \frac{1}{2}\mathbf{m}_j^T\mathbf{m}_j\right)$，而 $\mathbf{x}^T\mathbf{x}$ 對所有類別都一樣，所以最小化距離等價於**最大化判別函數**：
$$d_j(\mathbf{x}) = \mathbf{x}^T \mathbf{m}_j - \frac{1}{2}\mathbf{m}_j^T \mathbf{m}_j$$
- **類別 $c_i$ 同 $c_j$ 之間嘅 Decision Boundary（決策邊界）**：
  $$d_{ij}(\mathbf{x}) = d_i(\mathbf{x}) - d_j(\mathbf{x}) = \mathbf{x}^T(\mathbf{m}_i - \mathbf{m}_j) - \frac{1}{2}(\mathbf{m}_i - \mathbf{m}_j)^T(\mathbf{m}_i + \mathbf{m}_j) = 0$$
  - **幾何意義**：就係連接 $\mathbf{m}_i$ 同 $\mathbf{m}_j$ 兩點線段嘅**垂直平分線（perpendicular bisector）**！

::: example
**講義原題手計（L13 P.18–20）**：已知 $\mathbf{m}_1 = [4.3, 1.3]^T$，$\mathbf{m}_2 = [1.5, 0.3]^T$，求決策邊界。
1. $d_1(\mathbf{x}) = 4.3 x_1 + 1.3 x_2 - \dfrac{1}{2}(4.3^2 + 1.3^2) = 4.3 x_1 + 1.3 x_2 - 10.09$
2. $d_2(\mathbf{x}) = 1.5 x_1 + 0.3 x_2 - \dfrac{1}{2}(1.5^2 + 0.3^2) = 1.5 x_1 + 0.3 x_2 - 1.17$
3. 邊界 $d_1(\mathbf{x}) - d_2(\mathbf{x}) = 0$：
   $$2.8 x_1 + 1.0 x_2 - 8.92 = 0$$
   （若代入新點得 $>0$ 則分入 $c_1$；$<0$ 則分入 $c_2$！）
:::

### B. Template Matching by Correlation Coefficient（相關係數模板匹配）
將模板 $w$ 在影像 $f$ 上滑動，計算歸一化相關係數 $\gamma(x,y) \in [-1, 1]$：
$$\gamma(x,y) = \frac{\sum_{s,t}[w(s,t) - \bar{w}][f(x+s, y+t) - \bar{f}_{xy}]}{\sqrt{\sum_{s,t}[w(s,t) - \bar{w}]^2 \sum_{s,t}[f(x+s, y+t) - \bar{f}_{xy}]^2}}$$
- $\gamma = 1$ 代表歸一化後完全匹配（對線性亮度/對比度變化不變！），但對旋轉同縮放敏感（所以需要大尺度/旋轉不變時用 **SIFT feature matching**）。

---

## 3. Perceptron & Multi-Layer Neural Networks（感知器與反向傳播 — 必考手計！）

### A. Single Perceptron（單層感知器）
用增廣向量（augmented vector，喺尾加 `1` 包埋 bias $w_{n+1}$）：$\mathbf{y} = [x_1, \dots, x_n, 1]^T$，$\mathbf{w} = [w_1, \dots, w_n, w_{n+1}]^T$。
- 若 $\mathbf{w}^T \mathbf{y} > 0 \Rightarrow +1$（分類為 $c_1$）；若 $\mathbf{w}^T \mathbf{y} < 0 \Rightarrow -1$（分類為 $c_2$）。

**Perceptron Training Algorithm（手計必背 3 條規則，設學習率 $\alpha > 0$）**：
- **S1**：如果 $\mathbf{y}(k) \in c_1$ 但錯分（$\mathbf{w}^T(k)\mathbf{y}(k) \le 0$）：
  $$\mathbf{w}(k+1) = \mathbf{w}(k) + \alpha \mathbf{y}(k)$$
- **S2**：如果 $\mathbf{y}(k) \in c_2$ 但錯分（$\mathbf{w}^T(k)\mathbf{y}(k) \ge 0$）：
  $$\mathbf{w}(k+1) = \mathbf{w}(k) - \alpha \mathbf{y}(k)$$
- **S3**：如果分啱咗（Otherwise）：**唔更新**，$\mathbf{w}(k+1) = \mathbf{w}(k)$。

::: example
**講義原題手計（L13 P.31–34）**：$\mathbf{y}_1 = [3,3,1]^T \in c_1$，$\mathbf{y}_2 = [1,1,1]^T \in c_2$，$\alpha = 1$，$\mathbf{w}(1) = [0,0,0]^T$。
- $k=1$ ($\mathbf{y}_1 \in c_1$)：$\mathbf{w}^T \mathbf{y}_1 = 0 \le 0$（錯！）$\Rightarrow \mathbf{w}(2) = [0,0,0]^T + [3,3,1]^T = [3,3,1]^T$。
- $k=2$ ($\mathbf{y}_2 \in c_2$)：$\mathbf{w}^T \mathbf{y}_2 = 3+3+1 = 7 \ge 0$（錯！）$\Rightarrow \mathbf{w}(3) = [3,3,1]^T - [1,1,1]^T = [2,2,0]^T$。
- $k=3$ ($\mathbf{y}_1 \in c_1$)：$\mathbf{w}^T \mathbf{y}_1 = 6+6+0 = 12 > 0$（啱！）$\Rightarrow \mathbf{w}(4) = [2,2,0]^T$。
- $k=4$ ($\mathbf{y}_2 \in c_2$)：$\mathbf{w}^T \mathbf{y}_2 = 2+2+0 = 4 \ge 0$（錯！）$\Rightarrow \mathbf{w}(5) = [2,2,0]^T - [1,1,1]^T = [1,1,-1]^T$。
- 繼續迭代收斂至最終決策邊界（例：$x_1 + x_2 - 4 = 0$ 類型嘅線性分界）。
:::

::: warn
**單層 Perceptron 嘅致命限制（必考！）**：
只能分開 **linearly separable（線性可分）** 嘅類別！無法解決 **XOR 問題**（因為一條直線點畫都分唔開 $(0,0),(1,1)$ 同 $(0,1),(1,0)$）。要解決非線性問題必須使用 **Multi-layer feedforward neural network（MLP）+ 非線性激活函數（如 Sigmoid, ReLU, Tanh）**！
:::

### B. Multi-Layer Feedforward NN & Backpropagation（反向傳播）
- **Forward pass（前向傳播）**：第 $l$ 層第 $i$ 粒神經元：
  $$z_i^{(l)} = \sum_{k} w_{ik}^{(l)} a_k^{(l-1)} + b_i^{(l)}, \qquad a_i^{(l)} = h(z_i^{(l)})$$
- **Backpropagation 四大步驟**：
  1. 輸入樣本向量；
  2. **Forward pass** 計算預測輸出同誤差 $E = \dfrac{1}{2}\sum_j (a_j^{(L)} - r_j)^2$；
  3. **Backward pass** 用微積分 **Chain Rule（鏈式法則）** 由輸出層逐層向後計算誤差梯度 $\delta_j^{(l)} = \dfrac{\partial E}{\partial z_j^{(l)}}$：
     - 輸出層（用 MSE + Sigmoid $h'(z) = a(1-a)$）：$\delta_j^{(L)} = (a_j^{(L)} - r_j)\, a_j^{(L)}(1 - a_j^{(L)})$
     - 隱藏層：$\delta_i^{(l)} = \left(\sum_j \delta_j^{(l+1)} w_{ji}^{(l+1)}\right) h'(z_i^{(l)})$
  4. **Gradient Descent 更新權重與偏置**：
     $$w_{ij}^{(l)} \leftarrow w_{ij}^{(l)} - \alpha\, \delta_i^{(l)} a_j^{(l-1)}, \qquad b_i^{(l)} \leftarrow b_i^{(l)} - \alpha\, \delta_i^{(l)}$$
- **Universal Approximation**：理論上單一隱藏層已經可以逼近任意複雜連續決策函數，但深層網路學習階層特徵更有效率。

---

## 4. Deep Convolutional Neural Networks (CNN)（卷積神經網路）

### CNN vs. Fully Connected Network（FCN）
- **CNN 直接接受 2D 影像作為輸入**（保留空間結構），核心由 **Convolutional layers** 同 **Pooling layers** 組成（例如經典 **LeNet**：Conv $\to$ Pool $\to$ Conv $\to$ Pool $\to$ FC）。
- **四大基本概念（必背英文定義！）**：
  1. **Receptive field（感受野）**：輸入影像中與某一層神經元相連嘅局部鄰域。
  2. **Convolution kernel & Weight sharing（權重共享）**：同一個 kernel 喺整張圖滑動共享同一組權重，大幅減少參數量並獲得平移等變性。
  3. **Stride（步長）**：感受野每次移動嘅像素格數。
     - **輸出尺寸萬能公式**（輸入 $N\times N$，Kernel $F\times F$，Padding $P$，Stride $S$）：
       $$O = \left\lfloor \frac{N - F + 2P}{S} \right\rfloor + 1$$
  4. **Feature map（特徵圖）**：捲積加激活後輸出嘅 2D 陣列。
  5. **Subsampling / Pooling（池化）**：縮小空間解像度（常見 $2\times 2$ 視窗：**Max-pooling**, **Average pooling**, **L2 pooling**），減少計算量並提供局部 **translational invariance（平移不變性）**。

### Implementation Details（魔鬼在細節 — 必考短答！）
1. **Vanishing Gradients（梯度消失）**：網路愈深，反向傳播時梯度連乘愈容易趨近於 0，令前層權重幾乎更新唔到（尤其 Sigmoid 導數最大只係 $0.25$；改用 ReLU / Residual connections 可緩解）。
2. **Pretraining & Fine-tuning（預訓練與微調 / Transfer Learning）**：先喺大數據集（如 ImageNet）訓練好通用底層特徵（edges, textures），再喺細數據集（如醫療影像）微調。
3. **Preventing Overfitting（防止過擬合 — 必背兩招！）**：
   - **Data Augmentation（數據增強）**：透過幾何變換（旋轉、翻轉、縮放）同亮度變化人為擴充訓練集。
   - **Dropout**：訓練期間隨機「關閉」（丟棄）一部分神經元同佢哋嘅連接，逼使網路學習更穩健嘅冗餘特徵。
4. **Training Efficiency**：Data shuffling、**Stochastic Gradient Descent (SGD)**、Adaptive learning rate（如 Adam）。
5. **CAM (Class Activation Mapping)**：視覺化 CNN 做出分類決定時最關注嘅影像區域（heatmap，常用於醫療 X-ray 可解釋性）。

::: exam
- "A single **perceptron** can only learn a **linear decision boundary** and therefore cannot solve linearly non-separable problems such as **XOR**; a **multi-layer neural network** with nonlinear activation functions is required."
- "Compared to fully connected networks, **CNNs** take 2D images directly and use **local receptive fields**, **weight sharing** (convolution kernels) to drastically reduce parameters, and **pooling** (e.g., max/average pooling) to reduce spatial resolution and achieve **translational invariance**."
- "Two key techniques to prevent **overfitting** in deep networks are **data augmentation** (geometric/intensity transformations) and **dropout** (randomly dropping nodes and their connections during training)."
:::

---

## 自我檢查清單（L13）
- [ ] 可以由 $\mathbf{m}_1, \mathbf{m}_2$ 秒計 Minimum-Distance Classifier 嘅線性決策邊界 $d_1(\mathbf{x}) - d_2(\mathbf{x}) = 0$
- [ ] 可以手跑 Perceptron Training Algorithm 3 條規則，並解釋點解單層 Perceptron 解決唔到 XOR
- [ ] 可以背出 Backpropagation 四個步驟及 Gradient Descent 權重更新式
- [ ] 可以解釋 CNN 嘅 Receptive field, Weight sharing, Stride, Pooling（translational invariance）
- [ ] 識答 Overfitting 兩大對策（Data augmentation, Dropout）同 Vanishing gradient 概念
