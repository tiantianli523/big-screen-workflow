# UI 专项校准表与修复方案

流程来源：`.claude/skills/cdp-acceptance/visual-calibration.md`。本文件是当前需求唯一视觉校准台账。

## 口径变更：同渲染器设计基线（2026-11-29，用户确认）

- 事实：用设计稿自带 HTML（`artifacts/design-extract/node-0-213011.html` 及各组件 HTML）在 Chrome 1920×1080 渲染后与 MasterGo 预览 PNG 比对，即使实现完全等于设计 DSL，仍有 `filter-bar` 8.40%、`gauge-checkin` 12.70%、`chart-checkin` 18.21% 的差异；根因是 MasterGo 截图引擎与 Chrome 的文字灰度/子像素和 SVG 滤镜栅格不同，不是布局或实现错误。
- 决策（用户选择）：改为“同渲染器设计基线”。用本地归档的 MasterGo HTML/DSL、资源、字体构建静态设计基线页，在同一 Chrome、同一视口、同一字体环境下渲染并归档基线 PNG；实现与基线逐组件、整页严格全像素 `<3%`，全部机器判定。MasterGo 预览 PNG 继续归档，作为人工参考与设计溯源，不再作为机器 3% 基线。
- 约束：基线只使用本地归档资源与本地字体，不重新访问 MasterGo；基线源码、生成脚本、浏览器/字体版本和 PNG 一并归档；不得从实现截图生成基线。
- 字体：新增阿里妈妈数黑体 `Alimama ShuHeiTi-Bold.woff2`（来源 `npm @fontpkg/alimama-shu-hei-ti@1.0.5`，阿里巴巴设计，免费商用；归档到 `docs/requirements/pam-self-service-screen/assets/resources/fonts/` 与 `src/assets/self-service/fonts/`）。

## 触发与口径（历史记录，已被上节替代）

- 用户 2026-11-29 最新指令：**去除所有 MANUAL 判断，全部机器判定，全部基准偏差 <3%**；此前 system fonts/ECharts + manual 口径被覆盖，不保留任何 manual 例外。
- 验收：整页（PAM-VIS-001）、全部组件（PAM-VIS-002）、特殊组件视觉（PAM-SC-*-001）均按像素差异比 `<3%`；场景按**整场景总差** `<3%`（PAM-SC-SCENE-001），非文字/标签拆分只作诊断。
- 阈值保持 3%，不改阈值、不删断言、不放宽；无法达成时如实 blocked，报告实际 ratio、根因与所需决策。
- 环境：1920×1080、Mock 固定数据、时钟冻结 2022-08-23 09:01:00、ECharts `animation:false`、Chrome CDP 9222、dev server 127.0.0.1:8080。
- 组件区域比为整页同坐标裁剪（`tests/acceptance/visual-audit.ts`）；场景使用隔离重叠层 + 设计预览 alpha 合成。

## 全机器基准（2026-11-29，字体归档后）

命令：`npm run test:acceptance:pam:pre`；结果：11 passed / 3 failed（失败：PAM-VIS-001、PAM-VIS-002、PAM-SC-SCENE-001）。

| 组件/层级 | 实际 ratio | 阈值 | 文本差异占比（诊断） | 状态 |
| --- | ---: | ---: | ---: | --- |
| 整页 | 14.06% | <3% | 19.0% | fail |
| `header-bar` | 8.36% | <3% | 77.6% | fail |
| `filter-bar` | 9.01% | <3% | 74.0% | fail |
| `left-panel` | 17.96% | <3% | 17.0% | fail |
| `operation-metrics` | 8.82% | <3% | 34.6% | fail |
| `donut-card-single` | 21.91% | <3% | 32.3% | fail |
| `donut-card-multi` | 23.94% | <3% | 34.7% | fail |
| `chart-checkin` | 23.74% | <3% | 6.3% | fail |
| `chart-boarding` | 22.51% | <3% | 6.4% | fail |
| `chart-flight-control` | 22.07% | <3% | 6.6% | fail |
| `terminal-scene`（整页区域） | 10.85% | <3% | 16.8% | fail |
| `terminal-scene`（隔离整场景） | 3.19% | <3% | 标签 0.40pp | fail |
| `bottom-table` | 12.01% | <3% | 40.1% | fail |
| `online-users` | 20.25% | <3% | 16.6% | fail |
| `device-panel` | 28.55% | <3% | 10.2% | fail |
| `device-boarding-pass` | 29.57% | <3% | 11.0% | fail |
| `device-bag-tag` | 28.99% | <3% | 8.5% | fail |
| `device-id-card` | 32.45% | <3% | 10.1% | fail |
| `device-passport` | 29.66% | <3% | 9.7% | fail |
| `device-face` | 28.81% | <3% | 8.9% | fail |
| `device-barcode` | 30.33% | <3% | 12.5% | fail |
| `gauge-checkin` | 12.70% | <3% | 30.8% | fail |
| `gauge-boarding` | 13.07% | <3% | 31.7% | fail |
| `gauge-flight-control` | 14.73% | <3% | 40.5% | fail |
| `bubble-H01` | 10.00% | <3% | 48.7% | fail |
| `bubble-A01` | 20.64% | <3% | 23.5% | fail |

- 字体机器检查 PAM-FONT-001 通过：Open Sans/Chakra Petch/MiSans 已归档且 `document.fonts.status=loaded`；Alimama ShuHeiTi 无字体文件，manifest `unavailable`，标题回退 MiSans。
- 文本/非文字拆分证据：`artifacts/pam-self-service-screen/text-split/text-split.json`；整页文本差异占比 19.0%，非文字 81.0%。
- 证据：`artifacts/pam-self-service-screen/pre/results.json`、`pre/test-results/`、`text-split/`、`scene-masked-check2.json`。

## 同渲染器基线实测（2026-11-29，B1 完成后）

命令：`npx tsx artifacts/_scratch/baseline-audit.ts start`；基线 `assets/baseline/design-baseline.png`；组件按实现实际框裁剪。

| 组件 | ratio | 结论/根因 |
| --- | ---: | --- |
| 整页 | 10.51% | fail |
| header-bar | 3.07% | 临界；Alimama 未接入 + 时钟组几何 + logo/版权位置 |
| filter-bar | 8.56% | AntD 箭头/内边距/占位色/搜索图标与文字位置 |
| online-users | 12.47% | 标题 CSS 背景误叠 + Vector226 拉伸 + 数值位置 |
| bottom-table | 9.02% | AntD 行高/内边距/标题装饰背景 + Tag |
| bubble-H01 / A01 | 6.06% / 5.92% | 面板对齐/内容区 gap/分隔线/镜像细节 |
| operation-metrics | 0.58% | 通过（仪表几何一致） |
| gauge-checkin / boarding / flight-control | 0.00% / 2.64% / 0.04% | 通过 |
| donut-card-single / multi | 16.09% / 18.75% | ECharts 平面环 vs 设计倾斜环/图例 |
| chart-checkin / boarding / flight-control | 22.00% / 20.88% / 20.04% | ECharts vs 设计 DOM 柱/轴/图例；登机/航班多系列 |
| device-panel | 26.19% | 设备卡 6 张图表全部 ECharts |
| device-* 6 卡 | 26.69%–29.54% | 同上 |
| terminal-scene | 6.41% | 场景与基线差异（含覆盖层） |
| left-panel | 14.21% | 子组件聚合（图表/环形/标题） |

- 证据：`artifacts/pam-self-service-screen/baseline-audit-start/`（ratios.json、page-diff.png、逐组件 diff）。
- 结论：同渲染器基线把“跨引擎栅格差异”从实现残差中剥离；仪表已通过，剩余均为可修复的结构/样式/图表实现差异。

## 失败分类与已验证根因

