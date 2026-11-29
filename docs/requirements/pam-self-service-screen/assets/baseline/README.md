# PAM 自助值机大屏 · 同渲染器设计基线

本目录归档的是 **设计基线**，不是业务实现截图。基线页由本地归档的 MasterGo HTML/DSL、图片/SVG 资源、本地字体和共享 ECharts 图表规格构成，在一台固定 Chrome 中按 1920×1080 渲染。后续实现与该 PNG 做整页、逐组件的全像素比对（阈值 `<3%`）。

图表层说明（用户 2026-11-29 确认）：3 张趋势图、6 张设备图、2 张环形图的可见元素在基线与实现中均由 ECharts Canvas 按同一份 `src/pages/self-service/charts/chart-spec.json` 绘制。该做法使图表层基线不再完全独立于实现；其余组件仍使用设计 DOM/SVG 基线。

## 1. 来源与边界

- 事实：页面骨架、组件层级和内部样式取自 `artifacts/design-extract/node-0-213011.html` 与 `artifacts/design-extract/components/*.html`。
- 事实：组件外框坐标采用已与设计预览核对过的几何（见 `docs/requirements/pam-self-service-screen/visual-calibration.md` B1）；组件内部尺寸、字体、颜色取自设计 DSL 与 `ui-tokens.yaml`。
- 事实：素材/资源来自 `artifacts/design-extract/resources/` 与 `src/assets/self-service/`；字体全部为本地文件。
- 事实：本基线生成过程中 **没有请求 MasterGo**，**没有截取 `src/` 实现页面**；除读取共享 `chart-spec.json` 的本地 ECharts 图表脚本外，页面无业务 JavaScript、无动画、无轮询、无网络字体/远程资源。
- 事实：数据文本镜像 Mock 展示值（`src/services/adapters/mock/self-service.ts`）：`09:01:00`、`23/08/2022 星期二`、`12:32:00 08/08`、三个 `2,120`、`2300/2700`、`100/19%` 等、`100/120`、`13,120`、5 行 A01 表格、A/J/C/H 四岛 40 台设备（A 岛第 10 台故障）、H01/A01 气泡设计数据（默认 hidden，hover 基线使用）。图表数据镜像设计：值机双系列 44/79、登机/航班控制设计数组、设备设计数组、环形 19/27/20/34。

## 2. 文件

| 路径 | 说明 |
| --- | --- |
| `index.html` | 纯静态基线页：内联 CSS + 设计 DOM/SVG + 11 个 ECharts 容器（本地 ECharts 脚本 + 共享 `chart-spec.json`，无远程资源）；H01/A01 气泡默认 `visibility:hidden` |
| `design-baseline.png` | Chrome 158 渲染的 1920×1080 默认基线截图（无气泡），1,285,456 bytes，SHA-256 `d56de172dd9dba3970bb6e44de979af10fa796a45e65972fbb737ed7f727a570` |
| `hover-bubble-H01.png` | hover 基线：H01 气泡 T15 尖端锚定（above，box 1148.344,333.625；panel 底 = kiosk 顶 y、tip x = kiosk.x+0.641w；side=right/pointerSide=left）的可见状态，146×94，10,257 bytes，SHA-256 `02978b9eb3d1dba7c45e1e8c56a53ae2a6fde77e549d61bbfb8e10474ad39836` |
| `hover-bubble-A01.png` | hover 基线：A01 气泡 T15 尖端锚定（above，box 525.203,270.688；side=right/pointerSide=left）的可见状态，145×94，11,890 bytes，SHA-256 `225e8100310321a1296e3a05cf3766e60a99299c44762847f0e60936fcd18336` |
| `scripts/build-design-baseline.mjs` | 从归档 DSL/数据与 `src/pages/self-service/charts/chart-spec.json` 生成 `index.html` 的构建脚本（仓库根相对） |
| `scripts/generate-design-baseline.mjs` | 自带静态服务器、连接 Chrome CDP、等待 `__BASELINE_CHARTS_READY__`、截图、断言并产出默认基线 + 两条 hover 基线（仓库根相对） |
| `artifacts/pam-self-service-screen/baseline/baseline-report.json` | 尺寸、字体、图片、组件框、浏览器、时间等机器证据 |
| `artifacts/pam-self-service-screen/baseline/vs-mastergo.json` | 与 MasterGo 整页预览的逐组件差异（只记录，不作通过口径） |
| `artifacts/pam-self-service-screen/baseline/vs-mastergo/*-diff.png` | 上述逐组件差异可视化（浅色为基线，红色为差异像素） |

