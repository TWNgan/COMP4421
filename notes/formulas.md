## L2 Fundamentals

- **Image formation**：$f(x,y)=i(x,y)\,r(x,y)$，$0\le i<\infty$，$0\le r\le1$（transmission 用 transmittance）
- **Levels & storage**：$L=2^k$，range $[0,L-1]$；$b=M\times N\times k$ bits
- **Retinal image**：$\dfrac{\text{object height}}{\text{distance}}=\dfrac{h}{17\text{ mm}}$
- **Neighbours**：$N_4=\{(x\pm1,y),(x,y\pm1)\}$；$N_D=\{(x\pm1,y\pm1)\}$；$N_8=N_4\cup N_D$
- **m-adjacency**：$q\in N_4(p)$，或 $q\in N_D(p)$ 且 $N_4(p)\cap N_4(q)$ 冇 $V$ 值
- **Distances**：$D_e=\sqrt{(x-u)^2+(y-v)^2}$；$D_4=|x-u|+|y-v|$；$D_8=\max(|x-u|,|y-v|)$；$D_m$ = shortest m-path；$D_8\le D_e\le D_4$
- **Path length** = 步數 = pixels − 1

## L3 Intensity transformations & histograms

- **Threshold** $s=0\ (r<T),\ L-1\ (r>T)$；**Negative** $s=L-1-r$；**Log** $s=c\log(1+r)$；**Gamma** $s=cr^{\gamma}$（normalized：$s=(L-1)(r/(L-1))^{\gamma}$）
- **Gamma correction**：$s=r^{1/\gamma_0}$
- **Contrast stretching**：$s=\dfrac{r-r_{\min}}{r_{\max}-r_{\min}}(L-1)$
- **Bit-plane**：$f=\sum_{k=1}^{8}2^{k-1}b_k$；keep $n$ top planes → $n/8$ storage
- **Histogram**：$h(r_k)=n_k$，$p(r_k)=n_k/MN$
- **HE (continuous)**：$s=T(r)=(L-1)\int_0^r p_r(w)\,dw$，$p_s(s)=p_r(r)\left|\frac{dr}{ds}\right|=\frac{1}{L-1}$
- **HE (discrete)**：$s_k=\text{round}\left[(L-1)\sum_{j=0}^{k}p_r(r_j)\right]=\text{round}\left[\frac{L-1}{MN}\sum_{j=0}^{k}n_j\right]$
- **Matching**：$G(z)=(L-1)\int_0^z p_z(t)\,dt=s$ ⇒ $z=G^{-1}(s)=G^{-1}[T(r)]$；discrete：揀 $G(z_q)$ 最接近 $s_k$
- **Linear**：$H[af_1+bf_2]=aH[f_1]+bH[f_2]$（max ✗）
- **Averaging**：$\bar g=\frac1K\sum g_i$，$E\{\bar g\}=f$，$\sigma_{\bar g}^2=\frac{\sigma_n^2}{K}$
- **Shading**：$g=fh\Rightarrow f=g/h$
- **Bilinear**：$f=(1-\alpha)(1-\beta)A+\alpha(1-\beta)B+(1-\alpha)\beta C+\alpha\beta D$
- **Affine**：$[x'\ y'\ 1]^T=A[x\ y\ 1]^T$；Rotation $\begin{bmatrix}\cos\theta&-\sin\theta&0\\\sin\theta&\cos\theta&0\\0&0&1\end{bmatrix}$；Translation $\begin{bmatrix}1&0&t_x\\0&1&t_y\\0&0&1\end{bmatrix}$；Scaling $\text{diag}(c_x,c_y,1)$；Shear $\begin{bmatrix}1&s_v&0\\0&1&0\\0&0&1\end{bmatrix}$ / $\begin{bmatrix}1&0&0\\s_h&1&0\\0&0&1\end{bmatrix}$

## L4 Spatial filtering

