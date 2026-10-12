# 2022 Fall Midterm（連官方答案 + 拆解）

> 原卷：60 分鐘、5 題 × 20 分。**先自己做，再撳「顯示答案」**（retrieval practice 比睇答案有效好多）。每題標咗對應章節。
> 今年範圍係 L1–L5：Q1–Q4 完全喺範圍內；**Q5 (1)–(4) 屬 Image Restoration（noise filters、notch filter），2026 L1–L5 slides 冇教**，所以排最後、了解即可。

## Q1（20 分）Histogram Equalization + 揀 transformation【L3】

Consider a 3-bit image of size $M\times N=50\times40$, intensity distribution：

| $r_k$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| $n_k$ | 300 | 240 | 160 | 400 | 100 | 250 | 200 | 350 |

**(1)** Fill out the table for histogram equalization（$n_k$、$p_r(r_k)=n_k/MN$、CDF、CDF×(L−1)、Round off），and give the equalized histogram.

::: answer
$MN=2000$，$L-1=7$。

| $r_k$ | $n_k$ | $p_r$ | CDF | ×7 | Round |
|---|---|---|---|---|---|
| 0 | 300 | 0.15 | 0.15 | 1.05 | 1 |
| 1 | 240 | 0.12 | 0.27 | 1.89 | 2 |
| 2 | 160 | 0.08 | 0.35 | 2.45 | 2 |
| 3 | 400 | 0.20 | 0.55 | 3.85 | 4 |
| 4 | 100 | 0.05 | 0.60 | 4.20 | 4 |
| 5 | 250 | 0.125 | 0.725 | 5.075 | 5 |
| 6 | 200 | 0.10 | 0.825 | 5.775 | 6 |
| 7 | 350 | 0.175 | 1.00 | 7.00 | 7 |

Equalized：$s$ = 0:**0**、1:**300**、2:**400**、3:**0**、4:**500**、5:**250**、6:**200**、7:**350**（總和 2000 ✓）。

**拎分位**：表格每欄都要寫（中間步驟有分）；最後一定要合併相同 $s$ 的 $n_k$。
:::

**(2)** Histogram equalization could enhance the contrast of images. Is it always good? Justify.

::: answer
**No.** It may **increase the contrast of background noise, while decreasing the useful signal**, or it can **remove small details**.（可補充：global method，cannot enhance local details；結果可能 washed-out。）
:::

**(3)** Which transformation(s) are proper to enhance images (a) and (b)? (i) log (ii) power-law γ<1 (iii) power-law γ>1 (iv) intensity-level slicing.

![2022 Q1(3) images](asset:q1_imgs)

::: answer
- **(a)**（Fourier spectrum，幾乎全黑）：**(i) log** 或 **(ii) γ < 1** —— 拉闊暗部。
- **(b)**（washed-out aerial image）：**(iii) γ > 1** —— 壓縮亮部、提高對比。
:::

## Q2（20 分）Histogram Specification（連續）【L3】

An image with intensities in $[0,L-1]$ has PDF $p_r(r)=a-\dfrac{ar}{L-1}$ (Figure a). Transform it so that it has the specified PDF $p_z(z)=\dfrac{b}{(L-1)^2}z^2$ (Figure b). Assume continuous quantities and find $z=f(r)$.

![2022 Q2 PDFs](asset:q2_pdfs)

::: answer
1. Equalize the input：
$$s=T(r)=(L-1)\int_0^r\left(a-\frac{aw}{L-1}\right)dw=(L-1)ar-\frac a2r^2$$
2. Equalize the specified PDF：
$$s=G(z)=(L-1)\int_0^z\frac{b}{(L-1)^2}w^2\,dw=\frac{b}{3(L-1)}z^3$$
3. Invert $G$：$z=G^{-1}(s)=\sqrt[3]{\dfrac{3(L-1)s}{b}}$
4. Substitute $s$：
$$z=\sqrt[3]{\frac{3(L-1)\left[(L-1)ar-\frac a2r^2\right]}{b}}$$

**拎分位**：寫出 $T(r)$、$G(z)$ 兩條積分，再寫 $z=G^{-1}[T(r)]$。（因 PDF 面積 = 1，$a=\frac{2}{L-1}$、$b=\frac{3}{L-1}$，可化簡為 $z=\sqrt[3]{(L-1)[2(L-1)r-r^2]}$，非必要。）
:::

## Q3（20 分）Spatial Filtering【L4】

$$f=\begin{array}{c|cccc} x\backslash y&1&2&3&4\\\hline 1&1&2&3&4\\2&2&4&6&8\\3&3&6&9&12\\4&4&8&12&16\end{array}\qquad h=\begin{array}{c|ccc} x\backslash y&1&2&3\\\hline1&1&2&1\\2&0&0&0\\3&-1&-2&-1\end{array}$$

**(1)** When the filter centres at $(x=2,y=2)$, compute the **correlation** and **convolution** results.

::: answer
Window（rows 1–3、cols 1–3）$=\begin{bmatrix}1&2&3\\2&4&6\\3&6&9\end{bmatrix}$。
- Correlation：$1(1)+2(2)+1(3)+0+0+0+(-1)(3)+(-2)(6)+(-1)(9)=\mathbf{-16}$
- Convolution：rotate $h$ by 180° → $\begin{bmatrix}-1&-2&-1\\0&0&0\\1&2&1\end{bmatrix}$ → $-1-4-3+3+12+9=\mathbf{16}$
:::

**(2)** Describe the effect of applying $h$ to $f$.