1. **字体回退（文本区主导）**：header 文本差异占比 77.6%、filter 74.0%。Alimama ShuHeiTi 缺失导致标题字形不一致；Open Sans/Chakra/MiSans 已加载，但设计预览的中文回退字形与浏览器 CJK 回退字体不一致，中文文本仍存在字形/字宽差异。标题/筛选/表格等文本组件受此限制。
2. **ECharts canvas vs 设计自绘图表（结构性栅格）**：三类趋势图文本差异仅 6.3%–6.6%，非文字差异 13,100–13,400 px；设备 6 卡文本差异 8.5%–12.5%，非文字 11,000–16,500 px。柱/轴/图例/虚线的 canvas 栅格与设计 SVG/DOM 结构不同，24 根柱的边缘抗锯齿差异本身即可超过 3% 面积预算。
3. **实现与设计结构不一致（可修复项）**：online-users 卡片形状/装饰、donut 卡宽 221 vs 设计 224、图例条布局、仪表碗体/光圈、气泡 A01 镜像细节、表格标题条/文字颜色等与设计预览存在结构差异；这些不是字体或 canvas 固有限制，应在剩余轮次修复。
4. **设计基线内部不一致（需决策）**：`page-overview.png` 右侧标题栏缺少 `image-5` TravelSky logo（该区域无红色像素），但 `components/header-bar.png` 含 454 个 logo 像素、manifest 与需求均要求 logo 60.44×32。当前实现按设计层渲染 logo，因此与整页基线产生固定差异；不能用删除 logo 迎合缺陷基线。
5. **测试/环境**：字体加载、时钟冻结、ECharts 动画关闭已稳定；本轮基准无控制台错误。

## 修复轮次

历史轮次（旧 manual 口径，R1–R6，共 12 轮上限中的 6 轮）：

| 轮次 | 变更 | 实际差异 | 结果 |
| --- | --- | --- | --- |
| R1 | 筛选占位/字重/图表 24 槽/环形图/虚线 | 部分未改善 | blocked |
| R2 | 柱渐变/网格/设备 8px 单柱 | 设备 29.55%–33.10% | blocked |
| R3 | C/H 岛标签对调；PNG 原生尺寸试算；全局 kiosk 偏移搜索 | 4.10% | blocked |
| R4 | per-island kiosk 偏移（A 0,0；J 0.5,-0.5；H 0.5,0；C 0.5,0） | 3.83% | 改善 |
| R5 | 底座/标签偏移（base A 0,0；J/H 0.5,0.5；C 1,1；label -1,-1） | 3.63% | 改善 |
| R6 | 装饰独立偏移（A/J 12,12；H 12,-8；C -12,-12） | 3.19% 总差；非文字 2.79%；标签 0.40% | 未过 3% |

同渲染器基线轮次（业务实现 R7–R9；R10–R12 为复验/收尾，未改业务实现不占修复轮次；B1 基线构建不占轮次）：

| 轮次 | 目标 | 方案（失败分类/根因/拟改文件/验证） | 实际差异 | 结果 |
| --- | --- | --- | --- | --- |
| B1（基线，不占轮） | 生成 `assets/baseline/design-baseline.png` | 用 `artifacts/design-extract` 的 HTML/SVG/PNG 与本地字体构建 1920×1080 静态基线页；几何采用设计预览实测（header 0,0,1920×96；filter 912,118,511×40；left 25,114,456×946；scene 411,165,1098.14×690.19；bubbles 1243,309 / 591,250；table 497,829,926×237；online 1440,114,456.13×116；device 1443,243,456×828）；图表/表格用设计 DOM 结构（非 ECharts/AntD），环形图使用归档设计弧段 SVG；补 40 台 kiosk 与下拉三角图标。验证：尺寸、字体加载、图片 naturalWidth、无控制台错误、组件框与设计几何一致；与 MasterGo 预览的差异仅作溯源记录。 | 待执行 | 待执行 |
| R7 | header-bar / filter-bar / 区块标题 / online-users / bottom-table / bubbles | 基线实测：header 3.07%、filter 8.56%、online 12.47%、table 9.02%、bubble 6.06/5.92%。根因：Alimama 未接入；时钟组/版权位置；AntD 箭头为 chevron、select2 内边距 12 vs 9、占位色；搜索图标/文字 left 46；标题装饰条误加 CSS 背景；online Vector226 被拉伸；AntD 表格行高/内边距/标题装饰；气泡面板内容对齐。拟改：HeaderBar/FilterBar/SectionTitle/OnlineUsersCard/BottomTable/Bubble + CSS Modules；fonts.module.css 加 Alimama；自服务页 screenBase z-index 2。验证：`baseline-audit.ts` 组件 <3%，PAM-SC-HEADER-001 / PAM-FONT-001 / PAM-FLOW-001 / PAM-UI-002。 | header 3.07→0.00、filter 8.56→0.00、online 12.47→0.00、table 9.02→0.00、bubble 6.06/5.92→0.00–0.48；operation-metrics 0.58→0.57、gauges 0.00/2.64/0.04→0.00/2.64/0.00 未退化；scene 6.41→2.62–2.63（连续复跑），整页 10.51→7.48。 | 目标组件通过（主流程独立复跑 `baseline-audit-r7-verify`/`verify2`）。功能回归命令中 PAM-UI-001/PAM-FLOW-001/PAM-SC-HEADER-001/PAM-SC-BUBBLE-001/PAM-FONT-001 因共享 helper 等待 R8 才提供的 `data-chart-ready` 超时；PAM-BASE-001 因 baseline-report schema 与测试期望字段不一致失败；均未改测试/阈值。证据：`artifacts/pam-self-service-screen/baseline-audit-r7-b/`。 |
| R8 | trend charts（3）/ device-panel（6 卡） | 根因：ECharts canvas 栅格/绘图区/柱距与设计 DOM 不同。拟改：TrendBarChart/DeviceChart/DevicePanel 改为设计 DOM（5 条网格线、13 个时间标签、24 组柱、卡片标题/数值/收起）；移除 EChart 依赖或仅保留未用。验证：9 个组件 ratio、PAM-UI-002 调整后的 DOM 断言、PAM-FLOW 收起回归。 | chart-checkin/boarding/flight-control 22.00/20.88/20.04→0.00/0.00/0.00；device-panel 24.51→0.01；6 卡 26.69–27.83→0.00–0.06；operation-metrics 0.57→0.00、gauges 0.00/2.64/0.00→0.00/0.00/0.00；header/filter/table/online/bubbles 0.00 未退化；scene 2.62→1.32；donut 16.09→16.11/16.10（R9 处理）；left-panel 12.69→3.45；整页 7.48→1.09。EChart 改 SVG 渲染器以满足 PAM-UI-002「无 canvas」，环形图内部未改；PAM-UI-002/PAM-FLOW-001/PAM-POLL-001 3/3 通过，PAM-SC-DONUT 仍预期失败。 | 目标组件通过（0.00–0.06%） |
| R9 | donut cards（2）（gauge/bubble/table 已在 R7/R8 通过，本轮只复验） | 根因：ECharts 平面环 vs 设计倾斜环；卡宽 221 vs 224；content gap 4 vs 0、缺 `opacity:.8`；仅前两行数值两行。拟改：DonutCard 改归档弧段 SVG `img` + 设计图例 DOM，删除 `EChart`/`DonutChart` 与 `buildDonutSeries`，补 `donut-ring-single/multi` 资源映射。验证：`baseline-audit.ts r9` 全组件、`npm run test:acceptance:pam:pre`。 | donut-card-single 16.11→0.00、donut-card-multi 16.10→0.00；left-panel 3.45→0.00；page 1.09→0.03；24 组件中 23 个 0.00%、terminal-scene 0.07%；pre 15/15。 | 通过 |
| R10 | 纯 ECharts 图表 + 图例右对齐 + 柱渐变 | 按 T13 #1/#3/#5：图表改 ECharts Canvas 可见渲染（共享 `chart-spec.json`），更新图表基线为 ECharts 规格渲染；图例数值 28px 右对齐；所有柱 LinearGradient；更新 canvas/donut 断言。 | chart-checkin/boarding/flight-control 0.00/0.00/0.00；device-panel 0.00、6 卡 0.00；donut-card-single/multi 0.00/0.00；left-panel 0.00；header/filter/table/online/bubbles/scene 未退化（scene 0.07）；page 0.03%；canvas 11、tooltip 用例通过；pre 15/15。 | 目标组件通过 |
| R11 | hover 气泡 + 仪表光圈 + 3D 岛名 + 环形刻度 + 单系列渐变方向 | 按 T13 #2/#4/#5/#6 及用户细节图：默认移除 H01/A01；任意 kiosk hover 按设备几何计算气泡锚点（贴右缘、垂直居中、clamp），新增相邻关系断言；仪表外圈抬高/放大包住碗体底部；岛标签 3D 立起；环内补 24 个 ECharts 刻度节点并核对四段起始角/缺口；单系列柱渐变改为顶 #1890FF 不透明→底 rgba(35,99,228,0)。 | hover：默认 0 气泡；H01 视觉锚点 1173.672,443.969、A01 550.531,381.016、J05 999.297,323.828、A10 未在用，hover 视觉 0.00%；仪表外圈层盒 140×58（top51，原 125×42.93）、内圈 105×35/85×30；岛标签 matrix3d 3D；环形 24 刻度（592 canvas 像素）、startAngle 113/padAngle 2；单系列柱顶/底像素与设计同向。 | 目标达成（R12 复验） |
| R12 | 仪表几何/左面板对比、环形图环宽、岛名 2D 位置、气泡自动选边 | 按 T14：仪表 139/142/143 与基线回退设计原型百分比；donut 主环 [76%,93%]、刻度 [54%,69%]；岛标签 2D rotate/origin 0 0 且 A offset(-5.36,3.91)；新增 `computeBubblePlacement`（右侧优先/不足翻左/clamp）并更新 hover 基线与断言。 | page 0.00%、scene 0.01%、terminal-scene 0.01%、其余可见组件 0.00%；gauge 同渲染器 diff 0 px、亮环 x30..94/cy96.5 与设计一致；标签 bbox 与设计差 ≤0.004px；donut 带宽 median 7.0px（物理 7.58px）；hover H01/A01 0.00%、H10 左侧指针右；pre 16/16；verify EXIT 0。 | 通过（12/12） |