`artifacts/` 在仓库 `.gitignore` 中；报告与差异图按流程要求生成并保留在工作区。

## 3. 生成与预览命令

生成基线 HTML（可选，当前 `index.html` 已归档；修改构建脚本后运行）：

```bash
node scripts/build-design-baseline.mjs
```

生成基线 PNG 与报告（要求本机 Chrome 以 CDP 9222 运行；脚本 **不会** 启动/关闭用户 Chrome，只会新建并关闭自己的标签页）：

```bash
node scripts/generate-design-baseline.mjs
```

脚本自带静态服务器：优先尝试 8090，占用时自动改用空闲端口，服务根目录固定为仓库根目录（ECharts UMD 从 `/node_modules/echarts/dist/echarts.min.js` 本地加载）。手动预览页面时，可使用已有的静态服务器（根目录必须是仓库根）：

```bash
node artifacts/_scratch/static-server.cjs . 8090
# 打开 http://127.0.0.1:8090/docs/requirements/pam-self-service-screen/assets/baseline/index.html
```

## 4. 渲染环境与字体

| 项 | 值 |
| --- | --- |
| Viewport | 1920×1080 |
| devicePixelRatio | 1 |
| Chrome | 158.0.8127.38 |
| UA | `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36` |
| 截图 | 1920×1080 PNG，1,285,456 bytes |

字体均为本地 `@font-face`：

| 字体 | 字重/用途 | 来源 |
| --- | --- | --- |
| Open Sans | 400/600/700 | `src/assets/self-service/fonts/open-sans-*.woff2` |
| Chakra Petch | 400/600/700 | `src/assets/self-service/fonts/chakra-petch-*.woff2` |
| MiSans | 400/500/600/700，按 `unicode-range` 分片 | `src/assets/self-service/fonts/misans/MiSans-*.min.css` |
| Alimama ShuHeiTi | 700，标题 | `docs/requirements/pam-self-service-screen/assets/resources/fonts/alimama-shuheiti-bold.woff2` |

字体栈保留 CJK 回退：`Open Sans → Microsoft YaHei/Arial`；`Chakra Petch → Bahnschrift/Segoe UI`；`MiSans → Microsoft YaHei/Segoe UI`；`Alimama ShuHeiTi → MiSans/Microsoft YaHei`。

机器检查：

- `document.fonts.check`：Open Sans、Chakra Petch、MiSans、Alimama ShuHeiTi 四类均 `true`。
- 页面 `<img>` 共 101 张，`naturalWidth > 0` 且 `complete` 全部通过。
- 无 `console.error`、无 `pageerror`。
- 2 个 `<script>`：1 个本地 `/node_modules/echarts/dist/echarts.min.js` + 1 个内联 init；`remoteScriptUrls=[]`（无远程 URL）。
- 11 个 `<canvas>`、11 个 `[data-chart]` 容器、11 个 ECharts 实例；`window.__BASELINE_CHARTS_READY__=true`。
- 标题装饰 SVG 的计算样式 `background-image` 全部为 `none`。
- 40 个带 `data-baseline` 的组件框全部与预期一致，最大坐标/尺寸偏差 `0.015 px`。
- H01/A01 气泡默认 `visibility:hidden`（报告 `hoverBubbles.defaultHidden=true`）；生成器逐个显示并裁剪出 `hover-bubble-*.png`，尺寸 146×94 / 145×94。

## 5. 组件外框（断言值）

