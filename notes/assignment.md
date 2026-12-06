# Assignment 1–3（2026 Fall）全集題型重溫

> 今年 TA 出的三份 Assignment（A1: L2–L4；A2: L3, L6, L7；A3: L8, L9, L10）最能反映今年 Final Exam 嘅出題深度同計算套路。用嚟做「唔睇答案再計一次」（Active Retrieval），確保每題都會自己落手計！

---

# Part I: Assignment 1（L2–L4）

## P1 Image arithmetic（L3）

**(a)** 5-bit（0–31）、40×50。$A\equiv6$；B 的 histogram：0:100、2:150、5:250、10:300、15:300、20:300、25:250、27:150、29:100、31:100。$C=\min(A+B,31)$，求 C 的 histogram。

::: answer
每個 level +6，超過 31 就 clip：6:100、8:150、11:250、16:300、21:300、26:300、**31: 250+150+100+100 = 600**（25+6 剛好 31；27、29、31 被 clip）。總和 2000 ✓。
:::

**(b)** 兩次拍攝之間：150 pixels 由 8→13、90 pixels 由 18→14，其餘不變。$D=I_{after}-I_{before}$ 的 histogram？幾多變光 / 變暗 / 不變？

::: answer
$D=+5$：150；$D=-4$：90；$D=0$：2000−240 = **1760**。Brighter 150、darker 90、unchanged 1760。（注意 difference 可以係負數。）
:::

## P2 Pixel adjacency & distance（L2）

$$\begin{bmatrix}1&2&0&3&2&1\\0&2&2&3&0&1\\1&0&2&1&2&2\\2&2&3&0&1&0\\3&1&2&2&2&3\\1&0&1&3&2&2\end{bmatrix},\qquad p=(3,6),\ q=(6,5)$$

**(a)** $V=\{0,1,2\}$：shortest 4-、8-、m-path 及長度。**(b)** $V=\{2,3\}$：同上（無 path 要解釋）。**(c)** $r=(1,1)$、$a=(1,6)$、$b=(4,4)$：$D_4,D_8$；邊點較近？

::: answer
**(a)** 4-path：$(3,6)\to(4,6)\to(4,5)\to(5,5)\to(6,5)$，**4**（$=D_4$）。8-path：$(3,6)\to(4,6)\to(5,5)\to(6,5)$，**3**（$=D_8$）。m-path：**4**（所有長度 3 的斜行都被共同 4-neighbour 擋住：$(3,6)\to(4,5)$ 因 $(3,5),(4,6)\in V$；$(4,6)\to(5,5)$ 因 $(4,5)=1\in V$）。

**(b)** 4-path：**不存在** —— $p$ 的 4-neighbours 只有 $(3,5)=2\in V$，而 $(3,5)$ 的 4-neighbours $(2,5)=0,(4,5)=1,(3,4)=1$ 都唔屬 V，4-component 只有 $\{(3,6),(3,5)\}$。8-path：$(3,6)\to(3,5)\to(2,4)\to(3,3)\to(4,3)\to(5,4)\to(6,5)$，**6**。m-path：**9**，$(3,6)\to(3,5)\to(2,4)\to(2,3)\to(3,3)\to(4,3)\to(5,3)\to(5,4)\to(6,4)\to(6,5)$（$(2,4)\to(3,3)$、$(4,3)\to(5,4)$、$(5,4)\to(6,5)$ 三個斜行都唔合法，各要多行一步）。

**(c)** $D_4(r,a)=5$、$D_8(r,a)=5$；$D_4(r,b)=6$、$D_8(r,b)=3$。$D_4$：a 較近；$D_8$：b 較近 —— $D_4$ 斜行一步算 2，$D_8$ 只算 1，而 b 喺 r 的對角方向。
:::

## P3 Spatial filtering & histograms（L4）

10×10 binary：A = cols 1–5 全 0、cols 6–10 全 1；B = 每行 0,1,0,1,…。3×3 averaging（1/9），stride 1。

**(a)** No padding 的 output size？要保持 10×10 要點 pad？**(b)** Valid filtering 後 A、B histogram 一樣嗎？**(c)** 8×8 output 的 non-zero histogram。**(d)** 點解原本 histogram 一樣，filter 後可以唔同？