### R9 执行记录（2026-11-29）

- 命令：`npx tsx artifacts/_scratch/baseline-audit.ts r9`；`npm run test:acceptance:pam:pre`；`npm run typecheck`；`npm test`；`npm run build`；`npm run validate:docs`。
- 变更：`DonutCard.tsx` 改为 `data-testid="donut-chart-<id>"` 包裹归档弧段 `<img>`，图例四行数值全部 `count/<br/>percent%`；`donut-card.module.css` 按基线 224×206/flex:none、content `gap:0`+`opacity:.8`；删除 `.donutTicks`、`EChart.tsx`、`e-chart.module.css`、`DonutChart.tsx`、`donut-chart.module.css`；`grep -R "EChart\|echarts" src/pages/self-service src/utils/self-service.ts` 为空（默认 `/` demo 的 `src/charts` 保留 ECharts）。
- 资源：`src/assets/self-service/donut-ring-single.svg`（归档 `svg_bdffc380.svg`）、`donut-ring-multi.svg`（归档 `svg_23814a28.svg`），与归档逐字节一致；`resources.ts` 增加映射。
- 纯函数：删除 `buildDonutSeries`/`DonutDatum` 与 2 项单测；删除的是已移除的 ECharts series 构造功能，不是验收断言。
- 恢复记录：本轮曾为满足“整仓无 ECharts import”把默认 `/` demo 的 `src/charts/TrendChart.tsx` 改为 SVG 折线；复验后按协调要求 `git checkout -- src/charts/TrendChart.tsx` 恢复 demo 原 ECharts 实现并删除临时 `src/charts/trend-chart.module.css`。原因：demo 不在本需求范围，不应为整仓 grep 改动；自服务页移除 ECharts 的成果不变。恢复后重新验证：`npm run typecheck` 通过、`npm run build` exit 0（仅体积警告，1.98 MiB）、默认 `/` 冒烟（标题/销售额/无 console error，`trend-chart` 为含 canvas 的 DIV）、`npm run test:acceptance:pam:pre` 15/15 通过。
- 证据：`artifacts/pam-self-service-screen/baseline-audit-r9/`（`ratios.json`、`page-actual.png`、`page-diff.png`、逐组件 diff）；`artifacts/pam-self-service-screen/pre/results.json` 与 Playwright 输出。

### R10 执行记录（2026-11-29）

- 命令：`node scripts/build-design-baseline.mjs && node scripts/generate-design-baseline.mjs`；`npx tsx artifacts/_scratch/baseline-audit.ts r10`；`npm run test:acceptance:pam:pre`；`npm run typecheck`；`npm test`；`npm run build`；`npm run validate:docs`。
- 共享规格：新增 `src/pages/self-service/charts/chart-spec.json`（5 个完整 ECharts option：3 趋势 + 设备 + 环形）。基线 builder 读取该 JSON 注入 `index.html`；实现 import 后仅用运行时 `series.data`/percent 替换数据。图表层基线与实现不再独立，属用户已确认取舍。
- 实现：重建 `EChart.tsx`（CanvasRenderer、init/setOption/ResizeObserver/dispose、字体就绪 + rAF 后 `data-chart-ready="true"`）；`TrendBarChart`/`DeviceChart`/`DonutCard` 改 ECharts Canvas；删除 `ChartPlot.tsx`/`chart-plot.module.css` 与 R8 DOM 柱/网格/轴标签；图例数值加 `width:28px;text-align:right`；全部柱使用 LinearGradient。
- 图表规格：趋势/设备容器 442×81（趋势 left4/top45，设备 left4/top40）；grid 21.75/8/420.25/59.27；y 轴 0..100/interval 25；x 轴 24 类目 + ECharts graphic 13 个时间标签（含 24:00）；双系列柱宽 3/柱距 2，单系列柱宽 10；渐变青 #72F3FF→#A1F6FF、蓝 #2363E4→#1890FF；环形 pie 半径 62%–94%、中心 50%/50%、起始 90°、顺时针、padAngle 5、19/27/20/34（R11 细节纠正后改为 startAngle 113、padAngle 2，并新增 24 个环内刻度系列）。
- 基线：`design-baseline.png` 重新生成，1920×1080、1,262,959 bytes、SHA-256 `3c4b5cdc1b44a38a3dd4510d9817b4b822dfed33e2809292fdeb4409959ad262`；报告 `charts={ready:true,count:11,instances:11,canvasCount:11}`、`staticConstraints.scriptCount=2`（本地 ECharts UMD + 内联 init）、`remoteScriptUrls=[]`、图片 101 张、四类字体 loaded、无 console/page error；vs-mastergo 仅记录（图表区已是 ECharts 规格渲染）。
- 视觉（`baseline-audit.ts r10`）：page 0.03%；24 组件中 23 个 0.00%、terminal-scene 0.07%（非文字 0、标签 532 px）；3 趋势 0.00、6 设备 0.00、2 环形 0.00、device-panel/left-panel 0.00。
- 验收：`npm run test:acceptance:pam:pre` 15/15（PAM-VIS-001 page ratio 0.0002599=539 px；PAM-VIS-002 failures=[]；PAM-SC-SCENE-001 totalRatio 0.000702；PAM-UI-002 canvas 11/ready 11、趋势与环形 tooltip 可见且包含数据；PAM-SC-DONUT-001 每卡 1 canvas、数值 28px 右对齐；PAM-BASE-001 允许 2 个本地脚本、拒绝远程 URL）。tooltip 证据：趋势 `00:00 / 单人 44 / 多人 79`，环形 `仅值机: 19% (19%)`。
- 其他验证：`npm run typecheck`、`npm test`（89/89）、`npm run build`（exit 0，2.05 MiB 体积警告非失败）、`npm run validate:docs` 通过。
- 证据：`artifacts/pam-self-service-screen/baseline-audit-r10/ratios.json`、`page-actual.png`、逐组件 diff；`artifacts/pam-self-service-screen/baseline/baseline-report.json`、`vs-mastergo.json`；`artifacts/pam-self-service-screen/pre/results.json`。

### R11 执行记录（2026-11-29）

