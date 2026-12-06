# Lecture 9: Morphological Image Processing（形態學影像處理）

> **考試權重：極高（A3 Q2 10分 Binary Erosion / Dilation / Opening / Closing 7×7 手畫矩陣！）**
> 必考題型：① 給定 Binary image $A$ 同 Structuring Element (SE) $B$（特別注意**非對稱 SE 同 origin 位置！**），手計 Erosion、Dilation、Opening、Closing；② Duality 同 idempotence 性質；③ 基本形態學演算法公式（Hit-or-Miss, Boundary extraction, Hole filling, Connected components）；④ Grayscale morphology（Flat/Non-flat erosion & dilation, Morphological gradient, Top-hat / Bottom-hat）。

---

## 1. Set Theory Preliminaries（集合論基礎）

設 $A, B \subseteq \mathbb{Z}^2$ 為二維整數坐標平面上的前景像素（值為 `1`）集合：
- **Complement（補集）**：$A^c = \{w \mid w \notin A\}$
- **Difference（差集）**：$A - B = \{w \mid w \in A, w \notin B\} = A \cap B^c$
- **Reflection（反射，關於原點旋轉 $180^\circ$）**：
  $$\hat{B} = \{w \mid w = -b \text{ for } b \in B\}$$
- **Translation（平移，將原點移到 $z$）**：
  $$(B)_z = \{c \mid c = b + z \text{ for } b \in B\}$$

---

## 2. Binary Morphology: Erosion & Dilation（腐蝕與膨脹 — A3 Q2 必考！）

### A. Erosion（腐蝕，$A \ominus B$）
$$A \ominus B = \{z \mid (B)_z \subseteq A\} = \{z \mid (B)_z \cap A^c = \emptyset\}$$
- **人話計法**：將 $B$ 嘅原點（origin）逐格放喺每個位置 $z$，**唔使反射**！如果 $B$ 入面**每一個元素**都落喺 $A$ 嘅 `1` 上面（即 $z + b \in A,\ \forall b \in B$），咁 $z$ 就係 `1`，否則 `0`。
- **效果**：**Shrink / thin objects**（縮小/變幼物件），**remove details smaller than SE**（消除細過 SE 嘅細粒雜訊或細線）。

### B. Dilation（膨脹，$A \oplus B$）
$$A \oplus B = \{z \mid (\hat{B})_z \cap A \neq \emptyset\} = \{a + b \mid a \in A,\ b \in B\}$$
- **人話計法（兩個完全等價，第二個最唔易錯！）**：
  1. **Minkowski 加法（最強防錯！）**：對 $A$ 入面每一個 `1` 嘅位置 $a$，直接將 $B$ 嘅原點對齊 $a$，然後把 $B$ 覆蓋到嘅格全部塗成 `1`（即所有 $a + b$ 嘅聯集）！**唔使自己手動反轉 $B$！**
  2. **集合定義法**：先將 $B$ 反射成 $\hat{B}$，再將 $\hat{B}$ 原點放喺 $z$，只要同 $A$ **有至少一格重疊**，$z$ 就係 `1`。
- **效果**：**Grow / thicken objects**（擴大/加粗物件），**bridge gaps smaller than SE**（填補細過 SE 嘅裂縫，例如修復斷裂文字）。

::: warn
**A3 Q2 頭號殺手陷阱（非對稱 SE！）**：
A3 Q2 嘅 $B = \{(0,0), (0,1), (1,0)\}$（L 形，非對稱！）：
- 做 **Erosion $A \ominus B$**：位置 $z=(r,c)$ 留低 $\iff (r,c), (r,c+1), (r+1,c)$ **全部都係 1**（睇自己、右邊、下邊！）。
- 做 **Dilation $A \oplus B$**：每個 $A$ 嘅 1 在 $(r,c)$ 會點亮 $(r,c), (r,c+1), (r+1,c)$（向右同向下擴張！）。如果用反射法，係睇 $(\hat{B})_z$ 即自己、左邊、上邊有冇 1 —— 結果完全一樣！
- **邊界規則**：如果題目寫 "compute on the full plane and give only the $7\times 7$ part"，做 **Closing $(A\oplus B)\ominus B$** 時，記住第一步 $A\oplus B$ 可能喺 $7\times 7$ 出面產生 `1`，第二步再做 erosion 時，**唔好提早截斷出界嘅 1**，要喺全平面計完 erosion 先至切返 $7\times 7$！
:::

### C. Duality（對偶性 — 必考證明/選擇題！）
Erosion 同 Dilation 關於補集同反射互為對偶（duals）：
$$(A \ominus B)^c = A^c \oplus \hat{B}, \qquad (A \oplus B)^c = A^c \ominus \hat{B}$$
（人話：腐蝕前景 $=$ 膨脹背景；膨脹前景 $=$ 腐蝕背景，記得非對稱 SE 要加帽 $\hat{B}$！）

