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

## L6 Image Restoration

- **Degradation model**：$g(x,y) = (h \star f)(x,y) + \eta(x,y)$；$G(u,v) = H(u,v)F(u,v) + N(u,v)$
- **Noise ROI stats**：$\bar{z} = \sum z_i p_S(z_i)$；$\sigma^2 = \sum (z_i - \bar{z})^2 p_S(z_i)$
- **Mean filters**：Arithmetic $\frac{1}{mn}\sum g$；Geometric $\left(\prod g\right)^{1/mn}$；Harmonic $\frac{mn}{\sum 1/g}$；Contraharmonic $\frac{\sum g^{Q+1}}{\sum g^Q}$（$Q>0$ 去 pepper，$Q<0$ 去 salt，$Q=0$ arith，$Q=-1$ harmonic）
- **Order-statistic**：Median；Max（去 pepper）；Min（去 salt）；Midpoint $\frac{1}{2}(\max+\min)$；Alpha-trimmed $\frac{1}{mn-d}\sum g_R$（刪前後各 $d/2$）
- **Adaptive local noise reduction**：$\hat{f} = g - \frac{\sigma_\eta^2}{\sigma_{S}^2}(g - \bar{z}_S)$（若 $\sigma_S^2 < \sigma_\eta^2$ 設比值 $=1$）
- **Adaptive median**：Level A：$z_{\min} < z_{\text{med}} < z_{\max}$？Pass $\to$ Level B，Fail $\to$ 放大至 $S_{\max}$；Level B：$z_{\min} < z_{xy} < z_{\max}$？True $\to z_{xy}$，False $\to z_{\text{med}}$
- **Notch reject**：$H_{NR}(u,v) = \prod_{k=1}^Q H_k(u,v) H_{-k}(u,v)$；$H_{NP} = 1 - H_{NR}$
- **Power spectrum ($E[FN^*]=0$)**：$S_g = |H|^2 S_f + S_n$；Inverse noise power $= S_n / |H|^2$
- **Inverse filter**：$\hat{F} = \frac{G}{H} = F + \frac{N}{H}$
- **Wiener filter**：$\hat{F} = \left[\frac{1}{H}\frac{|H|^2}{|H|^2 + S_\eta/S_f}\right]G \approx \left[\frac{H^*}{|H|^2 + K}\right]G$（$K=0 \Rightarrow$ Inverse）

## L7 Color Image Processing

- **Chromaticity**：$x = \frac{X}{X+Y+Z}$，$x+y+z=1$；Cones：65% R, 33% G, 2% B；CIE 1931：R 700nm, G 546.1nm, B 435.8nm
- **CMY / CMYK**：$[C,M,Y]^T = [1,1,1]^T - [R,G,B]^T$；$K=\min(C,M,Y)$；$C'=\frac{C-K}{1-K}$（$K=1 \Rightarrow 0$）
- **RGB → HSI**：$I = \frac{R+G+B}{3}$；$S = 1 - \frac{3}{R+G+B}\min(R,G,B)$；$\theta = \arccos\frac{\frac{1}{2}[(R-G)+(R-B)]}{\sqrt{(R-G)^2+(R-B)(G-B)}}$；$H = \theta$ ($B \le G$) 或 $360^\circ - \theta$ ($B > G$)
- **Scaling RGB by $c>0$**：$H, S$ 不變，$I$ 乘以 $c$
- **RGB segmentation**：$g(x,y)=1$ if $D(\mathbf{c}(x,y), \mathbf{c}_T) \le T$

## L8 Image Compression