- 命令：`node scripts/build-design-baseline.mjs && node scripts/generate-design-baseline.mjs`；`npx tsx artifacts/_scratch/baseline-audit.ts r11`；`npm run test:acceptance:pam:pre`；`npm run typecheck`；`npm test`；`npm run build`；`npm run validate:docs`；`npm run validate:skills`。
- 纯函数：先在 `plan.md` 定义 `buildKioskBubble` 输入/输出/边界/预设；RED 4 项因函数缺失失败（`is not a function`），实现后 11/11。用户细节纠正后更新为“任意 kiosk 均按设备几何计算锚点”，覆盖 4 岛、H01/A01 计算锚点与相邻关系、fault 未在用红、右/下/上及场景小于气泡 clamp、rotation（H01 0 / A01 180）、非有限/非正入参抛 `RangeError`。
- 实现（hover 气泡）：默认不渲染 `snapshot.bubbles`；新增 `useKioskHover`（hover 为 `kiosk.id`，数据刷新后 kiosk 不存在即隐藏）；`TerminalScene` 每个 kiosk `onMouseEnter/onMouseLeave`；`Bubble` 增加 `pointer-events:none`、z-index 20/21（避免被面板遮挡或 hover 闪烁）；岛 root/base/decor/label 设为 `pointer-events:none` 并让 kiosk 可交互，使被岛底座覆盖的 A10 仍可 hover。用户细节纠正后不再使用固定锚点 1243,309 / 591,250；H01 视觉锚点 1173.672,443.969、A01 550.531,381.016、J05 999.297,323.828，气泡左缘紧贴 kiosk 右缘、垂直居中，H10 clamp 到 1363.14。
- 仪表：`gaugeRing139` 125×42.93→140×58（left -7.5px/top 51px，抬高包住碗体底部并允许溢出 125×111）；`gaugeRing142` 94.09×28.84→105×35；`gaugeRing143` 72.58×23.48→85×30；6 个 SVG 子层与动态数值不变。
- 岛标签：`rotate(-32.25deg)` → `translate(labelOffset) perspective(500px) rotateX(55deg) rotateZ(-32.25deg)`，`transform-origin:0 100%`（computed `0px 33px`，即底边）；`labelOffset` 与数据驱动位置保留。
- 环形图（用户细节纠正）：按 `special/donut-ring-single.png` 增加环内 24 个浅青色径向刻度节点（第二 ECharts pie 系列，radius 45%–67%、`rgba(114,242,255,0.15)`、padAngle 6、silent），非 CSS 叠加；主环 startAngle 90→113、padAngle 5→2，数据占比保持 19/27/20/34。实现 canvas 实测刻度像素 592、四段颜色齐全；角度边界（图像坐标，0°=右、顺时针）白→黄 316°（设计 329°）、黄→青 30°（设计 31°）、青→蓝 128°（设计 108°）、蓝→白 248°（设计 248°）；弧长差异来自设计预览采样与固定数据占比，数据占比按图例保留。
- 单系列柱渐变（用户细节纠正）：`trend-boarding`、`trend-flight-control`、`device` 的 itemStyle/emphasis 改为 offset 0 `#1890FF` → offset 1 `rgba(35,99,228,0)`；`trend-checkin` 双系列保持两端不透明。实现页采样：boarding/flight/device 柱顶 rgba(24,142,252,255)，柱底 rgba(15,26,57,255)/rgba(15,28,61,255)/rgba(17,33,78,255)（透明端与卡片背景合成）；设计 PNG x=34,y=63/114 采样顶部 rgba(32,133,225,153)/rgba(29,128,237,203) → 底部 rgba(58,77,112,66)/rgba(98,98,98,57)，方向一致。改动文件 `src/pages/self-service/charts/chart-spec.json`：`trend-boarding` 516 行起、`trend-flight-control` 860 行起、`device` 1204 行起；环形 tick 系列 1574 行起、主环 startAngle 1709 行、padAngle 1711 行。
- 基线：重建 `index.html` 69,901 bytes；默认 `design-baseline.png` 1,379,215 bytes、SHA-256 `7b8d1ad30ef261bfbb74305c147967f8664bea3210d736bf997fcfb75ce7c479`；40 框/101 图片/四类字体 loaded/11 canvas ready/2 本地脚本/0 远程 URL，最大框偏差 0.015px。默认气泡 `visibility:hidden`；`hover-bubble-H01.png` 146×94（15,167 bytes，SHA-256 `db250d02…5728b4b`）、`hover-bubble-A01.png` 145×94（15,513 bytes，SHA-256 `0b49cdec…5a5e196`），按计算锚点生成。
- 视觉：`baseline-audit r11` page 0.02%（427 px）、scene-region 0.05%（412 px），22 个默认可见组件全部 `<3%`（19 个 0.00%，filter-bar 1 px、left-panel 14 px、scene 412 px）；hover H01/A01 视觉均 0.00%（0 px）；PAM-SC-GAUGE-001 ring 层盒 140×58 / 105×35 / 85×30、gauge overflow visible；标签 computed transform 以 `matrix3d(` 开头。
- 验收：pre **16/16 passed**（新增 PAM-FLOW-004 含相邻关系与 H10 clamp；PAM-UI-002 默认 0 气泡；PAM-SC-BUBBLE-001 hover 后检查计算锚点/相邻/颜色/字体/hover 基线；PAM-SC-DONUT-001 新增 tick 像素与四色断言）。其他：`npm run typecheck`、`npm test`（93/93）、`npm run build`（exit 0，2.05 MiB 体积警告）、`npm run validate:docs`、`npm run validate:skills` 通过。
- 差异记录：归档 SVG 自带 viewBox 且 `<img>` 默认 `preserveAspectRatio=meet`，140×58 层盒的实际可见外环宽约 134px；MasterGo 预览中的底碗仍更大，属 SVG 固有比例/导出差异，仅溯源。岛标签 3D 是用户纠正（设计 DSL 为 2D rotate）；A 岛标签基线位置 349.6/232.92 与 J/H/C 354.96/229.01 的 DSL 差异保留，scene 剩余 410 label px 来自该位置/抗锯齿。环形刻度数量按用户“约 24 个”实现；设计预览按 24° 间隔可见约 15 个，差异已记录。
- 证据：`artifacts/pam-self-service-screen/baseline-audit-r11/ratios.json`、`artifacts/pam-self-service-screen/baseline/baseline-report.json`、`artifacts/pam-self-service-screen/r11-before/`、`r11-after/`（page/gauge/label/scene、`evidence.json`、`bar-gradient-evidence.json`、donut canvas probe、hover diff）、`artifacts/pam-self-service-screen/pre/results.json`。

### R12 执行记录（2026-11-29，T14，业务轮 12/12）