| 组件 | x, y, w, h |
| --- | --- |
| header-bar | 0, 0, 1920, 96 |
| filter-bar | 912, 118, 511, 40 |
| left-panel | 25, 114, 456, 946 |
| left-content | 27, 156, 452, 904 |
| operation-metrics | 27, 156, 446, 143 |
| gauge-checkin / boarding / flight-control | 27/188/348, 172, 125, 111 |
| select | 27, 325.5, 140, 40 |
| donut-cards | 27, 381.5, 452, 206 |
| chart-checkin / boarding / flight-control | 27, 614/762/919, 452, 132/141/141 |
| terminal-scene | 411, 165, 1098.14, 690.19 |
| bubble-H01 / bubble-A01（T15 above 尖端锚定，panel 在 tip 右侧） | 1148.356, 333.64, 146, 94 / 525.216, 270.69, 145, 94 |
| bottom-table | 497, 829, 926, 237 |
| online-users | 1440, 114, 456.13, 116 |
| device-panel | 1443, 243, 456, 828 |
| device-content | 1446, 281, 452, 790 |

场景岛外框：A `411, 316.69`；J `686.27, 165`；H `1033.64, 379.64`；C `749.98, 538.16`，均为 475.5×317.03。

## 6. 与 MasterGo 预览的逐组件差异（只记录）

比较方法：用同一坐标从 MasterGo 整页预览 `docs/requirements/pam-self-service-screen/assets/previews/page/page-overview.png` 与基线 PNG 裁剪，再做 pixelmatch。**该比例不是验收阈值**：MasterGo 截图引擎与 Chrome 在文字灰度/SVG 滤镜上存在系统性差异；整页预览本身还缺少右上角 TravelSky logo。

| 组件 | 差异比例 | 比较尺寸 |
| --- | ---: | --- |
| 整页 | 10.90% | 1920×1080 |
| header-bar | 7.57% | 1920×96 |
| filter-bar | 8.37% | 511×40 |
| left-panel | 15.69% | 456×946 |
| operation-metrics | 8.65% | 446×143 |
| donut-card-single | 20.94% | 224×206 |
| donut-card-multi | 20.54% | 224×206 |
| chart-checkin | 26.48% | 452×132 |
| chart-boarding | 19.07% | 452×141 |
| chart-flight-control | 18.73% | 452×141 |
| bottom-table | 7.08% | 926×237 |
| online-users | 8.22% | 456×116 |
| device-panel | 24.17% | 456×828 |
| gauge-checkin | 12.70% | 125×111 |
| gauge-boarding | 12.33% | 125×111 |
| gauge-flight-control | 14.68% | 125×111 |
| bubble-H01 | 10.14% | 146×94 |
| bubble-A01 | 20.40% | 145×94 |
| terminal-scene | 6.41% | 1098×690 |
| island-A | 8.69% | 476×317 |
| island-J | 6.25% | 476×317 |
| island-H | 8.65% | 476×317 |
| island-C | 4.17% | 476×317 |

图表区域在基线中已是 ECharts 设计规格渲染，因此这些 “vs MasterGo” 比例同时包含设计规格与 MasterGo 预览引擎的差异，只作溯源记录。

## 7. 已知设计源差异与基线取舍

以下均只记录，不通过改基线来“贴” MasterGo 预览：