---

## 3. Binary Opening & Closing（開運算與閉運算）

| 運算 | 公式 | 幾何解釋 | 包含關係 & 冪等性 (Idempotence) | 視覺效果（必背！） |
|---|---|---|---|---|
| **Opening（開運算）** | $A \circ B = (A \ominus B) \oplus B$<br>先腐蝕，後膨脹 | 將 $B$ 喺 $A$ **內部**滾動，所有完全塞得入 $A$ 嘅 $(B)_z$ 嘅聯集：<br>$A \circ B = \bigcup \{(B)_z \mid (B)_z \subseteq A\}$ | - **Subimage**：$A \circ B \subseteq A$<br>- **Convergence / Idempotent**：$(A \circ B) \circ B = A \circ B$（做多幾次結果不變！） | - Smooths outer contour<br>- **Breaks narrow bridges / isthmuses**（切斷幼橋）<br>- **Eliminates thin protrusions**（消除細突起/外圍細點） |
| **Closing（閉運算）** | $A \bullet B = (A \oplus B) \ominus B$<br>先膨脹，後腐蝕 | 將 $B$ 喺 $A$ **外部**滾動，唔重疊 $A$ 嘅 $(B)_z$ 聯集嘅補集：<br>$A \bullet B = \left[\bigcup \{(B)_z \mid (B)_z \cap A = \emptyset\}\right]^c$ | - **Superimage**：$A \subseteq A \bullet B$<br>- **Convergence / Idempotent**：$(A \bullet B) \bullet B = A \bullet B$ | - Smooths inner contour<br>- **Fills narrow breaks & gaps**（接通細裂縫）<br>- **Eliminates long thin gulfs**（填平細凹槽）<br>- **Eliminates small holes**（填滿細孔洞） |

- **Opening & Closing Duality**：
  $$(A \bullet B)^c = A^c \circ \hat{B}, \qquad (A \circ B)^c = A^c \bullet \hat{B}$$

::: tip
**一秒分清 Opening vs Closing**：
- **Opening**（先縮後脹）$=$ **切斷、削凸起、去白色雜點**（變細：$A\circ B \subseteq A$）。
- **Closing**（先脹後縮）$=$ **補窿、連斷橋、填凹位、去黑色細孔**（變大：$A \subseteq A\bullet B$）。
- 去噪標準組合（Morphological filtering）：先 Opening 去背景白雜點，再 Closing 補物件內黑孔（或者先 Closing 再 Opening）。
:::

---

## 4. Basic Binary Morphological Algorithms（必背 4 條公式！）

### 1. Hit-or-Miss Transform (HMT) — Shape Detection（形狀偵測）
偵測影像 $A$ 入面精確符合某個形狀 $D$（及其周圍背景 $W - D$）嘅位置：
$$A \circledast B = (A \ominus B_1) \cap (A^c \ominus B_2)$$
其中 $B = (B_1, B_2)$：$B_1$ 匹配前景物件形狀，$B_2$ 匹配周圍背景（$B_1 \cap B_2 = \emptyset$）。

### 2. Boundary Extraction（邊界提取）
$$\beta(A) = A - (A \ominus B)$$
- 原圖減去腐蝕後嘅圖，就係內部邊界！SE $B$ 愈大，提取出嚟嘅邊界愈粗。

### 3. Hole Filling（孔洞填充 — 迭代公式！）
已知一個位於孔洞內嘅種子點 $X_0$（只喺該點為 1，其餘為 0），原圖為 $I$（補集 $I^c$ 為背景）：
$$X_k = (X_{k-1} \oplus B) \cap I^c, \qquad k = 1, 2, 3, \dots$$
- 重複直到 **$X_k = X_{k-1}$**（收斂）。最後填充完成嘅影像係 $X_k \cup I$。
- **點解要 $\cap I^c$？** 限制膨脹唔可以衝破孔洞邊界！用 4-connected 十字形 SE $B$（如果邊界係 8-connected）。

### 4. Extraction of Connected Components（連通分量提取 — 迭代公式！）
已知某個前景連通物件內嘅一點 $X_0$：
$$X_k = (X_{k-1} \oplus B) \cap I, \qquad k = 1, 2, 3, \dots$$
- 重複直到 **$X_k = X_{k-1}$**。
- **同 Hole Filling 唯一分別**：一個交 **$I^c$**（喺背景洞入面生），一個交 **$I$**（喺前景物件入面生）！
- **點揀 $B$？** 搵 4-connected component 用十字形 4-鄰域 SE；搵 8-connected component 用 $3\times 3$ 全 1 SE。