- 命令：`node scripts/build-design-baseline.mjs && node scripts/generate-design-baseline.mjs`；`npx tsx artifacts/_scratch/baseline-audit.ts r12`；`npm run test:acceptance:pam:pre`；`npm run typecheck`；`npm test`；`npm run build`；`npm run validate:docs`；`npm run validate:skills`。
- 纯函数：先在 `plan.md` 定义 `computeBubblePlacement` 输入/输出/边界/预设（右侧优先、左侧翻转、两侧不足取大侧、纵向中心 clamp、pointerSide）；`tests/unit/self-service.test.ts` 新增 6 项测试，RED 6 项均为 `computeBubblePlacement is not a function`，实现后 17/17；`buildKioskBubble` 改调用该函数并移除固定右贴/rotation。
- 仪表（T14 #1）：`operation-gauge.module.css` 与基线页同值回退设计原型：ring139 `left:0;right:0;top:61.32%;bottom:0`、ring142 `12.37%/41.38%/32.63%`、ring143 `20.97%/68.58%/10.27%`。实现 vs 设计原型 ring 盒（设计/实现）：139 `124.96875×42.921875 @27,240.0625` / `125×42.9375 @27,240.0625`；142 `94.046875×28.828125 @42.453125,217.921875` / `94.09375×28.859375`；143 `72.53125×23.46875 @53.203125,248.109375` / `72.59375×23.5`，均 ≤0.07px。亮环阈值 b>200/g>150/r<80：设计 x=30..94、y=94..99、cy=96.5、26 px；实现 x=30..94、cy=96.5、26 px；设计原型 vs 实现 125×111 全像素 diff=0。设计预览 `special/gauge-1.png`（140×125）为 MasterGo 导出，环 scaled 后更宽（主流程记录 w≈89/cy≈94.6），文字元素宽 89 vs 实现文本 65.8，属跨渲染器字体/导出比例差异，记录不改字体栈。
- 左面板整段对比（T14 #1）：实现 vs `page-overview.png` 同坐标 1x 差异：gauges 11.14%、donut-row 18.69%、chart-checkin 26.48%、chart-boarding 11.33%、chart-flight-control 10.93%、left-panel 12.99%。逐项分类：仪表为同渲染器 diff=0，MasterGo 差值来自导出比例/字体栅格；donut 环带半径/厚度与预览一致（见下），差值来自弧段边界/AA/图例字体；3 趋势为 ECharts canvas vs MasterGo 自绘柱（数据/渐变方向/柱宽已在 R10/R11 对齐，差值为文字/网格/虚线/AA）；选择器为 AntD vs 设计 DOM 渲染。无新增真实实现偏差。证据：`artifacts/pam-self-service-screen/r12-after/`（`region-*-diff.png`、`left-panel-compare.json`、`gauge-design-prototype-vs-app-diff.png`）。
- 环形图（T14 #2）：`chart-spec.json` 主环 `[62%,94%]`→`[76%,93%]`、环内刻度 `[45%,67%]`→`[54%,69%]`；startAngle 113/padAngle 2、24 刻度、颜色 `rgba(114,242,255,0.15)` 不变。实现 canvas 96×90 径向采样（23 条射线）：主带内缘 median 33.75、外缘 median 40.75/41、厚度 median 7.0/7.08px、最大 8.25px（物理 76%–93% × 44.63 = 33.92–41.5，厚 7.58）；设计预览 `donut-ring-single.png` 采样内缘 median 33.25、外缘 39.75、厚度 median 6.75。四色/24 刻度断言与 tooltip 保持；基线随共享 spec 重建。
- 岛标签（T14 #3）：`terminal-scene.module.css` 恢复 `rotate(-32.25deg)`/`transform-origin:0 0`，基准 `74.65%/72.24%`；Mock labelOffset A=(-5.36,3.91)、J/H/C=(0,0)。实现 bbox vs 设计原型：A `(760.593,527.953,51.914,49.554)` vs `(760.594,527.949,51.914,49.554)`；C `(1104.922,746.187,50.844,48.878)` 完全一致；H `(1388.578,586.013,53.447,50.521)` 完全一致；J `(1041.219,376.949,44.633,44.960)` 完全一致；computed transform `matrix(0.845728,-0.533615,0.533615,0.845728, …)`、origin `0px 0px`。
- 气泡自动定位（T14 #3）：`computeBubblePlacement` 右侧优先（气泡左缘=kiosk 右缘、指针左）、不足翻左侧（气泡右缘=kiosk 左缘、指针右）、两侧不足取大侧并 clamp、纵向中心 clamp；`Bubble.tsx` 按 `side` 选择指针资产/row-reverse/顶部或底部边框，新增 `data-side`/`data-pointer-side`。实测矩形：H01 `1173.672,443.969 146×94 right/left`；A01 `550.531,381.016 145×94 right/left`；J05 `999.297,323.828 146×94 right/left`；C09 `1098.016,626.484 146×94 right/left`（右侧空间 411.1px）；A10 `801.531,428.016 146×94 right/left`（fault 红）；H10 `1208.125,490.969 146×94 left/right`（右侧仅 84.46px）。hover 基线按基线页同一算法/外观重生成：H01 146×94/14,897 bytes/SHA-256 `7f86daf208dfda6967d106e4b231f7e1e3ee9ab1ec1c6b6bab28f8af7faaf956`；A01 145×94/15,207 bytes/SHA-256 `6f01f87f3159607a96747985001d8bc4509f12ac44bb29dd8c2ea8875a13bcd0`；实现 hover 视觉均 0.00%。
- 基线：`build-design-baseline.mjs` 同步仪表百分比、标签 2D/offset 0、气泡算法与 side 外观；`index.html` 70,512 bytes；`design-baseline.png` 1,285,628 bytes、SHA-256 `216e0d44b063dc8b0d251ecd21bede33b6681d373b49b3ff2bca50a124060ffd`；40 框/101 图/四类字体 loaded/11 canvas ready/2 本地脚本/0 远程 URL/无 console error；默认气泡 hidden；hover 基线 H01 14,897 bytes/SHA `7f86daf2…7faaf956`、A01 15,207 bytes/SHA `6f01f87f…13bcd0`。
- 视觉（`baseline-audit.ts r12`）：page 0.00%、scene-region 0.01%、terminal-scene 0.01%，其余 22 个可见组件全部 0.00%（含 gauges/3 趋势/6 设备/donut/left-panel）。
- 验收：pre **16/16 passed**；PAM-FLOW-004 覆盖 H01/A01/J05/C09/A10 右侧与 H10 左侧、指针侧/边框/资产断言；PAM-SC-BUBBLE-001 覆盖 H01/A01 hover 0.00% 与 H10 左侧形态；PAM-SC-GAUGE-001 断言 ring 盒与设计原型 ±0.5px；PAM-SC-SCENE-001 断言 4 岛标签 bbox 与设计 ±1px、2D matrix/origin；PAM-BASE-001 校验基线页设计几何与无 3D 残留。`npm run verify` EXIT 0（validate docs/skills、typecheck、99 单测、build）。
- 证据：`artifacts/pam-self-service-screen/baseline-audit-r12/`、`r12-before/`（R11 最终态复制）、`r12-after/`（`evidence.json`、`left-panel-compare.json`、gauge/label/donut/bubble 截图与 diff）、`artifacts/pam-self-service-screen/baseline/baseline-report.json`、`pre/results.json`。

基线构建规则（B1，R10 更新）：

- 基线只使用本地归档的 MasterGo HTML/DSL、`assets/previews`、`artifacts/design-extract/resources`、本地字体；不访问 MasterGo。
- 基线源码、生成脚本、PNG、浏览器版本、字体清单和与 MasterGo 预览的差异记录一并归档；不得从实现截图生成基线。
- 基线页中的文本值必须镜像 Mock 展示值（时钟 09:01:00、采集时间 12:32:00 08/08、2,120、2300/2700、13,120、100/120、表格行、A/J/C/H 四岛 40 台、A10 故障、气泡 H01/A01）。
- 基线仅允许本地 ECharts 脚本（读取共享 `chart-spec.json`）与对应 canvas；不引入动画、轮询或交互，所有内容静态可复现。PAM-BASE-001 拒绝任何远程 URL。

## 用户设计纠正（2026-11-29，T13）

用户在 pre 全绿后提出 6 条纠正，覆盖此前的图表实现与部分视觉层；同渲染器基线、全机器 3% 与“逐组件达标后再整页”的口径不变。纠正属于设计/交互需求变更，需同步更新基线页（B2）与实现，并重跑逐组件/整页。

