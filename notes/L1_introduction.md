# L1 Introduction（課程導論）

> **考試比重：低（★☆☆）**｜建議用時：10 分鐘｜重點：定義（definition）、EM spectrum 次序、processing levels。
> 呢章多數係「概念題 / 定義題」，最多 2–4 分。唔好花太多時間，但定義句子要識寫。

## 1. 課程基本資料（知道就得）

- Instructor：Prof. Hao CHEN（陳浩）。Reference book：*Digital Image Processing*, Gonzalez & Woods, 4th Ed.（之後所有公式基本上跟呢本書）。
- Grading：Midterm **30%**、Final 40%、Assignments 30%（3 份，每份 10%）。
- 中期試範圍：**Introduction → Frequency Filtering**（即 L1–L5）。Color、Restoration、Compression 等不在今次範圍。
- Closed-book、closed-notes，**要帶 calculator** → 一定有計數題。

## 2. 乜嘢係 Image Processing？

課程將兩個字拆開：

| 字 | 內容 |
|---|---|
| **Image** | Fundamentals：image formation based on individual elements (**pixels**)、**Sampling and Quantization** |
| **Processing** | Manipulation of the image data：geometric transformations、enhancement / restoration、image segmentation、feature extraction、object recognition |

## 3. Digital Image 的正式定義（★ 必背）

::: exam
**Digital image:** An image can be defined as a two-dimensional function, $f(x, y)$, where $x$ and $y$ are spatial (plane) coordinates, and the value of $f$ at any point $(x, y)$ is the **intensity** or **gray level** of the image at that point.

**Pixel:** A digital image is composed of a finite number of elements, called **image elements or pixels** (picture elements).

**Digital image processing** refers to processing digital images by means of a digital computer.
:::

**白話解釋：**
- 一張圖喺電腦入面其實係一個 **2D 數字矩陣（matrix）**。例如 slides 隻貓：shape = **(400, 600)** → 400 rows（高）× 600 columns（闊）。
- 每格（pixel）有一個數字 = 光暗程度（intensity / gray level），例如 8-bit 圖：0 = 黑，255 = 白。
- 「Digital」= $x, y$ 同 $f$ **全部都係有限、離散（finite, discrete）** 的值。（將連續世界變成離散數字，就係 L2 講的 **sampling（取樣空間座標）** 同 **quantization（量化亮度）**。）

::: tip
記法：**f(x, y) = 位置 (x, y) 上的亮度**。之後所有 filter、transform，本質上都係「對呢個矩陣做數學運算」。
:::

## 4. Types of Digital Images：Electromagnetic (EM) Spectrum（★★ 可能考排序 / 配對）

::: key
**最常見的 digital images 係基於 EM radiation**，尤其是 **X-ray** 同 **visible** bands。
:::

**按能量由低到高（wavelength 由長到短）：**

**Radio → Microwave → Infrared → Visible → Ultraviolet → X-ray → Gamma ray**

（frequency ↑ ⇒ wavelength ↓ ⇒ photon energy ↑；$E = h\nu = hc/\lambda$）

::: tip
口訣：「**R**ed **M**onkeys **I**n **V**ans **U**se **X**-ray **G**lasses」= Radio, Microwave, Infrared, Visible, Ultraviolet, X-ray, Gamma（能量越嚟越高）。
:::

| Band | 例子（slides 上的） | 一句記住佢的用途 |
|---|---|---|
| **Gamma ray**（最高能量） | Nuclear medicine 全身骨掃描（bone scan / PET）、天文 gamma-ray 影像 | 病人注射放射性同位素，偵測放出的 gamma rays |
| **X-ray** | Chest X-ray、angiography（血管造影）、head **CT**、circuit board 檢查 | 穿透身體 / 物件，看內部結構 |
| **Ultraviolet** | **Fluorescence microscopy**（正常粟米 vs smut corn）、天文（Cygnus Loop） | 螢光顯微 |
| **Visible** | Fingerprint、remote sensing、**license (car) plate**、smartphone 相機 | 日常相機 |
| **Infrared** | Thermal imaging（偵測溫度 / 故障；low-light 環境）、land surface temperature、颶風 Katrina 衛星圖 | 「熱」影像 |
| **Microwave** | **Radar** image（Southeast Tibet） | 可探索難以到達的地表區域（穿雲、夜間都得） |
| **Radio**（最低能量） | **MRI**（knee、spine） | 磁力共振 |