---

## 5. Grayscale Morphology（灰階形態學）

輸入係灰階影像 $f(x,y)$，SE 係 $b(x,y)$（分為 **flat** 平面型同 **non-flat** 非平面型，實務多用對稱 flat SE）。

### A. Grayscale Erosion & Dilation

| 類型 | Grayscale Erosion $(f \ominus b)(x,y)$ | Grayscale Dilation $(f \oplus b)(x,y)$ |
|---|---|---|
| **Flat SE**（最常考！） | $\displaystyle \min_{(s,t)\in b} \{f(x+s, y+t)\}$<br>（即 **Min filter**！令光區縮細、整張圖變暗） | $\displaystyle \max_{(s,t)\in \hat{b}} \{f(x-s, y-t)\}$<br>（即 **Max filter**！令光區擴大、整張圖變光） |
| **Non-flat SE $b_N$** | $\displaystyle \min_{(s,t)\in b_N} \{f(x+s, y+t) - b_N(s,t)\}$ | $\displaystyle \max_{(s,t)\in \hat{b}_N} \{f(x-s, y-t) + \hat{b}_N(s,t)\}$ |

### B. Grayscale Opening & Closing
- **Opening**：$f \circ b = (f \ominus b) \oplus b$ $\rightarrow$ 壓制細過 SE 嘅**光亮細節 / 亮峰（bright details/peaks）**，對暗細節影響好細。幾何上似將 SE 喺亮度曲線**下方**推上頂住。
- **Closing**：$f \bullet b = (f \oplus b) \ominus b$ $\rightarrow$ 壓制細過 SE 嘅**暗色細節 / 暗谷（dark details/valleys）**，對亮細節影響好細。幾何上似將 SE 喺亮度曲線**上方**壓落嚟。
- **Duality**：$(f \bullet b)^c = f^c \circ \hat{b}$ 及 $(f \circ b)^c = f^c \bullet \hat{b}$。

### C. Grayscale Morphological Algorithms（必背 3 條公式！）
1. **Morphological Smoothing（形態學平滑）**：先 Opening 再 Closing（$(f \circ b) \bullet b$），同時去除細亮點同細暗點。
2. **Morphological Gradient（形態學梯度）**：
   $$g = (f \oplus b) - (f \ominus b)$$
   - 突出影像中劇烈嘅灰階變化（**sharp gray-level transitions / edges**），而且比傳統 gradient 較少方向依賴性。
3. **Top-Hat & Bottom-Hat Transformations（頂帽與底帽變換 — 解決不均勻光照神技！）**：
   - **White Top-Hat**：$T_{\text{hat}}(f) = f - (f \circ b)$
     - 用途：提取**暗背景上嘅細小亮物件（light objects on a dark background）**，亦可用作校正不均勻光照（減走由 opening 估出嚟嘅緩慢變化背景！）。
   - **Black Bottom-Hat**：$B_{\text{hat}}(f) = (f \bullet b) - f$
     - 用途：提取**亮背景上嘅細小暗物件（dark objects on a light background）**。

::: exam
- "Morphological **opening** ($A \circ B = (A \ominus B) \oplus B$) smooths contours, breaks narrow bridges/isthmuses, and eliminates thin protrusions ($A \circ B \subseteq A$). **Closing** ($A \bullet B = (A \oplus B) \ominus B$) fills narrow gaps/breaks, eliminates thin gulfs, and fills small holes ($A \subseteq A \bullet B$)."
- "Both opening and closing are **idempotent**: $(A \circ B) \circ B = A \circ B$ and $(A \bullet B) \bullet B = A \bullet B$."
- "The **top-hat** transformation $T_{\text{hat}}(f) = f - (f \circ b)$ extracts **light objects on a dark background** (and corrects uneven illumination), while the **bottom-hat** transformation $B_{\text{hat}}(f) = (f \bullet b) - f$ extracts **dark objects on a light background**."
:::

---

## 自我檢查清單（L9）
- [ ] 可以準確手計非對稱 SE 嘅 Binary Erosion, Dilation, Opening, Closing（記得全平面計算先再截斷）
- [ ] 可以寫出 Duality 公式 $(A\ominus B)^c = A^c \oplus \hat{B}$ 同 Opening/Closing 嘅幾何效果
- [ ] 可以默寫 Hit-or-Miss, Boundary Extraction, Hole Filling ($\cap I^c$), Connected Components ($\cap I$) 四條公式
- [ ] 知道 Grayscale Flat Erosion = Min filter，Flat Dilation = Max filter
- [ ] 可以寫出 Morphological Gradient, Top-Hat ($f - f\circ b$), Bottom-Hat ($f\bullet b - f$) 公式及適用場景