::: answer
**(a)** $10-3+1=$ **8×8**；保持 10×10：top/bottom/left/right 各 zero-pad **1**。
**(b)** **NO**：A 只有一條 edge，大部分 window 全 0 或全 1；B 每個 window 必含 1 或 2 列的 1 → 只得 3/9、6/9。
**(c)** A：0:**24**、3/9:**8**、6/9:**8**、1:**24**（每行 0,0,0,3/9,6/9,1,1,1）。B：3/9:**32**、6/9:**32**。
**(d)** Histogram only counts how many pixels have each value, **not where they are**; filtering depends on the **spatial arrangement of neighbours**.
:::

## P4 Recovering an affine transformation（L3）

$(1,1)\to(4,3)$、$(3,1)\to(6,1)$、$(1,3)\to(6,5)$。**(a)** 求 6 個參數。**(b)** $(2,4)$ 去邊？**(c)** 點解 3 個共線點唔得？

::: answer
**(a)** $x'$：$a_{11}+a_{12}+a_{13}=4$、$3a_{11}+a_{12}+a_{13}=6$、$a_{11}+3a_{12}+a_{13}=6$ → $a_{11}=1,a_{12}=1,a_{13}=2$。$y'$：同法 → $a_{21}=-1,a_{22}=1,a_{23}=3$。$A=\begin{bmatrix}1&1&2\\-1&1&3\\0&0&1\end{bmatrix}$。
**(b)** $(2+4+2,\,-2+4+3)=\mathbf{(8,5)}$。
**(c)** 兩組方程共用係數矩陣 $[x_i\ y_i\ 1]$；共線 ⇒ rows linearly dependent（det = 0、rank 2）⇒ 方程唔獨立、無限多解；只知道沿直線方向點變，唔知垂直方向。
:::

## P5 Histogram equalization（L3）

3-bit、30×20（600 pixels）：$n_k$ = 30, 60, 90, 150, 120, 90, 40, 20。

::: answer
| $r_k$ | $n_k$ | $p_r$ | CDF | ×7 | $s_k$ |
|---|---|---|---|---|---|
| 0 | 30 | 0.05 | 0.05 | 0.35 | 0 |
| 1 | 60 | 0.10 | 0.15 | 1.05 | 1 |
| 2 | 90 | 0.15 | 0.30 | 2.10 | 2 |
| 3 | 150 | 0.25 | 0.55 | 3.85 | 4 |
| 4 | 120 | 0.20 | 0.75 | 5.25 | 5 |
| 5 | 90 | 0.15 | 0.90 | 6.30 | 6 |
| 6 | 40 | 0.067 | 0.967 | 6.77 | 7 |
| 7 | 20 | 0.033 | 1.00 | 7.00 | 7 |

Histogram：0:30、1:60、2:90、3:**0**、4:150、5:120、6:90、7:**60**。**唔 uniform**（uniform 應該每格 75）：同一 input 必須 map 去同一 output（bin 唔可以拆），rounding 令 level 3 空置、$r=6,7$ 合併到 7。
:::

## P6 Laplacian sharpening & bit-plane（MATLAB，L3/L4）

::: answer
- $K_4=\begin{bmatrix}0&1&0\\1&-4&1\\0&1&0\end{bmatrix}$、$K_8=\begin{bmatrix}1&1&1\\1&-8&1\\1&1&1\end{bmatrix}$；zero padding；中心負 → $c=-1$：$g=f-\nabla^2f$，clip 到 [0,255]。$K_8$ 結果更 sharp。
- Bit-plane：`bitget(img,k)*255`；watermark 喺 **bit plane 1（LSB）**。
:::


---

# Part II: Assignment 2（L3, L6, L7）

## A2-P1 Histogram Specification（20 pts，L3）
3-bit $10\times 10$（100 pixels）：$n_k = [4, 5, 7, 9, 11, 13, 15, 36]$。目標連續 CDF $G(z) = z^2 / 49$（$0 \le z \le 7$），即 $z_k^* = 7\sqrt{s_k}$，最後一步用 `round(x) = floor(x+0.5)`。