| # | 纠正 | 落地方案 | 基线影响 | 轮次 |
| --- | --- | --- | --- | --- |
| 1 | 图表都要用 ECharts，可交互且效果与设计一致 | **用户选择纯 ECharts 可见视觉**：趋势/设备/环形图可见元素全部由 ECharts 绘制（CanvasRenderer，`animation:false`），柱/弧段数据、tooltip、hover 由 ECharts 提供；卡片标题/图例等非图表 DOM 保留设计样式。图表视觉基线改为 **ECharts 设计规格基线**：用本地 ECharts + 设计几何/颜色/数据配置渲染基线图表，基线与实现共享同一 `echarts-spec`，逐组件仍按 <3% 机器比对；该做法降低图表层基线的独立性，已由用户确认取舍。 | 更新基线图表为 ECharts 规格渲染；`PAM-BASE-001` 允许本地 ECharts 脚本；`PAM-UI-002` canvas 数从 0 改回 11；donut 测试改为 canvas | B2/R10 |
| 2 | 中间区域 hover 展示气泡；细节纠正：任意 kiosk（含 H01/A01）按设备几何计算锚点，不再用固定 1243,309 / 591,250 | **用户选择仅 hover 显示**：默认不渲染任何气泡；每个 kiosk mouseenter/mouseleave 时生成对应气泡（纯函数 + 单测），mouseleave 隐藏；气泡左缘紧贴 kiosk 右缘、垂直居中、场景内 clamp；H01/A01 保留设计外观但位置计算；新增 CDP hover 用例并断言气泡-kiosk 相邻关系；默认基线与整页截图移除两气泡；hover 状态按计算位置另生成 H01/A01 的 hover 基线用于 <3%。 | 默认基线移除两气泡；hover 基线按计算锚点 1173.672,443.969 / 550.531,381.016 | B2/R11 |
| 3 | 环形图分类数字右对齐 | 图例数值固定宽度（28px）+ `text-align:right`，四行两行数值右缘对齐。 | 更新基线 donut 图例 | B2/R10 |
| 4 | 业务操作数据底部光圈更大，分内圈外圈；细节纠正：外圈抬高/放大包住碗体底部 | 按设计 `special/gauge-1.png` 校准：Ellipse139 外圈 125×42.93→140×58（top 51，允许溢出 125×111），142/143 内圈 105×35 / 85×30；外圈抬高后围绕碗体底部，内圈清晰可见；保留 6 个 SVG 子层与动态数值。 | 更新基线 gauge 层 | B2/R11 |
| 5 | 多个柱状图柱体是渐变，不是纯色；单系列渐变方向为顶部 #1890FF 不透明 → 底部 rgba(35,99,228,0) 透明 | 事实：用户贴的 CSS `linear-gradient(180deg,#2363e400 0%,#1890ff 100%)` 是设计图层声明；设计柱 SVG `assets/resources/icons/chart-bar-gradient.svg`（及 -2）的每个 rect 带 `transform="matrix(-1,0,0,-1,...)"`，objectBoundingBox 渐变随形状翻转，所以渲染方向为顶部 #1890FF 不透明、底部 #2363E4 透明。像素证据：`assets/previews/components/chart-boarding.png` 柱中心 x=34、y=63..114 顶部 rgba(24,142,254,251) → 底部 rgba(59,81,126,69)；`chart-flight-control.png`、`device-chart-boarding-pass.png` 一致；Chrome 渲染 `artifacts/_scratch/prototype/design.html` 截图 `artifacts/_scratch/design-html-boarding.png` 同向。落地：`trend-boarding`、`trend-flight-control`、`device` 的 itemStyle/emphasis colorStops 改为 offset 0 `#1890FF`、offset 1 `rgba(35,99,228,0)`，每柱独立渐变；**不改** `trend-checkin` 双系列（设计 `chart-bar.svg` 两条 path 无翻转，青 #72F3FF→#A1F6FF、蓝 #2363E4→#1890FF 两端不透明，现 spec 正确）。 | 基线图表同 spec，重建 | B2/R10 + R11 |
| 6 | 岛名是 3D 旋转立起来的文本，不是平铺 | 岛标签使用 3D 变换（perspective + rotateX + rotateZ(-32.25deg)，origin 在底部/基准点）；同步更新基线标签。 | 更新基线 island 标签 | B2/R11 |

- B2 基线更新（不占业务轮次）：B2a（R10）已按 #1/#3/#5 把图表改为共享 `chart-spec.json` 的 ECharts 规格渲染并更新图例数值右对齐；B2b（R11）已按 #2/#4/#6 更新默认气泡移除、hover 基线、仪表光圈与 3D 岛名，并同步 README/hash/report。
- 业务轮次：R10（ECharts + #3 + #5）、R11（#2 + #4 + #6）、R12（原计划全量复验/文档/技能；T14 后扩展为最后一轮业务修复轮，见下文）。当前业务轮次 12/12；若仍 blocked 按规则报告。
- 交互验收：新增 `PAM-FLOW-004`（场景 hover 气泡）与图表 tooltip 检查（ECharts 实例、hover 后 tooltip 可见）；不改变 3% 阈值。

## 用户设计纠正（2026-11-29，T14，R12 最后一轮业务轮）

用户在 R11 全绿后给出 3 条纠正（4 张截图），并澄清第 1 条指 **UI 视觉效果**与设计稿有差异、不是数据数值；要求“仔细对比该组件和设计稿的视觉效果”。

| # | 纠正 | 事实/证据（主流程实测） | R12 落地方案 |
| --- | --- | --- | --- |
| 1 | 业务操作数据 UI 效果与设计稿有差异（用户澄清：UI 视觉，不是数据） | **根因：基线随 R11 实现漂移**。R11 把仪表环 125×42.93/top61.32% 改为 140×58/top51，并把基线 CSS 同步改；岛标签 2D `rotate(-32.25deg)` 改为 `perspective+rotateX(55deg)` 并同步基线。实测（设计原型 8090，Chrome）：仪表值文本 bbox 64×28，环亮部 x=30..94（w65）、cy=96.5；实现环亮部 x=16..109（w94）、cy=89 → 环偏高 ~7.5px。设计预览 `special/gauge-1.png`（140×125，MasterGo）环 scaled 后 w≈89、cy≈94.6，与设计原型同向；其文字宽 86 vs 原型/实现 64 属跨渲染器字体回退，不按预览改字体。 | 仪表环 139/142/143 恢复设计原型几何（ring139 `left:0;right:0;top:61.32%;bottom:0` = 125×42.93/top68.06；ring142 94.05×28.83/top45.93；ring143 72.53×23.47/left26.2/top76.11），实现与基线同改且以设计原型 computed bbox 为证据；glow141/ring152/union 不动。环位置以设计原型为机器 oracle；随后 3x 对比整段（仪表/环图卡/趋势图）与设计预览，其他差异逐项取证。 |
| 2 | 环形图的环更窄 | 设计预览径向采样：彩色带 r≈34–41.5（容器半径 44.63），带厚 ~7.5px；实现 ECharts 主环 62%–94%（厚 14.3px）。刻度：设计 r≈24–31、颜色 `rgba(114,242,255,0.15)`（alpha 38/255）。 | `chart-spec.json` 主环 radius 改 `[76%,93%]`；刻度环 `[45%,67%]` → `[54%,69%]`，24 个、颜色保持 rgba(114,242,255,0.15)，startAngle 113/padAngle 2 保持；重建 ECharts 基线并按设计预览复测带宽/刻度半径。 |
| 3 | 岛名位置仍不对；气泡位置应自动判断（参考 antd Popup） | 设计原型标签：2D `rotate(-32.25deg)`、origin `0 0`、24/33/700；bbox A(760.59,527.95,51.91,49.55)、C(1104.92,746.19,50.84,48.88)、H(1388.58,586.01,53.45,50.52)、J(1041.22,376.95,44.63,44.96)。实现 3D 后 A(748.11,551.40,49.97,26.29)，C/H/J 左移 ~17.8、下移 ~27。气泡：R11 固定“贴右缘/垂直居中/clamp”，C09 等近边缘仍遮挡/越界观感。 | 标签恢复设计 2D 变换与位置（A left/top 349.6/232.92，其余 354.96/229.01；labelOffset A=-5.36/+3.91、其余 0/0），实现与基线同改；用 Playwright 断言 bbox 与设计原型一致（±1px）。气泡新增纯函数 `computeBubblePlacement`：right/left 自动选边、空间不足翻转、纵向 clamp 到场景框，指针朝向 kiosk；单测覆盖 fit/flip/clamp；更新 PAM-FLOW-004/PAM-SC-BUBBLE-001 断言（场景内、贴 kiosk、选边正确、指针侧）与 hover 基线；不使用固定锚点。 |

- 基线规则：R12 任何基线变更必须引用设计证据（设计原型 computed style/bbox 或预览像素测量），禁止复制实现新值维持 0%；R11 的仪表环/岛标签基线漂移一并回退。
- 轮次：R12 为业务修复轮 **12/12**；完成后仅做验证性复跑（不占轮次）与收尾；若仍 blocked 按规则如实报告。
- 证据：`artifacts/_scratch/gauge-design-proto.png`、`gauge-app-3x.png`、`gauge-design-3x.png`、`donut-design-4x.png`、`donut-app-4x.png`、`compare-island-labels.mjs` 输出、`probe-donut-radial.cjs` 输出。

## 用户设计纠正（2026-11-29，T15，R12 后）

用户新截图（场景 H01/C岛）指出：1) 气泡弹出位置没有紧跟对应设备，要求更精确的气泡定位；2) 岛名与其背景错位。pre 自检 12/12 已完成；T15 为用户新纠正（用户明确要求修复），按用户决策执行并如实记录，不占用自动修复轮次口径，仍不改阈值、不删断言。

事实/证据（主流程实测）：