::: answer
**Image sharpening (edge detection)**. The difference between the third and first rows approximates the **partial derivative in the x-direction**, so it enhances edges in the **horizontal** direction. The centre weight 2 gives **some smoothing** by giving more importance to the centre point. The coefficients **sum to zero**, so the response is **zero in areas of constant intensity**, as expected of a derivative operator.
:::

**(3)** Apply a 3×3 **median** filter to $f$ (only where the filter fully overlaps → 2×2 result).

::: answer
$\begin{bmatrix}3&6\\6&8\end{bmatrix}$（左上 sorted：1,2,2,3,**3**,4,6,6,9）。
:::

**(4)** Is there an efficient way to compute $h⋆f$? (Hint: $h=h_1h_2^T$, $h_1=[1,0,-1]^T$, $h_2^T=[1,2,1]$.)

::: answer
Direct：order $MNmn$。Since $h$ is **separable**, by **associativity** $h⋆f=(h_1⋆h_2)⋆f=h_1⋆(h_2⋆f)$：first convolution $O(MNn)$, second $O(MNm)$, total $O(MN(m+n))$。Advantage $=\frac{mn}{m+n}=\frac{9}{6}=\mathbf{1.5}$。
:::

**(5)** (a) original；(b) 5× median filtering；(c) 5× box filtering. What if we keep iterating median on (b) and box on (c)?

![2022 Q3(5)](asset:q3_imgs)

::: answer
- Median：converges to **an image invariant to the filter**（再做都唔變）。
- Box：converges to **an image with constant intensity**（越嚟越模糊，最後一片平均灰）。
:::

## Q4（20 分）Fourier / Frequency Filtering【L5】

**(1)** (c) is reconstructed from the Fourier information of (a) and (b). Which phase does (c) use? (i) (a)'s phase (ii) (b)'s phase.

![2022 Q4 Figure 4.1](asset:q4_fig41)

::: answer
**(ii)** —— (c) 睇落係狐狸 (b)。Phase 決定 objects 的位置 / 形狀（image phase matters）。（4 分）
:::

**(2)** (a) original; (b)–(f) filtered by: (i) ILPF $D_0=20$ (ii) ILPF $D_0=40$ (iii) IHPF $D_0=10$ (iv) IHPF $D_0=40$ (v) band-pass. Match them.

![2022 Q4 Figure 4.2](asset:q4_fig42)

::: answer
| Image | (b) | (c) | (d) | (e) | (f) |
|---|---|---|---|---|---|
| Filter | (ii) ILPF 40 | (i) ILPF 20 | (iv) IHPF 40 | (v) band-pass | (iii) IHPF 10 |

推理：(b)(c) 模糊 = lowpass，(c) 更模糊 + ringing → $D_0$ 細（20）。(d)(f) 黑底 edges = highpass，(f) edges 較多較粗 → $D_0$ 細（10，去走較少頻率）；(d) 只剩極細 edges → $D_0=40$。(e) 灰底波紋 = band-pass。（10 分）
:::

**(3)** Four samples of $f(t)$, $\Delta T$ apart: $f(0)=3$, $f(1)=2$, $f(2)=5$, $f(3)=7$. Using $F(u)=\sum_{x=0}^{M-1}f(x)e^{-j2\pi ux/M}$, compute $F(0)$ and $F(1)$.

![2022 Q4 Figure 4.3](asset:q4_fig43)

::: answer
$F(0)=3+2+5+7=\mathbf{17}$
$F(1)=3+2e^{-j\pi/2}+5e^{-j\pi}+7e^{-j3\pi/2}=3+2(0-j)+5(-1+0)+7(0+j)=3-2j-5+7j=\mathbf{-2+5j}$（6 分）
:::

## Q5（20 分）Noise filters + notch【Image Restoration —— 2026 範圍外，了解即可】

$5\times5$ 3-bit image $g$（row = $x$）：

| | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| **1** | 0 | 2 | 1 | 4 | 5 |
| **2** | 7 | 4 | 5 | 3 | 6 |
| **3** | 1 | 0 | 3 | 7 | 3 |
| **4** | 2 | 3 | 1 | 0 | 2 |
| **5** | 1 | 1 | 2 | 5 | 5 |

**(1)** 3×3 **Midpoint** filter at $(3,2)$：$f=\frac12[\max+\min]$。
**(2)** 3×3 **Geometric mean** at $(2,4)$：$f=\left[\prod g\right]^{1/mn}$；can it remove pepper noise?
**(3)** 3×3 **Contraharmonic** ($Q=2$) at $(4,3)$：$f=\dfrac{\sum g^{Q+1}}{\sum g^{Q}}$；can it remove salt-and-pepper?
**(4)** Periodic noise shows a pair of conjugate impulses in the spectrum. How to restore?

![2022 Q5 Figure 5](asset:q5_fig5)

::: answer
1. Window rows 2–4、cols 1–3 → max 7、min 0 → $f=\mathbf{3.5}$
2. $(1\times4\times5\times5\times3\times6\times3\times7\times3)^{1/9}=113400^{1/9}=\mathbf{3.644}$。**Cannot** remove pepper noise：pepper = 0，乘埋之後成個結果都係 0（仍是 pepper）。
3. $\frac{27+343+27+1+1+8+125}{9+49+9+1+1+4+25}=\frac{532}{98}=\mathbf{5.43}$。**Cannot** remove salt：$Q>0$ 只適合 pepper；salt 值極大，會主導結果（$Q<0$ 先去 salt）。
4. ① DFT 得 spectrum；② 搵到一對 bright dots（impulses）；③ 用 **notch reject filter**（例如 Butterworth notch pair，notches 對準兩點）$H_{NR}=\prod_k H_k H_{-k}$；④ 用濾波後 spectrum + 原 phase 做 inverse DFT 還原。
:::
