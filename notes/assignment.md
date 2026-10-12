# Assignment 1（2026 Fall）題型重溫

> 今年 TA 出的 Assignment 最能反映今年的出題風格。**你已交咗功課，答案基本正確**；呢度用嚟「唔睇答案再做一次」（retrieval），每題 5–8 分鐘。座標一律 **(row, column)**。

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