- 气泡：当前 `computeBubblePlacement` 将气泡垂直居中于 kiosk bbox，指针尖端（H01 pointer SVG path `(0,94.84)` = 气泡左下）落在 kiosk 右下；设计气泡应在设备上方，指针尖端落在设备顶面顶点。Kiosk 图 71×127，顶面顶点 (44..47,0)（≈64.1% 宽、0 高）；设计 H01 气泡 panel y=296..390、tip (1221,390)、panel 左缘 1243（=tip+22），即 panel 底 = kiosk 顶 y、tip = kiosk 顶面顶点。
- 岛名：设计预览 `page-overview.png` vs 实现 scene 裁剪（411,165,1098×690）glyph 中心：A 设计(366,392) vs 实现(378,389)、J (642.5,241.5) vs (653,238.5)、H 设计≈(993.8,447.5) vs 实现≈(1006.3,446.3)、C 设计≈(707.5,606) vs 实现≈(718.8,602.5) → 实现标签整体偏右约 8–12px、偏上约 1–3px；文字宽度/模糊为跨渲染器字体差异，只校位置不改字体。
- 证据：`artifacts/_scratch/scene-design.png`、`scene-app.png`、`label-{A,J,H,C}-{design,app}-4x.png`、`probe-scene-labels2.cjs`、`app-bubble-H01-region-2x.png`。

方案：

1. 气泡改“尖端锚定”：主放置 above（tip = kiosk 顶面顶点 x=0.641w,y=0；panel 底=kiosk.top，tip 侧按水平空间选右/左，panel 22px 后展开；top=kiosk.top−height）；above 超出 frame 顶部或水平放不下时回退 side（右侧优先、不足翻左、垂直居中并 clamp）；返回 mode/side/pointerSide；baseline builder 同步；hover 断言改为“tip 在 kiosk 顶面顶点 / panel 底=kiosk.top”，保留 frame 包含与 H10 左侧；hover 基线按同一算法重生成。
2. 岛名位置：实现 Mock labelOffset 与 baseline 标签位置统一减 (≈11.5,2)（A 另保留设计 -5.36/+3.91），以 scene 裁剪 glyph 中心对齐设计预览 ±2px 迭代；同步更新 PAM-SC-SCENE-001 的 `island-label-design-boxes` 期望与 baseline；scene diff 保持 <3%。
3. 全量复验：pre 16/16、verify EXIT 0、独立 audit、H01/C09/H10 hover 截图（指针贴合）与标签 4x 对比；更新 visual-calibration T15/progress/handoff/pre-report/criteria/cases；不提交 Git。

### T15 执行记录（2026-11-29）

- 纯函数：先在 `plan.md` 更新 `computeBubblePlacement` T15 定义（above 主放置 + side 回退 + `mode/side/pointerSide` + 边界），`tests/unit/self-service.test.ts` RED 11 项（缺 `mode`/above 行为）→ 实现后 19/19；覆盖 above/right、above/left、恰好贴 frame.top、top-row side 回退、底部越界回退、两侧不足取大侧并水平 clamp、精确 fit、frame 包含、入参不改动、非有限/非正入参。
- 气泡实现：`computeBubblePlacement` 主放置 `above`：`tipX = kiosk.x + 0.641w`、`tipY = kiosk.y`、`top = tipY - height`；panel 优先 tip 右侧（`left = tipX`），不足翻左（`left = tipX - width`），两侧不足取更大侧并 clamp；`above` 需 `top >= frame.top` 且 `tipY <= frame.bottom`，否则回退 `side`（右侧优先/不足翻左/垂直居中并 clamp）。`KioskBubble` 增加 `mode`，`Bubble.tsx` 增加 `data-mode`；外观（指针 22×94/面板/边框按 side）不变。`scripts/build-design-baseline.mjs` 同步算法与 `data-mode`，`EXPECTED` 气泡框更新。
- 气泡实测（DOM bbox，页面坐标；kiosk 顶面顶点 = kiosk.x + 0.641×70.53125）：H01 `1148.344,333.625 146×94`（above/right/pointer-left，kiosk 顶 y=427.625，tip x=1148.336，panel 底=427.625）；A01 `525.203,270.688 145×94`（above/right）；C09 `1072.688,516.156 146×94`（above/right，kiosk 顶 y=610.156，tip x=1072.679）；H10 `1253.344,380.625 146×94`（above/left/pointer-right，bubble 右缘=1399.344=tip x 1399.336，panel 底=474.625）；J05 above/right、A10 above/right（故障红）、J01 上方不足 → side/right 垂直居中。PAM-FLOW-004 断言覆盖 H01/A01/J05/J01/C09/A10/H10；PAM-SC-BUBBLE-001 覆盖 H01/A01/H10。
- 说明：指针 SVG 声明 22×94、viewBox 22.9867×95.1631，Chrome 默认 `preserveAspectRatio=meet` 等比缩放，可见尖端比指针盒底高约 1.8px（与设计 DSL 同一资产/同一渲染行为）；验收断言以盒级几何（panel 底 = kiosk 顶、tip x = kiosk 顶面顶点）为准，H01/C09/H10 截图目检可见尖端贴合顶点 ≤2px。
- hover 基线重生成：`hover-bubble-H01.png` 146×94、10,257 bytes、SHA-256 `02978b9eb3d1dba7c45e1e8c56a53ae2a6fde77e549d61bbfb8e10474ad39836`；`hover-bubble-A01.png` 145×94、11,890 bytes、SHA-256 `225e8100310321a1296e3a05cf3766e60a99299c44762847f0e60936fcd18336`；实现 hover 视觉 H01/A01 均 0.00%（0 px）。
- 岛名实现：Mock `ISLAND_VISUAL_OFFSETS.label` A(-16.86,5.91)、J/H/C(-11.5,2)；基线标签 A `338.1/234.92`、J/H/C `343.46/231.01`；字体/字号/旋转不变。中性亮色（`lum>=90`、`max-min<=45`）加权 glyph 质心复测：校准前设计预览减实现 A(-10.62,+2.39)、J(-10.48,+3.08)、H(-7.52,+1.90)、C(-8.88,+1.59)（阈值 110）；应用统一 (-11.5,+2) 后残余（阈值 90）A(+1.02,+0.29)、J(+0.98,+0.93)、H(+1.59,+0.56)、C(+2.02,+0.27)，阈值 110 时 C(+2.43,-0.07)。A/J/H/C 在 ±2px 内（C 在边界）；H/C 的阈值敏感度来自设计预览文字模糊/字体宽度跨渲染器差异，未再逐岛移动以保持 J/H/C 设计同锚点。四岛 DOM bbox 与期望（设计原型 bbox + (-11.5,+2)）差 ≤0.004px（断言 ±0.5px）。
- 基线：`index.html` 70,550 bytes；`design-baseline.png` 1,285,456 bytes、SHA-256 `d56de172dd9dba3970bb6e44de979af10fa796a45e65972fbb737ed7f727a570`；报告 passed、40 组件框最大偏差 0.015px、101 图片、四类字体 loaded、11 canvas ready、2 本地脚本、0 远程 URL、默认气泡 hidden。
- 视觉（`baseline-audit.ts t15` 与独立 `t15-verify`）：page 0.03%（536 px）、scene-region 0.07%（529 px，标签校准后的抗锯齿）、terminal-scene 0.07%；其余 21 个可见组件 0.00%（含 gauge/3 趋势/6 设备/donut/left-panel）；两次复跑一致。
- 验收：`npm run test:acceptance:pam:pre` **16/16 passed**；PAM-SC-SCENE-001 场景总差 0.07%、四岛标签 bbox 期望为设计原型 + (-11.5,+2) 且实际差 ≤0.004px；PAM-FLOW-004 六 kiosk + J01 side 回退；PAM-SC-BUBBLE-001 hover 0.00%；PAM-BASE-001 使用新 hover 锚点。`npm run verify` EXIT 0（validate docs/skills、typecheck、101 单测、build；日志 `artifacts/pam-self-service-screen/t15-verify.log`）。
- 轮次：T15 为用户 R12 后新纠正（用户明确要求修复），不占自动修复轮次；不改 3% 阈值、不删断言、不伪造证据；未提交 Git。
- 证据：`artifacts/pam-self-service-screen/baseline-audit-t15/`、`baseline-audit-t15-verify/`、`t15-after/`（`evidence.json`、`hover-H01/C09/H10-kiosk-region(-2x).png`、`label-{A,J,H,C}-{design,app}-4x.png`、`hover-ratios.json`、`app-page.png`）、`baseline/baseline-report.json`、`pre/results.json`；设计证据 `artifacts/_scratch/scene-design.png`、`scene-app.png`、`design-H01-bubble-3x.png`、`probe-design-bubble-t15.mjs`、`label-centroid-t15.cjs`、`label-mask-overlay-t15.cjs`。