::: answer
- $s_k = [0.04, 0.09, 0.16, 0.25, 0.36, 0.49, 0.64, 1.00]$
- $z_k^* = 7\sqrt{s_k} = [1.40, 2.10, 2.80, 3.50, 4.20, 4.90, 5.60, 7.00]$
- $z_k = [1, 2, 3, \mathbf{4}, \mathbf{4}, 5, 6, 7]$（注意 $3.5 \to 4$！）
- Output histogram：`0:0, 1:4, 2:5, 3:7, 4:20, 5:13, 6:15, 7:36`（總和 100）。
- 合併嘅兩個輸入層級：$r=3$ 同 $r=4$ 都 map 去 $z=4$。
:::

## A2-P2 Mean Filters & Contraharmonic Limits（20 pts，L6）
- **(1) 3×3 Harmonic Mean** at $(3,3)$：window `3,5,3 / 2,7,2 / 5,3,5` $\Rightarrow \sum \frac{1}{g} = 2.742857 \Rightarrow \hat{f} = 9/2.742857 = \mathbf{3.281}$。
- **(2) Arithmetic vs Geometric**：Geometric 遇 1-pixel white line on black (0) background $\Rightarrow$ **NO（成條線變 0 消失）**，因窗口必含 0 令乘積變 0。
- **(3) Contraharmonic $Q=+1$** at $(4,2)$：window `2,2,7 / 3,5,3 / 1,2,4` $\Rightarrow \sum g = 29, \sum g^2 = 121 \Rightarrow 121/29 = \mathbf{4.172}$。只去 pepper、保留並放大 salt；Mixed salt-and-pepper 必選 **Median Filter**。
- **(4) Contraharmonic $Q=-1$ 極限**：8 個 $a>0$、1 個 $b>0$ $\Rightarrow \hat{f} = \frac{9ab}{8b+a}$。$b\to\infty$（salt）$\to \frac{9}{8}a$（成功壓抑）；$b\to 0^+$（pepper）$\to 0$（災難性變黑塊）。

## A2-P3 Order-Statistic & Adaptive Median（10 pts，L6）
中心 $(3,3)=0$，$3\times 3$ 排序：`0, 0, 0, 0, 0, 4, 5, 6, 7`；$5\times 5$ 外圍全 $4$。

::: answer
- **(a) Median**：$3\times 3 \to \mathbf{0}$；$5\times 5 \to \mathbf{4}$（17 個 4，第 13 個數係 4）。
- **(b) Alpha-trimmed ($d=4$)**：刪最細 2 個（0,0）同最大 2 個（6,7），餘 `0,0,0,4,5` $\Rightarrow 9/5 = \mathbf{1.8}$。
- **(c) Adaptive Median**：
  - $3\times 3$：min=0, med=0, max=7 $\Rightarrow$ Level A ($0<0<7$) **Fail** $\to$ Expand to $5\times 5$。
  - $5\times 5$：min=0, med=4, max=7 $\Rightarrow$ Level A ($0<4<7$) **Pass** $\to$ Go to Level B。
  - Level B：$0 < 0 < 7$ **False** $\to$ 輸出 current median $= \mathbf{4}$。
:::

## A2-P4 RGB → HSI & Power Spectrum / Inverse Filter（20 pts，L7/L6）

::: answer
- **(1) 四個象限 RGB → HSI**：
  - TL $(180,90,90) \Rightarrow H=0^\circ,\ S=0.25,\ I=120$
  - TR $(60,60,180) \Rightarrow \theta=120^\circ,\ B>G \Rightarrow H=240^\circ,\ S=0.4,\ I=100$
  - BL $(90,90,90) \Rightarrow H=0^\circ\text{ (undef)},\ S=0,\ I=90$
  - BR $(0,0,0) \Rightarrow H=0^\circ,\ S=0,\ I=0$
  - TL 乘以 0.5：$H, S$ **不變**，$I$ 減半（$60$）。
