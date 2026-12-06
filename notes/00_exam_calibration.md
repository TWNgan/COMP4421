# COMP4421 Final Exam Calibration (2026 Fall)

- **Date & Time**: Dec 8, 9:00–10:30am (90 minutes, arrive 15 mins early)
- **Venue**: Rm 5404 (Rm 5403/5404), Lift 17–18
- **Mode**: Closed Book, Calculator allowed, 40% of total grade
- **Coverage**: All lectures (L1–L14) and tutorials

## Verified Exam Style (2022 Midterm + 2026 A1, A2, A3 + L14 Review)
1. **L1–L5 (Midterm scope, still tested in Final)**:
   - Adjacency ($N_4, N_8, m$-path) & distances ($D_4, D_8$), storage $MNk$
   - Discrete/Continuous Histogram Equalization & Specification
   - 2D Affine recovery from 3 points, Bilinear interpolation
   - Correlation vs Convolution, Separable speedup, Median/Laplacian/Sobel
   - 4-pt DFT, Phase swap, ILPF/BLPF/GLPF ringing & matching
2. **L6–L13 (Post-midterm core, heavy weight in Final)**:
   - **L6**: Harmonic / Geometric / Contraharmonic ($Q>0$ pepper, $Q<0$ salt, $Q=-1$ limit), Alpha-trimmed, Adaptive Median trace table, Notch reject for periodic noise, $S_g=|H|^2 S_f+S_n$, Inverse noise blowup vs Wiener filter.
   - **L7**: RGB→HSI matrix conversion ($B>G \Rightarrow 360^\circ-\theta$, RGB scaling), CMY/CMYK, Full-color HE/Smoothing/Segmentation in HSI vs RGB.
   - **L8**: Entropy $\hat{H}$, Huffman tree/codebook/$L_{\text{avg}}/CR/R_D$/prefix-free proof, Delta Modulation table + Slope overload & Granular noise, $e_{\text{rms}}/SNR_{ms}$.
   - **L9**: Binary Erosion/Dilation/Opening/Closing with asymmetric SE, Duality, Hit-or-Miss, Boundary, Hole Filling ($\cap I^c$), Connected Components ($\cap I$), Grayscale Flat Erosion/Dilation/Gradient/Top-Hat/Bottom-Hat.
   - **L10**: 1st vs 2nd derivative, Canny 4 steps (NMS + Hysteresis), Otsu $\sigma_B^2 = P_1P_2(m_1-m_2)^2$ derivation & calculation, Quadtree Split & Merge, K-Means, Min-cut vs Normalized Cut ($Ncut$).
   - **L11**: 3D Rigid (6 DOF) vs Affine (12 DOF, 4 pts), SSD/SAD/CC/Mutual Information (multi-modal), Gradient descent & coarse-to-fine.
   - **L12**: Compactness/Circularity/Euler ($E=C-H$), GLCM, PCA/Hotelling ($\text{MSE}=\sum_{j=k+1}^n \lambda_j$), SIFT 4 steps (26 neighbors, $|D|<0.03$, $r>10$, 128-D).
   - **L13**: Minimum-distance linear decision boundary, Perceptron updates & XOR limitation, Backprop, CNN receptive field/weight sharing/pooling/output size/overfitting (augmentation, dropout).