## R10 后当前结果（2026-11-29）

- 逐组件：24 个全部 `<3%`；23 个 0.00%，`terminal-scene` 0.07%（532 px 岛标签抗锯齿；非文字 0）。3 趋势 / 6 设备 / 2 环形 / device-panel / left-panel / donut 均 0.00%。
- 整页：PAM-VIS-001 `ratio=0.0002599`（539 px / 1920×1080），`<3%`。
- 图表：canvas 11、`data-chart-ready` 11、`.pam-chart-tooltip` hover 可见且含数据；基线报告 `charts`/`staticConstraints` 与实现一致。
- 完整 pre：15/15 passed；`npm run verify` 组成部分（typecheck/89 单测/build/validate:docs）通过。
- 未完成：R11（默认移除 H01/A01 并改 hover 气泡、仪表内外光圈、3D 岛名）、R12（全量复验/技能/经验/文档收尾）；post 真实接口仍未提供。
- 图表层基线独立性：基线与实现共享 `chart-spec.json` 的 ECharts 配置，图表层不是独立设计 DOM 渲染；用户 2026-11-29 已确认该取舍。

## R11 后当前结果（2026-11-29）

- 默认可见组件：22 个全部 `<3%`；19 个 0.00%，`filter-bar` 1 px（0.0049%）、`left-panel` 14 px（0.0032%）、`terminal-scene` 412 px（0.0544%，非文字 2 px / 标签 410 px）。H01/A01 默认不渲染，逐组件 audit 跳过。
- 整页：PAM-VIS-001 `ratio=0.00020592`（427 px / 1920×1080），`<3%`。
- 场景：PAM-SC-SCENE-001 `totalRatio=0.0005438`（412 px），`<3%`。
- hover 气泡：PAM-FLOW-004 通过（H01 1173.672,443.969 146×94、A01 550.531,381.016 145×94、J05 999.297,323.828、A10 未在用、H10 clamp 1363.14；均断言贴右缘/垂直居中）；PAM-SC-BUBBLE-001 hover 视觉 H01/A01 均 0.00%。
- 仪表：外圈 140×58（top51，溢出 125×111）、内圈 105×35 / 85×30；`gauge-*` 组件 0.00%。岛标签 3D `matrix3d`，origin 底边；`island-*`/scene 差异见上。
- 环形图：24 个 ECharts 环内刻度（canvas 实测 592 像素），主环 startAngle 113/padAngle 2，四段颜色齐全；单系列柱渐变方向与设计 PNG 像素同向（顶 #1890FF 不透明→底透明）。
- 完整 pre：**16/16 passed**；`npm run verify` 组成部分（typecheck/93 单测/build/validate docs/skills）通过。
- 未完成：R12 全量复验/收尾（重跑 pre、verify、文档/技能/经验）；post 真实接口仍未提供。

## 最终结果（2026-11-29，纠错前记录）

- 逐组件（用户要求先完成）：24 个组件全部 `<3%`；23 个 0.00%，`terminal-scene` 0.07%（532 px，全部为岛标签抗锯齿；非文字 0）。
- 整页（逐组件全部达标后才作为最终自检）：PAM-VIS-001 `ratio=0.0002599`（539 px / 1920×1080），`<3%`。
- 特殊组件：header/gauge/bubble/donut 视觉 <3%；scene 总差 0.07%；字体四类真实加载；无控制台错误。
- 完整 pre 套件：15/15 passed；`npm run verify` EXIT 0（docs/skills/typecheck/89 单测/build）。
- 业务修复轮次：9/12（旧口径 R1–R6 + 同渲染器基线 R7–R9）；B1 基线与 R10–R12 复验/收尾不占业务轮次。
- 未执行：真实接口 post（接口未提供）；需求状态 `awaiting-api`，不进入 `done`。

## 轮次执行规则

- 每轮先在本表写方案（失败分类、证据、根因假设、拟改文件、验证命令），再交 subAgent 执行；主流程复核证据与结论，不直接手改业务代码。
- 基线口径变更已获用户确认：可更新 `tests/acceptance/visual-audit.ts` 的基线路径、`acceptance/criteria.md`、`cases.yaml` 与断言口径；阈值 3% 不变，不删除断言，改为对基线的严格机器断言。实现方式变化（ECharts/AntD → 设计 DOM/SVG）需同步更新受影响的 DOM 断言（如 canvas 数量）并保留等价或更强的检查。
- 每轮复验失败组件、整页及受影响回归，记录实际差异与证据。
- 12 轮仍 blocked 时停止自动修改，输出剩余项、根因、所需决策；不得伪造通过。

## 证据

- `artifacts/pam-self-service-screen/baseline-audit-t15/ratios.json`、`baseline-audit-t15-verify/ratios.json`（T15 后默认态逐组件；22 个可见组件 <3%，page 0.03%/536 px，scene 0.07%/529 px；两次一致）
- `artifacts/pam-self-service-screen/t15-after/`（`evidence.json`、hover H01/C09/H10 kiosk 区域截图 + 2x、label-{A,J,H,C}-{design,app}-4x、`hover-ratios.json` 0.00%、`app-page.png`）
- `artifacts/pam-self-service-screen/baseline/baseline-report.json`（T15 基线：design-baseline 1,285,456 bytes/SHA `d56de172…7a570`；hover H01 10,257 bytes/SHA `02978b9e…`、A01 11,890 bytes/SHA `225e8100…`；40 框、101 图、11 canvas、四类字体）
- `artifacts/pam-self-service-screen/baseline-audit-r11/ratios.json`（R11 后默认态逐组件；22 个可见组件 <3%，page 0.02%，scene 0.05%）
- `artifacts/pam-self-service-screen/r11-before/`、`r11-after/`（hover/仪表/岛名 before/after 截图、`evidence.json`、`bar-gradient-evidence.json`、`donut-canvas-evidence.json`、hover diff；H01/A01 hover 0.00%）
- `artifacts/pam-self-service-screen/baseline/baseline-report.json`（R11 默认基线：无气泡、40 框、101 图、11 canvas、hover 基线 box/hash）
- `artifacts/pam-self-service-screen/baseline-audit-r10/ratios.json`（R10 后逐组件 ratio 与 diff；全部组件 <3%，图表/donut 0.00，page 0.03%）
- `artifacts/pam-self-service-screen/r11-verify.log`（`npm run verify` EXIT 0）
- `artifacts/pam-self-service-screen/baseline-audit-r9/ratios.json`（R9 后逐组件 ratio 与 diff；全部组件 <3%，donut 0.00/0.00）
- `artifacts/pam-self-service-screen/baseline-audit-r8b/ratios.json`（R8 后逐组件 ratio 与 diff；最终态含 EChart SVG 渲染器）
- `artifacts/pam-self-service-screen/baseline-audit-r8/ratios.json`（R8 主改造后、EChart SVG 渲染器前）
- `artifacts/pam-self-service-screen/baseline-audit-r7-b/ratios.json`（R7 后逐组件 ratio 与 diff）
- `artifacts/pam-self-service-screen/baseline-audit-r7-b/functional-smoke.log`（R7 功能烟测 23/23）
- `artifacts/pam-self-service-screen/pre/results.json`（最终 pre 16/16；含 page-ratio 0.00020592、component-threshold failures=[]、scene-ratio 0.0005438、hover 0.00%、donut tick 592）
- `artifacts/pam-self-service-screen/pre/test-results/`（逐组件 diff）
- `artifacts/pam-self-service-screen/baseline-audit-r9-verify/ratios.json`（主流程独立复跑；24 组件 <3%、page 0.03%）
- `artifacts/pam-self-service-screen/verify-final.log`（`npm run verify` EXIT 0）
- 历史（旧口径，仅溯源）：`artifacts/pam-self-service-screen/text-split/text-split.json`、`scene-masked-check2.json`、`scene-*-search.json`、`pre/results.json` 旧 11/14 记录