- **(2) $G = HF + N$**：$S_g = E[(HF+N)(HF+N)^*] = |H|^2 S_f + S_n + H E[FN^*] + H^* E[F^*N] = |H|^2 S_f + S_n$（用咗 $E[FN^*]=0$）。
  - $H=0.5, S_f=16, S_n=1 \Rightarrow S_g = 0.25(16)+1 = \mathbf{5}$；Inverse filter 雜訊功率 $= S_n / |H|^2 = 1/0.25 = \mathbf{4}$。
  - $|H|\to 0$ 時 $S_n/|H|^2 \to \infty$；$H=0$ 時 **undefined**。
:::

## A2-P5 Noise Filter Selection（30 pts，L6）
- Salt-only $\rightarrow$ Contraharmonic $Q = -1.5$；Pepper-only $\rightarrow$ Contraharmonic $Q = +1.5$；Mixed Salt-and-Pepper $\rightarrow$ Median Filter。

---

# Part III: Assignment 3（L8, L9, L10）

## A3-P1 Entropy & Huffman Coding（20 pts，L8）
$4\times 8$ 8-bit 影像（32 pixels，256 bits）：`10:12, 60:8, 120:6, 180:4, 240:2`。

::: answer
- 機率：`0.375, 0.25, 0.1875, 0.125, 0.0625` $\Rightarrow \hat{H} = \mathbf{2.108\text{ bits/pixel}}$。
- Huffman 碼字：`10 -> 11`, `60 -> 10`, `120 -> 00`, `180 -> 011`, `240 -> 010`。
- $L_{\text{avg}} = \mathbf{2.1875\text{ bits/pixel}}$；Total $= 32 \times 2.1875 = \mathbf{70\text{ bits}}$（比 3-bit 定長 96 bits 慳 26 bits）。
- $CR = 256/70 = \mathbf{3.657}$；$R_D = 1 - 1/3.657 = \mathbf{0.727}$。
- 編碼 `{240, 10, 180, 60, 120}` $= \texttt{010110111000}$；無需分隔符因為 **prefix-free code**（無任何碼字係另一碼字嘅前綴）。
:::

## A3-P2 Binary Morphology（10 pts，L9）
$7\times 7$ Binary Image $A$，$B = \{(0,0), (0,1), (1,0)\}$（非對稱 L 形！）。
- **核心提醒**：Erosion 要求 $(r,c), (r,c+1), (r+1,c)$ 全為 1；Dilation 令每個 1 點亮 $(r,c), (r,c+1), (r+1,c)$；Opening $= (A\ominus B)\oplus B$；Closing $= (A\oplus B)\ominus B$（記得全平面計完先切返 $7\times 7$！）。

## A3-P3 Delta Modulation（30 pts，L8）
$\alpha = 1,\ \zeta = 8,\ \dot{f}(0)=5$，$f = [5, 10, 15, 20, 25, 30]$：
- $\dot{f}(n)$ 序列：`5, 13, 21, 13, 21, 29`；Error $f-\dot{f}$：`0, -3, -6, +7, +4, +1`。
- 兩種失真：**Slope overload**（$\zeta$ 太細追唔上急升）同 **Granular noise**（$\zeta$ 太大喺平緩區上下震盪）。

## A3-P4 Quadtree Split & Merge + Otsu Derivation（20 pts，L10）
- **(a)** 先由上而下將任何非全同質區塊四分至全葉節點滿足 $Q(R_i)=\text{TRUE}$，再將所有相鄰同質葉節點合併成 2 個區域（前景與背景）。
- **(b)** 利用 $P_1+P_2=1$ 及 $m_G = P_1 m_1 + P_2 m_2$，得 $m_1 - m_G = P_2(m_1 - m_2)$ 及 $m_2 - m_G = P_1(m_2 - m_1)$，代入即證 $\sigma_B^2 = P_1 P_2 (m_1 - m_2)^2$。

## A3-P5 Otsu Implementation（20 pts，L10）
- 計算 `p = counts / MN`，`P1 = cumsum(p)`，`m = cumsum((0:255) .* p)`，`mG = m(end)`，$\sigma_B^2(k) = \frac{(m_G P_1 - m)^2}{P_1(1-P_1)}$（處理 $P_1=0$ 或 $1$ 為 0），取最大 $\sigma_B^2$ 對應嘅 $k^*$（多峰值取平均）。
