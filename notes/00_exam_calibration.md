# Exam calibration (from 2022 Fall midterm + 2026 Assignment 1)

## 2022 Fall midterm: 60 min, 5 Qs x 20 pts, with official solutions
- Q1 (20): Discrete histogram equalization table (3-bit, MN=2000; columns n_k, p=n_k/MN, CDF, CDF*(L-1), round) + equalized histogram (merge bins).
  (2) "Is HE always good?" -> No: may amplify background noise / reduce useful signal / remove small details.
  (3) Choose transform for given images: dark Fourier spectrum -> log or gamma<1; washed-out (bright) aerial image -> gamma>1.
- Q2 (20): Histogram specification (continuous): p_r(r)=a - a r/(L-1) (triangle), p_z(z)= b z^2/(L-1)^2.
  s=T(r)=(L-1)∫p_r = (L-1)ar - (a/2) r^2 ; G(z)=(L-1)∫p_z = b z^3 /(3(L-1)); z = G^-1(s) = cuberoot(3(L-1)s/b).
- Q3 (20): f(x,y)=x*y 4x4; h=[1 2 1;0 0 0;-1 -2 -1].
  (1) correlation at (2,2) = -16 ; convolution (rotate h 180) = +16.
  (2) effect: sharpening/edge detection (Sobel-like, derivative in x-direction (rows), detects horizontal edges); center weight 2 gives smoothing; coefficients sum to 0 -> zero response in constant areas.
  (3) 3x3 median, valid -> [[3,6],[6,8]] (2x2).
  (4) separable: h = h1 h2^T, cost MN·mn -> MN(m+n); advantage mn/(m+n) = 9/6 = 1.5.
  (5) iterate median -> converges to image invariant to median filter (root signal); iterate box -> converges to constant intensity.
- Q4 (20): (1) phase swap: reconstruction looks like image whose PHASE used (fox=(b)). (2) match ILPF D0=20/40, IHPF D0=10/40, band-pass to images (ringing). (3) DFT of f=[3,2,5,7]: F(0)=17, F(1)=-2+5j.
- Q5 (20): 5x5 3-bit image; Midpoint 3x3 = (max+min)/2 = 3.5; Geometric mean = (prod)^(1/9)=3.644 (fails for pepper (0) noise); Contraharmonic Q=2 = Σg^3/Σg^2 = 532/98 = 5.43 (Q>0 removes pepper, NOT salt); periodic noise -> DFT, locate conjugate impulses, notch reject filter (Butterworth notch pair), keep phase, IDFT.

## 2026 Assignment 1 topics (style indicator for this year)
- P1 image arithmetic: saturated addition C=min(A+B,31) histogram; difference image histogram (+5:150, -4:90, 0:1760).
- P2 adjacency: 4-/8-/m-paths with V sets, path lengths; D4, D8 distances. (p=(3,6), q=(6,5)) answers: V={0,1,2}: 4-path 4, 8-path 3, m-path 4; V={2,3}: no 4-path, 8-path 6, m-path 9. D4(r,a)=5, D8(r,a)=5, D4(r,b)=6, D8(r,b)=3.
- P3 spatial filtering: valid output size (10-3+1=8), padding 1 each side; histograms after 3x3 mean of step-edge vs stripes differ (A: 0:24, 3/9:8, 6/9:8, 1:24; B: 3/9:32, 6/9:32).
- P4 affine transform recovery from 3 point pairs: [1 1 2; -1 1 3; 0 0 1]; (2,4)->(8,5); collinear points -> singular system.
- P5 histogram equalization (600 px, L=8): s = 0,1,2,4,5,6,7,7; hist: 30,60,90,0,150,120,90,60; not uniform.
- P6 MATLAB: Laplacian K4=[0 1 0;1 -4 1;0 1 0], K8=[1 1 1;1 -8 1;1 1 1], g=f - lap (center negative => c=-1); bit-plane slicing (watermark in LSB plane 1).

## Implication
- Exam = calculations (show the table/steps) + short "explain/justify" answers + image-identification questions (which filter/transform produced which picture).
- 1 hour -> speed matters; must memorise formulas (closed book). Calculator allowed.
