# 模擬試卷 2026（60 分鐘、5 題 × 20 分）

> 根據 2022 試卷 + 今年 Assignment 1 的風格擬題，覆蓋 L2–L5。**計時 60 分鐘、閉卷、可用計數機**，做完先對答案。所有答案已用程式驗算。

## Q1（20 分）Image Fundamentals【L2】

**(a)**（4 分）Define **sampling** and **quantization**. A $1024\times1024$ image has 256 gray levels: how many **bytes** are needed (no compression)? What artifact appears if the gray levels are reduced to 8?

::: answer
Sampling = digitizing the **coordinate** values；quantization = digitizing the **amplitude** values。$1024\times1024\times8$ bits $=$ **1,048,576 bytes**（1 MB）。8 levels → **false contouring**。
:::

**(b)**（10 分）For the image below (coordinates (row, col), 1-based), $p=(1,1)$, $q=(5,5)$, $V=\{2,3\}$. Find the shortest **4-, 8- and m-paths** (give the path and its length, or explain why none exists).

$$\begin{bmatrix}3&1&2&1&0\\0&2&0&3&1\\1&2&1&0&2\\3&0&2&2&1\\1&1&0&3&2\end{bmatrix}$$

::: answer
- **4-path：不存在**。$p=(1,1)=3$ 的 4-neighbours $(1,2)=1$、$(2,1)=0$ 都唔屬 V → p 孤立（4-adjacency 下）。
- **8-path：length 5**：$(1,1)\to(2,2)\to(3,2)\to(4,3)\to(4,4)\to(5,5)$。（$D_8=4$，但 $(3,3)=1$ 擋住直斜線，所以要 5。）
- **m-path：length 6**：$(1,1)\to(2,2)\to(3,2)\to(4,3)\to(4,4)\to(5,4)\to(5,5)$。檢查：$(1,1)\to(2,2)$ 共同 4-nbrs $(1,2)=1,(2,1)=0$ 唔屬 V ✓；$(3,2)\to(4,3)$ 共同 4-nbrs $(3,3)=1,(4,2)=0$ ✓；但 $(4,4)\to(5,5)$ 共同 4-nbr $(5,4)=3\in V$ ✗ → 要經 $(5,4)$，多一步。
:::

**(c)**（6 分）Compute $D_4(p,q)$, $D_8(p,q)$ and $D_e(p,q)$ for $p=(1,1)$, $q=(5,5)$. Why can the $D_m$ distance differ from $D_8$?

::: answer
$D_4=4+4=\mathbf 8$；$D_8=\max(4,4)=\mathbf 4$；$D_e=\sqrt{32}=\mathbf{5.657}$。$D_4,D_8$ only depend on **coordinates**；$D_m$ is the length of the **shortest m-path**, which depends on the **values of the pixels along the path and their neighbours**（本題 $D_m=6$）。
:::

## Q2（20 分）Intensity Transformation & Histograms【L3】

**(a)**（10 分）A 3-bit image with $MN=1000$：

| $r_k$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| $n_k$ | 100 | 250 | 300 | 150 | 80 | 60 | 40 | 20 |

Perform histogram equalization (show $p_r$, CDF, CDF×7, rounded $s_k$) and give the equalized histogram.

::: answer
| $r_k$ | $n_k$ | $p_r$ | CDF | ×7 | $s_k$ |
|---|---|---|---|---|---|
| 0 | 100 | 0.10 | 0.10 | 0.70 | 1 |
| 1 | 250 | 0.25 | 0.35 | 2.45 | 2 |
| 2 | 300 | 0.30 | 0.65 | 4.55 | 5 |
| 3 | 150 | 0.15 | 0.80 | 5.60 | 6 |
| 4 | 80 | 0.08 | 0.88 | 6.16 | 6 |
| 5 | 60 | 0.06 | 0.94 | 6.58 | 7 |
| 6 | 40 | 0.04 | 0.98 | 6.86 | 7 |
| 7 | 20 | 0.02 | 1.00 | 7.00 | 7 |

Equalized：0:0、1:**100**、2:**250**、3:0、4:0、5:**300**、6:**230**、7:**120**。
:::