- **Correlation**：$(w☆f)(x,y)=\sum_{s=-a}^{a}\sum_{t=-b}^{b}w(s,t)f(x+s,y+t)$
- **Convolution**：$(w⋆f)(x,y)=\sum\sum w(s,t)f(x-s,y-t)$（kernel rotate 180°）
- **Sizes**：valid $(M-m+1)\times(N-n+1)$；same $M\times N$（pad $a=(m-1)/2$）；full $(M+2a)\times(N+2b)$
- **Separable**：$w=w_1w_2^T$，cost $MNmn\to MN(m+n)$，$C=\frac{mn}{m+n}$
- **Smoothing (normalized)**：$g=\dfrac{\sum\sum w f}{\sum\sum w}$；box $\frac{1}{mn}\mathbf 1$
- **Gaussian**：$w(s,t)=\frac{1}{2\pi\sigma^2}e^{-\frac{s^2+t^2}{2\sigma^2}}$（truncate ≈ 3σ）
- **Derivatives**：$\frac{\partial f}{\partial x}=f(x+1)-f(x)$；$\frac{\partial^2 f}{\partial x^2}=f(x+1)+f(x-1)-2f(x)$
- **Gradient**：$M=\sqrt{g_x^2+g_y^2}\approx|g_x|+|g_y|$
- **Roberts**：$|z_9-z_5|+|z_8-z_6|$；**Sobel**：$|(z_7+2z_8+z_9)-(z_1+2z_2+z_3)|+|(z_3+2z_6+z_9)-(z_1+2z_4+z_7)|$
- **Laplacian**：$\nabla^2f=f(x+1,y)+f(x-1,y)+f(x,y+1)+f(x,y-1)-4f(x,y)$；kernels $[0\,1\,0;1\,{-4}\,1;0\,1\,0]$、$[1\,1\,1;1\,{-8}\,1;1\,1\,1]$
- **Sharpening**：$g=f+c\nabla^2f$（centre negative ⇒ $c=-1$）
- **Unsharp / highboost**：$g_{mask}=f-\bar f$，$g=f+k\,g_{mask}$（$k=1$ unsharp，$k>1$ highboost）

## L5 Frequency domain

- **Euler**：$e^{j\theta}=\cos\theta+j\sin\theta$；$|C|=\sqrt{R^2+I^2}$，$\theta=\arctan(I/R)$
- **FT pair**：$F(\mu)=\int f(t)e^{-j2\pi\mu t}dt$，$f(t)=\int F(\mu)e^{j2\pi\mu t}d\mu$
- **Box ↔ sinc**：$AW\frac{\sin(\pi\mu W)}{\pi\mu W}$
- **Convolution theorem**：$f⋆h\Leftrightarrow HF$；$fh\Leftrightarrow H⋆F$（2D 離散：$\frac{1}{MN}H⋆F$）
- **1D DFT**：$F(u)=\sum_{x=0}^{M-1}f(x)e^{-j2\pi ux/M}$；$f(x)=\frac1M\sum_{u=0}^{M-1}F(u)e^{j2\pi ux/M}$
- **4-point**：$F(1)=(f_0-f_2)-j(f_1-f_3)$，$F(2)=f_0-f_1+f_2-f_3$，$F(3)=F^*(1)$
- **2D DFT**：$F(u,v)=\sum_x\sum_y f(x,y)e^{-j2\pi(ux/M+vy/N)}$；$F(0,0)=MN\bar f$
- **Translation**：$f(x-x_0,y-y_0)\Leftrightarrow F(u,v)e^{-j2\pi(ux_0/M+vy_0/N)}$（$|F|$ 不變）
- **Centering**：$f(x,y)(-1)^{x+y}\Leftrightarrow F(u-M/2,v-N/2)$
- **Spectrum / power / phase**：$|F|=[R^2+I^2]^{1/2}$，$P=|F|^2$，$\phi=\arctan(I/R)$
- **Filtering**：$g=\mathfrak{F}^{-1}\{H(u,v)F(u,v)\}$；$D(u,v)=[(u-P/2)^2+(v-Q/2)^2]^{1/2}$
- **ILPF** $H=1\,(D\le D_0)$ else 0；**GLPF** $H=e^{-D^2/2D_0^2}$（$D_0$ 處 0.607）；**BLPF** $H=\frac{1}{1+(D/D_0)^{2n}}$（$D_0$ 處 0.5）
- **Highpass**：$H_{HP}=1-H_{LP}$；**GHPF** $1-e^{-D^2/2D_0^2}$；**BHPF** $\frac{1}{1+(D_0/D)^{2n}}$
- **Power enclosed**：$\alpha=100\sum_{\text{circle}}P(u,v)/P_T$
- **Unsharp (freq)**：$g=\mathfrak{F}^{-1}\{[1+kH_{HP}]F\}$；**High-frequency emphasis**：$g=\mathfrak{F}^{-1}\{[k_1+k_2H_{HP}]F\}$