- **Compression ratio & Redundancy**：$C = \frac{b}{b'}$；$R = 1 - \frac{1}{C}$
- **Information & Entropy**：$I(E) = -\log_2 P(E)$；$\hat{H} = -\sum_{k=0}^{L-1} p_r(r_k)\log_2 p_r(r_k)$（bits/pixel）；$L_{\text{avg}} = \sum l(r_k)p_r(r_k) \ge \hat{H}$
- **Lossless predictive**：$\hat{f}(n) = \text{round}[\sum_{i=1}^m \alpha_i f(n-i)]$；$e(n) = f(n) - \hat{f}(n)$
- **Delta Modulation (DM)**：$\hat{f}(n) = \alpha \dot{f}(n-1)$；$e(n) = f(n)-\hat{f}(n)$；$\dot{e}(n) = +\zeta$ ($e>0$) else $-\zeta$；$\dot{f}(n) = \hat{f}(n) + \dot{e}(n)$
- **Fidelity**：$e_{\text{rms}} = \left[\frac{1}{MN}\sum\sum(\hat{f}-f)^2\right]^{1/2}$；$SNR_{ms} = \frac{\sum\sum \hat{f}^2}{\sum\sum(\hat{f}-f)^2}$

## L9 Morphological Image Processing

- **Reflection / Translation**：$\hat{B} = \{-b \mid b \in B\}$；$(B)_z = \{b+z \mid b \in B\}$
- **Binary Erosion & Dilation**：$A \ominus B = \{z \mid (B)_z \subseteq A\}$；$A \oplus B = \{z \mid (\hat{B})_z \cap A \neq \emptyset\} = \{a+b \mid a\in A, b\in B\}$
- **Duality**：$(A\ominus B)^c = A^c \oplus \hat{B}$；$(A\oplus B)^c = A^c \ominus \hat{B}$；$(A\bullet B)^c = A^c \circ \hat{B}$
- **Opening & Closing**：$A \circ B = (A\ominus B)\oplus B \subseteq A$；$A \bullet B = (A\oplus B)\ominus B \supseteq A$（兩者皆 idempotent）
- **Binary Algorithms**：Hit-or-Miss $(A\ominus B_1)\cap(A^c\ominus B_2)$；Boundary $\beta(A) = A - (A\ominus B)$；Hole filling $X_k = (X_{k-1}\oplus B)\cap I^c$；Connected components $X_k = (X_{k-1}\oplus B)\cap I$
- **Grayscale (flat)**：Erosion $\min_{(s,t)\in b} f(x+s,y+t)$；Dilation $\max_{(s,t)\in \hat{b}} f(x-s,y-t)$
- **Grayscale Algorithms**：Gradient $g = (f\oplus b) - (f\ominus b)$；Top-hat $T_{\text{hat}}(f) = f - (f\circ b)$；Bottom-hat $B_{\text{hat}}(f) = (f\bullet b) - f$

## L10 Image Segmentation

- **Basic global threshold**：$T_{\text{new}} = \frac{1}{2}(m_1 + m_2)$
- **Otsu's method**：$P_1(k) = \sum_{i=0}^k p_i$，$m(k) = \sum_{i=0}^k i p_i$，$m_G = \sum_{i=0}^{L-1} i p_i$
- **Between-class variance**：$\sigma_B^2(k) = P_1(m_1-m_G)^2 + P_2(m_2-m_G)^2 = P_1 P_2(m_1-m_2)^2 = \frac{[m_G P_1(k) - m(k)]^2}{P_1(k)[1-P_1(k)]}$；Separability $\eta^* = \frac{\sigma_B^2(k^*)}{\sigma_G^2}$
- **K-Means objective**：$J = \sum_{i=1}^k \sum_{\mathbf{z}\in C_i} \|\mathbf{z} - \mathbf{m}_i\|^2$
- **Normalized Cut**：$\operatorname{Ncut}(A,B) = \frac{\operatorname{cut}(A,B)}{\operatorname{Assoc}(A,V)} + \frac{\operatorname{cut}(A,B)}{\operatorname{Assoc}(B,V)}$

## L11 Image Registration

- **3D Rigid**：$T(\vec{x}) = R\vec{x} + \vec{d}$（6 DOF）；**3D Affine**：12 DOF（最少 4 對點）
- **SSD**：$\frac{1}{N}\sum [u(\vec{x}) - v(T(\vec{x}))]^2$（min，怕 outlier）；**SAD**：$\frac{1}{N}\sum |u - v|$（min，抗 outlier）
- **CC**：$\frac{\sum (u-\bar{u})(v-\bar{v})}{\sqrt{\sum(u-\bar{u})^2\sum(v-\bar{v})^2}}$（max，假設線性關係）
- **Mutual Information**：$MI(u,v) = h(u) + h(v) - h(u,v)$（max，適合 multi-modal）
- **Gradient Descent**：$T^{t+1} \leftarrow T^t - \alpha \nabla_T F$

## L12 Feature Extraction

- **Region**：Compactness $= \frac{p^2}{A}$；Circularity $= \frac{4\pi A}{p^2}$；**Euler number** $E = C - H$
- **Texture (1st-order)**：Smoothness $R = 1 - \frac{1}{1+\sigma^2}$；Uniformity $U = \sum p^2(z_i)$；Entropy $-\sum p(z_i)\log_2 p(z_i)$
- **GLCM**：$p_{ij} = g_{ij}/n$；Contrast $\sum(i-j)^2 p_{ij}$；Homogeneity $\sum\frac{p_{ij}}{1+|i-j|}$；Energy $\sum p_{ij}^2$
- **PCA / Hotelling**：$\mathbf{y} = \mathbf{A}(\mathbf{x}-\mathbf{m}_x)$；$\mathbf{C}_y = \operatorname{diag}(\lambda_1,\dots,\lambda_n)$；$\hat{\mathbf{x}} = \mathbf{A}_k^T \mathbf{y}_k + \mathbf{m}_x$；$\text{MSE} = \sum_{j=k+1}^n \lambda_j$
- **SIFT**：DoG 26 neighbors；low contrast $|D(\hat{\mathbf{x}})| < 0.03$；edge rejection $\frac{(r+1)^2}{r}$ with $r>10$；descriptor $4\times 4\times 8 = 128$-D

## L13 Image Classification & Deep Learning

- **Minimum-distance classifier**：$d_j(\mathbf{x}) = \mathbf{x}^T\mathbf{m}_j - \frac{1}{2}\mathbf{m}_j^T\mathbf{m}_j$；Boundary $d_i(\mathbf{x}) - d_j(\mathbf{x}) = 0$
- **Perceptron update**：$\mathbf{y}\in c_1$ 錯分 $\Rightarrow \mathbf{w} \leftarrow \mathbf{w} + \alpha \mathbf{y}$；$\mathbf{y}\in c_2$ 錯分 $\Rightarrow \mathbf{w} \leftarrow \mathbf{w} - \alpha \mathbf{y}$
- **Backprop update**：$w_{ij}^{(l)} \leftarrow w_{ij}^{(l)} - \alpha\,\delta_i^{(l)} a_j^{(l-1)}$；MSE+Sigmoid 輸出層 $\delta_j^{(L)} = (a_j^{(L)} - r_j) a_j^{(L)}(1-a_j^{(L)})$
- **CNN Output Size**：$O = \left\lfloor \frac{N - F + 2P}{S} \right\rfloor + 1$