**(b)**（4 分）Is the result uniform? Which input levels are merged? Why?

::: answer
**No.** Levels $r=3,4\to6$ and $r=5,6,7\to7$ are merged, while $s=0,3,4$ are empty. In the discrete case all pixels of the same input level must map to the same output level (a bin cannot be split), and rounding merges levels — HE only spreads the histogram over a wider range.
:::

**(c)**（6 分）Continuous case: $p_r(r)=\dfrac{2(L-1-r)}{(L-1)^2}$ and the specified $p_z(z)=\dfrac{2z}{(L-1)^2}$ on $[0,L-1]$. Find $z=f(r)$. Evaluate for $L=256$, $r=100$.

::: answer
$s=T(r)=(L-1)\int_0^r\frac{2(L-1-w)}{(L-1)^2}dw=2r-\frac{r^2}{L-1}$；
$G(z)=(L-1)\int_0^z\frac{2t}{(L-1)^2}dt=\frac{z^2}{L-1}=s$ ⇒ $z=\sqrt{(L-1)s}=\boxed{\sqrt{2(L-1)r-r^2}}$。
$L=256,r=100$：$z=\sqrt{51000-10000}=\sqrt{41000}\approx\mathbf{202.5}$。（檢查：$r=0\to0$、$r=L-1\to L-1$ ✓）
:::

## Q3（20 分）Spatial Filtering【L4】

$$f=\begin{bmatrix}2&4&6&8&10\\1&3&5&7&9\\0&2&9&6&8\\5&1&3&2&4\\7&6&0&1&3\end{bmatrix},\qquad w=\begin{bmatrix}0&1&2\\-1&0&1\\-2&-1&0\end{bmatrix}$$

**(a)**（6 分）With $w$ centred at $(3,3)$ (1-based), compute the **correlation** and **convolution** values.

::: answer
Window $=\begin{bmatrix}3&5&7\\2&9&6\\1&3&2\end{bmatrix}$。
Correlation：$0+5+14-2+0+6-2-3+0=\mathbf{18}$。
Convolution：$w$ rotate 180° $=\begin{bmatrix}0&-1&-2\\1&0&-1\\2&1&0\end{bmatrix}$ → $\mathbf{-18}$。
:::

**(b)**（4 分）3×3 **median** and 3×3 **box** outputs at $(3,3)$. Which better handles the bright outlier at the centre? Why?

::: answer
Sorted $1,2,2,3,\mathbf 3,5,6,7,9$ → median **3**；box $=38/9\approx\mathbf{4.22}$。Median 好啲：outlier 9 排喺尾，median 唔會揀；average 會將佢攤開。
:::

**(c)**（4 分）Using $K_8=\begin{bmatrix}1&1&1\\1&-8&1\\1&1&1\end{bmatrix}$, compute $\nabla^2f$ at $(3,3)$ and the sharpened value $g=f+c\nabla^2f$.

::: answer
Neighbours sum $=38-9=29$；$\nabla^2f=29-72=\mathbf{-43}$；centre negative → $c=-1$：$g=9+43=\mathbf{52}$。
:::

**(d)**（3 分）Is $w$ separable? Justify. What is the computational advantage of a separable 9×9 kernel?

::: answer
**No**：rows $[0,1,2],[-1,0,1],[-2,-1,0]$ 唔係互相的倍數（rank = 2，separable 要 rank 1）。9×9 separable：$\frac{81}{18}=\mathbf{4.5}$。
:::

**(e)**（3 分）Describe unsharp masking. Using the 3×3 box result from (b) as $\bar f$ and $k=1$, compute $g$ at $(3,3)$.

::: answer
Blur → mask $=f-\bar f$ → $g=f+k\cdot\text{mask}$（$k>1$ = highboost）。$g=9+(9-4.22)=\mathbf{13.78}$。
:::

## Q4（20 分）Frequency Domain【L5】

**(a)**（6 分）$f(x)=[2,0,1,3]$. Compute $F(0),F(1),F(2),F(3)$ using $F(u)=\sum_{x=0}^{3}f(x)e^{-j2\pi ux/4}$, and $|F(1)|$ and its phase angle.