1. **整页预览缺 logo**：`page-overview.png` 右上角没有 TravelSky 图像像素，但组件预览与 DSL 明确要求 `image-5-0-213418.png` 60.44×32。基线保留 logo，因此 header 存在固定差异。
2. **导出预览的裁剪框与设计外框不一致**：组件导出图大于节点外框，如 left-panel 462×946、online 458×116、device-panel 460×828、scene 1099×691、bubble 155/154×103；B1 以节点外框为准（456×946、456.13×116、456×828、1098.14×690.19、146/145×94）。
3. **趋势卡高度**：设计 DSL 的 padding/border 自然高度为 136/145，而 B1 明确使用 132/141；基线固定卡片高度，并将标题放 `top:10`、绘图区放 `top:45`，底部只保留边框，未压缩绘图区。
4. **气泡方向按自动选边**：R12 起气泡不再固定外观，而是按 `computeBubblePlacement` 选边：右侧气泡使用 H01 指针（指针在左、顶部边框），左侧气泡使用 A01 镜像指针（指针在右、底部边框）。默认场景 H01/A01 均放右侧，故 A01 的 hover 基线为指针在左、顶部边框；设计 A01 的镜像形态用于气泡位于设备左侧时。MasterGo 组件预览显示 A01 整体 rotate(180) 的指针在右/上边框形态，与自动选边结果不同，只作溯源记录。
5. **环形图内部排版**：B1 按 95.59×89.26 固定环图盒宽；设计 DSL 的 flex 在导出预览中会让环图收缩到约 79px。为容纳四行完整图例，基线把四行数值都排成两行（`100/` + `19%` 等），环图固定 95.59。R10 起环图可见弧段由 ECharts pie 按共享 spec 渲染（19/27/20/34、圆角 4）；R11 细节纠正后主环 startAngle 113、padAngle 2，并新增环内 24 个浅青色径向刻度节点（第二 pie 系列、`rgba(114,242,255,0.15)`、padAngle 6）；R12 按设计将主环 radius 改为 `[76%,93%]`（带厚 7.58px）、刻度 `[54%,69%]`。R12 用户纠正图例右对齐：卡片 padding `16px 0`（设计仅上下），content padding `0 4px`，chart 位于 card+4（95.59 宽），legend row 位于 card 左+99.578 到 card 右-4（宽 120.4219），name 文本 60px，数值自然宽 + `text-align:right`，四行右缘均 = card right-4。
6. **设备/趋势柱**：R10 起不再内联设计 SVG；9 张柱图由 ECharts 按共享 spec 渲染。柱宽/柱距来自设计（双系列柱宽 3、间距 2；单系列柱宽 10；类目步距约 17.5）。渐变方向按设计渲染结果区分：`trend-checkin` 双系列两端不透明（青 #72F3FF→#A1F6FF、蓝 #2363E4→#1890FF）；`trend-boarding`/`trend-flight-control`/`device` 单系列为顶部 #1890FF 不透明 → 底部 rgba(35,99,228,0) 透明（设计 SVG rect `matrix(-1,0,0,-1,…)` 翻转 objectBoundingBox 渐变；设计 PNG 像素顶部 rgba(24,142,254,251) → 底部 rgba(59,81,126,69)）。ECharts 的 0..100 轴映射与设计 SVG 的 54.49px 柱高存在设计源内部 4.78px 差异，以共享 spec 为准。
7. **在线卡片矢量**：设计 DSL 中 `Vector 226` 为 98.45×4.26，实现 CSS 曾拉伸为 95.59×89.26。B1 使用设计固有尺寸，不继承实现的拉伸值。
8. **数据与文本栅格**：设计预览中部分文字是 MasterGo 引擎按设计字体栅格化的结果，Chrome 的字体加载/字距/抗锯齿不同；这是采用同渲染器基线的直接原因，不作为任何比例阈值。
9. **场景标签位置**：A 岛的标签在 DSL 中为 `left:349.6 top:232.92`，J/H/C 为 `left:354.96 top:229.01`，均为 2D `rotate(-32.25deg)`、`transform-origin: 0 0`；R12 起基线与实现均按该设计几何（实现基准 74.65%/72.24%，A 岛 offset(-5.36,3.91)、其余 (0,0)），不再使用 R11 的 3D 变换或 -1,-1 偏移。T15 用户指出岛名与背景错位；按设计预览 glyph 中心校准，基线与实现统一再减 (11.5,2)：基线 A `left:338.1 top:234.92`、J/H/C `left:343.46 top:231.01`，实现 A offset(-16.86,5.91)、J/H/C(-11.5,2)；字体/字号/旋转不变。
10. **设备侧溢出**：页脚最后一张设备卡底部在 1071px，距页面底 9px；趋势卡与设备卡按固定高度呈现，可能出现设计 DSL 自动高度下的 4px 内容余量差异。
11. **页面底色层**：按设计 DSL，`底色` 层位于 `z-index: 2`（场景 z1 之上）；基线已按此叠放。此前实现把 `screenBase` 放在 z0，导致场景边缘/装饰差异偏大（运行时验证：场景区域 10.85%→7.76%）；实现应向基线看齐。
12. **图表层基线依赖共享规格（用户确认取舍）**：B2/R10 起，基线页与实现都读取 `src/pages/self-service/charts/chart-spec.json` 并用 ECharts Canvas 绘制图表。基线因此不再独立于实现的图表配置；用户 2026-11-29 已确认“纯 ECharts 可见视觉”，接受该层基线独立性降低。图表外的组件仍完全由设计 DOM/SVG 基线约束。
13. **仪表几何回退设计原型 + 显式两层**：R11 曾按用户对 `special/gauge-1.png` 的纠正把环层抬高/放大（140×58、105×35、85×30）；R12 用户纠正后回退设计 DSL 几何：Ellipse139 `left/right 0、top 61.32%、bottom 0`（125×42.93 @top68.06）、Ellipse142 `12.37%/41.38%/32.63%`（94.05×28.83 @top45.93）、Ellipse143 `20.97%/68.58%/10.27%`（72.53×23.47 @left26.2/top76.11）。同时仪表拆为标题层（name+value，18.5/8、89×51；value 89×28 @18.5/31）与背景层（6 个 SVG）两个 absolute 容器，背景几何不影响标题。归档 SVG 自带 viewBox 且 `<img>` 默认 `preserveAspectRatio=meet`，只作溯源记录。
14. **岛标签恢复 2D + T15 校准**：设计 DSL 为 2D `rotate(-32.25deg)`、`transform-origin: 0 0`；R11 曾改为 3D 立起，R12 按设计回退。基线页 R12 使用设计 left/top（A 349.6/232.92，J/H/C 354.96/229.01），实现以 74.65%/72.24% 为基准并用 A 岛 offset(-5.36,3.91) 数据驱动。T15 按设计预览 glyph 中心校准：基线 A 338.1/234.92、J/H/C 343.46/231.01，实现 A offset(-16.86,5.91)、J/H/C(-11.5,2)。
15. **气泡默认隐藏且尖端锚定**：默认基线不含 H01/A01；hover 态另存 `hover-bubble-*.png`，与实现的 hover 截图做 `<3%` 比对。T15 起不再垂直居中贴侧边：生成器与实现共用 `computeBubblePlacement` 规则（above 主放置：tip = kiosk 顶面顶点 `x=kiosk.x+0.641w,y=kiosk.y`、panel 底 = kiosk 顶 y，panel 优先在 tip 右侧、不足翻左、两侧不足取更大侧并 clamp；上方放不下回退 side：右侧优先、不足翻左、垂直居中 clamp），并按 side 渲染指针/边框。默认场景 H01/A01/J05/C09/A10 为 above+right，H10 为 above+left；J 岛最上排 kiosk（上方不足）回退 side+right。

## 8. 复现与证据

- `baseline-report.json` 中保存了每个组件的 `expected/actual/delta/ok`、每张图片的 `naturalWidth/naturalHeight`、四类字体的 check 结果、`charts`（11 canvas/实例/ready）、`staticConstraints`（2 个本地脚本、0 远程 URL、11 canvas）、`hoverBubbles`（默认 hidden、两条 hover 基线的 box/size/sha256）和浏览器版本。
- `vs-mastergo.json` 中保存了每个组件的 `diffPixels`、`ratio`、差值图路径；所有比例只用于溯源，验收以基线 PNG 的 `<3%` 口径为准。
- 基线 PNG 与 hover 基线只由 `index.html` 渲染产生；`index.html` 只引用本地归档资源、本地字体和本地 ECharts UMD，不引用实现运行时或 AntD。
