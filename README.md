# UniBE CVG Computer Vision Interactive Labs

[English](#english) · [Deutsch](#deutsch) · [中文](#中文)

Source code of the interactive websites used in the University of Bern Computer Vision tutorials.

## English

To use the tutorials in your browser with nothing to install, open the [course website](https://sosekie.github.io/Unibe-CVG-CV-Interactive-Labs/). It links to every tutorial of the course.

### Included labs

| Lab | Folder | Topics |
| --- | --- | --- |
| Tutorial 01 | `tutorial-01-pinhole-camera-lab` | Pinhole camera, projection, field of view, interactive questions |
| Tutorial 02 | `tutorial-02-optics-filters-edges-lab` | Thin lenses, ray transfer, filtering, gradients and events |
| Tutorial 03 | `tutorial-03-interest-points-fitting-registration-lab` | Edges, interest points, fitting and registration |
| Tutorial 04 | `tutorial-04-shading-photometric-stereo-lab` | Normal integration, photometric stereo, reflectance map and nearby light |
| Tutorial 09 | [Gaussian Splatting & NeRF](tutorial-09-gaussian-splatting-nerf-lab/) | Gaussian fitting, splatting, reconstruction, neural fields |
| Tutorial 10 | [From Images to 3D](tutorial-10-images-to-3d-lab/) | Single-view ambiguity, SfM, representations, evaluation |
| Tutorial 11 | [From Images to Depth](tutorial-11-monocular-depth-lab/) | Monocular depth, Depth Anything V2, Depth Pro, MoGe-2 |
| Tutorial 12 | [Bayesian Estimation and MAP](tutorial-12-bayesian-map-lab/) | Likelihood, posterior inference, total variation |
| Tutorial 13 | [MAP Estimation in Practice](tutorial-13-map-practice-lab/) | Repeated measurements, unequal noise, sensor gain |

`site/` contains the course website and `api/` the small server that stores votes and released answers.

### Course PDFs

| Tutorial | Exercise sheet | Solution |
| --- | --- | --- |
| Tutorial 01 | [Tutorial PDF](tutorial-01-pinhole-camera-lab/materials/tutorial_01.pdf) | [Solution PDF](tutorial-01-pinhole-camera-lab/materials/tutorial_01_solution.pdf) |
| Tutorial 02 | [Tutorial PDF](tutorial-02-optics-filters-edges-lab/materials/tutorial_02.pdf) | [Solution PDF](tutorial-02-optics-filters-edges-lab/materials/tutorial_02_solution.pdf) |
| Tutorial 03 | [Tutorial PDF](tutorial-03-interest-points-fitting-registration-lab/materials/tutorial_03.pdf) | [Solution PDF](tutorial-03-interest-points-fitting-registration-lab/materials/tutorial_03_solution.pdf) |
| Tutorial 04 | [Tutorial PDF](tutorial-04-shading-photometric-stereo-lab/materials/tutorial_04.pdf) | [Solution PDF](tutorial-04-shading-photometric-stereo-lab/materials/tutorial_04_solution.pdf) |
| Tutorial 09 | [Tutorial PDF](tutorial-09-gaussian-splatting-nerf-lab/materials/tutorial_09.pdf) | [Solution PDF](tutorial-09-gaussian-splatting-nerf-lab/materials/tutorial_09_solution.pdf) |
| Tutorial 10 | [Tutorial PDF](tutorial-10-images-to-3d-lab/materials/tutorial_10.pdf) | [Solution PDF](tutorial-10-images-to-3d-lab/materials/tutorial_10_solution.pdf) |
| Tutorial 11 | [Tutorial PDF](tutorial-11-monocular-depth-lab/materials/tutorial_11.pdf) | [Solution PDF](tutorial-11-monocular-depth-lab/materials/tutorial_11_solution.pdf) |
| Tutorial 12 | [Tutorial PDF](tutorial-12-bayesian-map-lab/materials/tutorial_12.pdf) | [Solution PDF](tutorial-12-bayesian-map-lab/materials/tutorial_12_solution.pdf) |
| Tutorial 13 | [Tutorial PDF](tutorial-13-map-practice-lab/materials/tutorial_13.pdf) | [Solution PDF](tutorial-13-map-practice-lab/materials/tutorial_13_solution.pdf) |

The solution PDFs are intended for use after the tutorial discussion.

Tutorial 02 PDFs updated on 28 September 2026: Question 4 explains the signed-angle convention and the `-phi` label in the ray diagram.

### Requirements

- [Node.js](https://nodejs.org/) 22.13 or newer
- A current web browser
- Internet access only for the first dependency installation

### Run locally

```bash
git clone https://github.com/Sosekie/Unibe-CVG-CV-Interactive-Labs.git
cd Unibe-CVG-CV-Interactive-Labs
npm run setup
npm run dev:01
```

Open the local address printed in the terminal, normally `http://localhost:3000`. Stop the server with `Ctrl+C`, then start Tutorial 02 with:

```bash
npm run dev:02
```

Start Tutorial 03 with:

```bash
npm run dev:03
```

Start Tutorial 04 with:

```bash
npm run dev:04
```

No account is required. Votes and released answers come from the course server, as on the course website, so they need an internet connection; the visualizations also work offline. The development server is only reachable from your own computer.

## Deutsch

Um die Tutorials ohne Installation im Browser zu nutzen, öffne die [Kurswebseite](https://sosekie.github.io/Unibe-CVG-CV-Interactive-Labs/). Sie verlinkt alle Tutorials des Kurses.

### Enthaltene Labs

| Lab | Ordner | Themen |
| --- | --- | --- |
| Tutorial 01 | `tutorial-01-pinhole-camera-lab` | Lochkamera, Projektion, Sichtfeld, interaktive Fragen |
| Tutorial 02 | `tutorial-02-optics-filters-edges-lab` | Dünne Linsen, Strahltransfer, Filterung, Gradienten und Events |
| Tutorial 03 | `tutorial-03-interest-points-fitting-registration-lab` | Kanten, Interest Points, Fitting und Registrierung |
| Tutorial 04 | `tutorial-04-shading-photometric-stereo-lab` | Normalenintegration, photometrisches Stereo, Reflektanzkarte und nahe Lichtquelle |
| Tutorial 09 | [Gaussian Splatting & NeRF](tutorial-09-gaussian-splatting-nerf-lab/) | Gauß-Funktionen, Rekonstruktion und neuronale Strahlungsfelder |
| Tutorial 10 | [From Images to 3D](tutorial-10-images-to-3d-lab/) | Einzelbild, SfM, Repräsentationen, Auswertung |
| Tutorial 11 | [From Images to Depth](tutorial-11-monocular-depth-lab/) | Monokulare Tiefenschätzung, Depth Anything V2, Depth Pro, MoGe-2 |
| Tutorial 12 | [Bayes-Schätzung und MAP](tutorial-12-bayesian-map-lab/) | Likelihood, Posterior, totale Variation |
| Tutorial 13 | [MAP-Schätzung in der Praxis](tutorial-13-map-practice-lab/) | Wiederholte Messungen, ungleiches Rauschen, Sensorverstärkung |

`site/` enthält die Kurswebseite, `api/` den kleinen Server für Abstimmungen und veröffentlichte Antworten.

### Kursunterlagen als PDF

| Tutorial | Aufgabenblatt | Lösung |
| --- | --- | --- |
| Tutorial 01 | [Tutorial-PDF](tutorial-01-pinhole-camera-lab/materials/tutorial_01.pdf) | [Lösungs-PDF](tutorial-01-pinhole-camera-lab/materials/tutorial_01_solution.pdf) |
| Tutorial 02 | [Tutorial-PDF](tutorial-02-optics-filters-edges-lab/materials/tutorial_02.pdf) | [Lösungs-PDF](tutorial-02-optics-filters-edges-lab/materials/tutorial_02_solution.pdf) |
| Tutorial 03 | [Tutorial-PDF](tutorial-03-interest-points-fitting-registration-lab/materials/tutorial_03.pdf) | [Lösungs-PDF](tutorial-03-interest-points-fitting-registration-lab/materials/tutorial_03_solution.pdf) |
| Tutorial 04 | [Tutorial-PDF](tutorial-04-shading-photometric-stereo-lab/materials/tutorial_04.pdf) | [Lösungs-PDF](tutorial-04-shading-photometric-stereo-lab/materials/tutorial_04_solution.pdf) |
| Tutorial 09 | [Tutorial PDF](tutorial-09-gaussian-splatting-nerf-lab/materials/tutorial_09.pdf) | [Solution PDF](tutorial-09-gaussian-splatting-nerf-lab/materials/tutorial_09_solution.pdf) |
| Tutorial 10 | [Tutorial PDF](tutorial-10-images-to-3d-lab/materials/tutorial_10.pdf) | [Solution PDF](tutorial-10-images-to-3d-lab/materials/tutorial_10_solution.pdf) |
| Tutorial 11 | [Tutorial PDF](tutorial-11-monocular-depth-lab/materials/tutorial_11.pdf) | [Solution PDF](tutorial-11-monocular-depth-lab/materials/tutorial_11_solution.pdf) |
| Tutorial 12 | [Tutorial-PDF](tutorial-12-bayesian-map-lab/materials/tutorial_12.pdf) | [Lösungs-PDF](tutorial-12-bayesian-map-lab/materials/tutorial_12_solution.pdf) |
| Tutorial 13 | [Tutorial-PDF](tutorial-13-map-practice-lab/materials/tutorial_13.pdf) | [Lösungs-PDF](tutorial-13-map-practice-lab/materials/tutorial_13_solution.pdf) |

Die Lösungs-PDFs sind für die Verwendung nach der Besprechung im Tutorial vorgesehen.

Tutorial-02-PDFs aktualisiert am 28. September 2026: Aufgabe 4 erklärt die Winkelvorzeichen und die Beschriftung `-phi` im Strahlendiagramm.

### Voraussetzungen

- [Node.js](https://nodejs.org/) ab Version 22.13
- Ein aktueller Webbrowser
- Internetzugang nur für die erste Installation

### Lokal starten

```bash
git clone https://github.com/Sosekie/Unibe-CVG-CV-Interactive-Labs.git
cd Unibe-CVG-CV-Interactive-Labs
npm run setup
npm run dev:01
```

Die im Terminal angezeigte lokale Adresse öffnen, normalerweise `http://localhost:3000`. Den Server mit `Ctrl+C` beenden und Tutorial 02 starten mit:

```bash
npm run dev:02
```

Tutorial 03 startest du mit:

```bash
npm run dev:03
```

Tutorial 04 startest du mit:

```bash
npm run dev:04
```

Ein Konto ist nicht erforderlich. Abstimmungen und veröffentlichte Antworten kommen wie auf der Kurswebseite vom Kursserver und brauchen daher eine Internetverbindung; die Visualisierungen funktionieren auch offline. Der Entwicklungsserver ist nur auf dem eigenen Computer erreichbar.

## 中文

无需安装、直接在浏览器中使用：打开[课程网站](https://sosekie.github.io/Unibe-CVG-CV-Interactive-Labs/)，那里有本课程所有 tutorial 的链接。

### 包含的网站

| 网站 | 文件夹 | 内容 |
| --- | --- | --- |
| Tutorial 01 | `tutorial-01-pinhole-camera-lab` | 针孔相机、投影、视场角和互动题目 |
| Tutorial 02 | `tutorial-02-optics-filters-edges-lab` | 薄透镜、光线传递、滤波、梯度和事件相机 |
| Tutorial 03 | `tutorial-03-interest-points-fitting-registration-lab` | 边缘、兴趣点、拟合和图像配准 |
| Tutorial 04 | `tutorial-04-shading-photometric-stereo-lab` | 法线积分、光度立体、反射率图和近距离光源 |
| Tutorial 09 | [Gaussian Splatting & NeRF](tutorial-09-gaussian-splatting-nerf-lab/) | 高斯拟合、重建和神经辐射场 |
| Tutorial 10 | [From Images to 3D](tutorial-10-images-to-3d-lab/) | 单视图重建、运动恢复结构与评估 |
| Tutorial 11 | [From Images to Depth](tutorial-11-monocular-depth-lab/) | 单目深度估计、Depth Anything V2、Depth Pro、MoGe-2 |
| Tutorial 12 | [贝叶斯估计与 MAP](tutorial-12-bayesian-map-lab/) | 似然、后验推断、全变差 |
| Tutorial 13 | [MAP 估计实践](tutorial-13-map-practice-lab/) | 重复测量、不同噪声水平、传感器增益 |

`site/` 是课程网站，`api/` 是保存投票和答案发布状态的小型服务器。

### 课程 PDF

| Tutorial | 题目 | 解答 |
| --- | --- | --- |
| Tutorial 01 | [Tutorial PDF](tutorial-01-pinhole-camera-lab/materials/tutorial_01.pdf) | [Solution PDF](tutorial-01-pinhole-camera-lab/materials/tutorial_01_solution.pdf) |
| Tutorial 02 | [Tutorial PDF](tutorial-02-optics-filters-edges-lab/materials/tutorial_02.pdf) | [Solution PDF](tutorial-02-optics-filters-edges-lab/materials/tutorial_02_solution.pdf) |
| Tutorial 03 | [Tutorial PDF](tutorial-03-interest-points-fitting-registration-lab/materials/tutorial_03.pdf) | [Solution PDF](tutorial-03-interest-points-fitting-registration-lab/materials/tutorial_03_solution.pdf) |
| Tutorial 04 | [Tutorial PDF](tutorial-04-shading-photometric-stereo-lab/materials/tutorial_04.pdf) | [Solution PDF](tutorial-04-shading-photometric-stereo-lab/materials/tutorial_04_solution.pdf) |
| Tutorial 09 | [Tutorial PDF](tutorial-09-gaussian-splatting-nerf-lab/materials/tutorial_09.pdf) | [Solution PDF](tutorial-09-gaussian-splatting-nerf-lab/materials/tutorial_09_solution.pdf) |
| Tutorial 10 | [Tutorial PDF](tutorial-10-images-to-3d-lab/materials/tutorial_10.pdf) | [Solution PDF](tutorial-10-images-to-3d-lab/materials/tutorial_10_solution.pdf) |
| Tutorial 11 | [Tutorial PDF](tutorial-11-monocular-depth-lab/materials/tutorial_11.pdf) | [Solution PDF](tutorial-11-monocular-depth-lab/materials/tutorial_11_solution.pdf) |
| Tutorial 12 | [习题 PDF](tutorial-12-bayesian-map-lab/materials/tutorial_12.pdf) | [解答 PDF](tutorial-12-bayesian-map-lab/materials/tutorial_12_solution.pdf) |
| Tutorial 13 | [习题 PDF](tutorial-13-map-practice-lab/materials/tutorial_13.pdf) | [解答 PDF](tutorial-13-map-practice-lab/materials/tutorial_13_solution.pdf) |

解答 PDF 建议在课堂讨论结束后查看。

Tutorial 02 PDF 于 2026 年 9 月 28 日更新：第四题补充了角度的正负约定，以及光线图中 `-phi` 标注的含义。

### 环境要求

- [Node.js](https://nodejs.org/) 22.13 或更高版本
- 现代浏览器
- 仅首次安装依赖时需要联网

### 本地运行

```bash
git clone https://github.com/Sosekie/Unibe-CVG-CV-Interactive-Labs.git
cd Unibe-CVG-CV-Interactive-Labs
npm run setup
npm run dev:01
```

打开终端中显示的本地地址，通常是 `http://localhost:3000`。按 `Ctrl+C` 停止网站，然后运行 Tutorial 02：

```bash
npm run dev:02
```

运行 Tutorial 03：

```bash
npm run dev:03
```

运行 Tutorial 04：

```bash
npm run dev:04
```

本地使用不需要任何账号。投票和已公布的答案与课程网站一样来自课程服务器，因此需要联网；可视化部分离线也能使用。开发服务器仅允许本机访问。

## Tutorial 09: Gaussian Splatting & NeRF

[Open the lab](https://sosekie.github.io/Unibe-CVG-CV-Interactive-Labs/tutorial-09/) · [Complete source](tutorial-09-gaussian-splatting-nerf-lab/) · [Exercise PDF](tutorial-09-gaussian-splatting-nerf-lab/materials/tutorial_09.pdf) · [Worked solutions](tutorial-09-gaussian-splatting-nerf-lab/materials/tutorial_09_solution.pdf)

This independent buildless lab includes seven experiments and fourteen worked questions. Run `npm run dev:09`; verify with `npm run check:gaussians` and `npm run test:gaussians`. It needs Python 3 for the local server, Node.js for numerical checks, and no app dependencies. All small experiments and local question progress work without a course API account. The final Garden scene streams from an external WebGL viewer. Editable PDF sources are in `tutorial-09-gaussian-splatting-nerf-lab/materials/source/`.

## Tutorial 10: From Images to 3D

[Open the lab](https://sosekie.github.io/Unibe-CVG-CV-Interactive-Labs/tutorial-10/) · [Complete source](tutorial-10-images-to-3d-lab/) · [Exercise PDF](tutorial-10-images-to-3d-lab/materials/tutorial_10.pdf) · [Worked solutions](tutorial-10-images-to-3d-lab/materials/tutorial_10_solution.pdf)

This buildless lab connects image ambiguity, learned priors, structure from motion, representations and evaluation. Run `npm run dev:10` and validate with `npm run test:10`. The PDFs and their editable LaTeX sources are in the lab's `materials/` folder.