**Other imaging modalities（非 EM 或電腦生成）：**
- **Ultrasound**（fetus、thyroid）——用聲波（acoustic），唔係 EM。
- **Scanning electron microscopy (SEM)**——例如 tungsten filament thermal failure。
- **Computer-generated**（例如 fractal images）。

::: warn
常見錯：以為 MRI 用 X-ray。**MRI 屬 Radio band**；**CT 屬 X-ray**；**PET / bone scan 屬 Gamma**；**Ultrasound 唔屬 EM**。
:::

## 5. General Image Processing System（硬件 / 軟件組件）

Problem domain → **Image sensors** → **Specialized image processing hardware** → **Computer** ↔ **Image processing software**、**Mass storage**、**Image displays**、**Hardcopy**，並透過 **Network / Cloud** 連接。

## 6. Digital Image Processing 的三個層次（★★ 必背）

| Level | 包括 | Input → Output |
|---|---|---|
| **Low-level** | Image acquisition and formation、**enhancement and restoration**、image colour、**compression** | image → image |
| **Mid-level** | **Image segmentation**、**object recognition** | image → attributes（edges、regions、object identity） |
| **High-level** | **Scene understanding** | 「making sense」of recognized objects |

- **Image processing** 個括號：由 acquisition 一路去到 **object recognition**。
- **Image analysis：computer vision and pattern recognition** 個括號：由 **segmentation** 去到 scene understanding。
- 兩者**重疊**喺 segmentation 同 object recognition。

::: exam
Low-level processes involve primitive operations (e.g., noise reduction, contrast enhancement) where **both inputs and outputs are images**. Mid-level processes (e.g., segmentation, recognition) take images as inputs but **output attributes extracted from those images**. High-level processing involves **"making sense" of an ensemble of recognized objects** (scene understanding).
:::

## 7. Applications（認得就得）

Super resolution（ICCV 2017）、low-light enhancement（Learning to See in the Dark, CVPR 2018）、image **demoiréing**、手機 **portrait mode**（segmentation + background blur）、image restoration（GFP-GAN 人臉修復、去模糊）、scientific discovery（2019 第一張 **black hole** 影像）、image-to-image translation（StarGAN）、machine vision：image classification、**license plate recognition**（optical character classification）、robotics / autonomous driving / drones（semantic understanding）、object detection（YOLO）、medical diagnosis（skin / breast cancer detection、report generation）、style transfer、image retrieval。

其他領域：consumer electronics、medical & biological、industrial（inspection、metrology、defect detection）、"smart" world（intelligent transportation、smart home、surveillance）、scientific（hyperspectral imaging、remote sensing、astronomy）。

## 8. 課程 Topics（中期試只考 Topic 1–4）

1. **Image Acquisition**：human visual system、image sampling and quantization → **L2**
2. **Intensity Transformations**：negative、log、gamma、piecewise linear、histogram processing（e.g. histogram equalization）→ **L3**
3. **Spatial Filtering**：replace each pixel by a function of the pixel and its neighbours（smoothing：box、Gaussian；sharpening）→ **L4**
4. **Filtering in the Frequency Domain**：frequency domain analysis，用 frequency-domain filters 做 smoothing / sharpening → **L5**
5. Color（pseudo-color、full-color）｜6. Restoration（based on mathematical **degradation models**, e.g. noise and blur）｜7. Compression｜8. Morphological processing｜9. Segmentation｜10. Registration｜11. Feature extraction｜12. Classification & deep learning｜13. Advanced topics（不在中期試範圍）

## 9. Image Processing 與其他領域的關係

Image Processing 與 **Computer Vision、Machine Learning、Computer Graphics、Artificial Intelligence** 互相重疊：
- **Image processing**：image → image（例如去噪、增強）。
- **Computer vision**：image → understanding / description。
- **Computer graphics**：model / description → image（方向相反）。

## ✅ 本章 Checklist（考前 1 分鐘自測）

- [ ] 我能用英文寫出 digital image、pixel、digital image processing 的定義。
- [ ] 我能按能量排出 EM spectrum 七個 bands，並各講一個例子（MRI = radio，CT = X-ray，PET = gamma）。
- [ ] 我能講出 low / mid / high-level processing 各自的 input / output。