::: answer
$F(0)=6$；$F(1)=(2-1)-j(0-3)=\mathbf{1+3j}$；$F(2)=2-0+1-3=\mathbf 0$；$F(3)=\mathbf{1-3j}$（$=F^*(1)$ ✓）。$|F(1)|=\sqrt{10}\approx\mathbf{3.162}$；phase $=\arctan(3/1)\approx\mathbf{71.57°}$。（IDFT 檢查：$f(0)=\frac{6+(1+3j)+0+(1-3j)}{4}=2$ ✓）
:::

**(b)**（4 分）How do the Fourier spectrum and phase change when the image is (i) translated, (ii) rotated by 45°?

::: answer
(i) Translation multiplies $F$ by $e^{-j2\pi(ux_0/M+vy_0/N)}$：**spectrum unchanged, phase changes**。(ii) Rotation：**the spectrum rotates by the same 45°**（phase 亦改變）。
:::

**(c)**（6 分）$D_0=20$. Give $H$ at $D=20$ and $D=40$ for ILPF, GLPF and BLPF ($n=2$). Which filter gives ringing and why?

::: answer
| | $D=20$ | $D=40$ |
|---|---|---|
| ILPF | 1 | 0 |
| GLPF $e^{-D^2/2D_0^2}$ | 0.607 | $e^{-2}=$ 0.135 |
| BLPF $\frac{1}{1+(D/D_0)^4}$ | 0.5 | $\frac1{17}=$ 0.0588 |

**ILPF** gives ringing：its sharp cutoff corresponds to a sinc-like spatial kernel with side lobes → ripples near edges。GLPF 冇 ringing；BLPF $n=2$ 幾乎睇唔到。
:::

**(d)**（4 分）Explain high-frequency-emphasis filtering $g=\mathfrak F^{-1}\{[k_1+k_2H_{HP}]F\}$ and why it is preferred to a plain highpass filter for X-ray enhancement.

::: answer
Plain highpass sets $H(0,0)=0$ → average intensity (DC) removed → dark image with only edges。$k_1$ **offsets the transfer function so the average intensity/tonality is kept**；$k_2$ **controls how much high frequency is added** → edges sharpened while gray tones remain（例 $k_1=0.5,k_2=0.75$，之後可再 HE）。
:::

## Q5（20 分）綜合【L3/L4】

**(a)**（5 分）An 8-bit pixel has value 200. Write its bit planes (8→1). If only planes 8–5 are kept, what is the reconstructed value and the storage fraction?

::: answer
$200=11001000_2$：plane 8..1 = 1,1,0,0,1,0,0,0。保留 8–5：$128+64=\mathbf{192}$；storage **1/2**。
:::

**(b)**（5 分）Each noisy frame has zero-mean uncorrelated noise with $\sigma=12$. How many frames must be averaged to get $\sigma=3$?

::: answer
$\sigma/\sqrt K=3\Rightarrow\sqrt K=4\Rightarrow K=\mathbf{16}$。
:::

**(c)**（5 分）Rotate by 90° about the origin, then translate by $(t_x,t_y)=(5,2)$. Give the single affine matrix and the image of $(3,4)$.

::: answer
$A=T\cdot R=\begin{bmatrix}1&0&5\\0&1&2\\0&0&1\end{bmatrix}\begin{bmatrix}0&-1&0\\1&0&0\\0&0&1\end{bmatrix}=\begin{bmatrix}0&-1&5\\1&0&2\\0&0&1\end{bmatrix}$；$(3,4)\to(-4+5,\ 3+2)=\mathbf{(1,5)}$。（次序：先做的 matrix 放右邊。）
:::

**(d)**（5 分）Bilinear interpolation: $f(0,0)=20$, $f(1,0)=60$, $f(0,1)=40$, $f(1,1)=100$. Find $f(0.5,0.25)$.

::: answer
$R_1=f(0.5,0)=0.5(20)+0.5(60)=40$；$R_2=f(0.5,1)=0.5(40)+0.5(100)=70$；$f=0.75(40)+0.25(70)=\mathbf{47.5}$。
:::
