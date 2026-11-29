# 实施计划

> 本计划待确认门 2 批准后执行；未获确认前不修改业务源码。

## 适用知识（开工检索）

| 知识 | 适用理由 |
| --- | --- |
| [项目硬性约束](../../knowledge/constraints/project.md) | 1920×1080 双向拉伸、React 17/webpack 4/AntD 4.12/ECharts 5、Mock/HTTP 适配器、两道确认门。 |
| [MasterGo 页面与组件拆解流程](../../knowledge/practices/mastergo-design-analysis.md) | 本次为真实 MasterGo 设计稿，需整页/组件/特殊子层归档与 CDP 验收。 |
| [组件级关键 UI 信息固化](../../knowledge/practices/component-level-ui-metrics.md) | 组件尺寸、背景、颜色、间距、字体必须固化到 `ui-spec.md` 与 `ui-tokens.yaml`。 |
| [视觉验收基线口径](../../knowledge/practices/visual-acceptance-baseline.md) | 截图固定视口/时钟/数据/动画，先组件后整页，透明背景需合成。 |
| [展示 Mock 对齐设计](../../knowledge/practices/display-mock-mirror-design.md) | Mock 展示值镜像设计稿（含重复占位值），不强行自洽。 |
| [CSS Modules 与数据-视图分离](../../knowledge/practices/css-modules-data-view.md) | 新组件必须 CSS Modules；数据访问在 hooks；纯逻辑在 utils。 |
| [设计字体缺失的验收边界](../../knowledge/pitfalls/missing-design-fonts.md) | 设计字体不可得，用户已确认系统替代；字体相关视觉为人工复核，不伪造自动化通过。 |
| [设计图层不能直接当实现](../../knowledge/pitfalls/design-layer-replay.md) | 不能把整页 DSL 平铺/绝对定位重放；按组件流式布局，装饰资源按固有尺寸。 |
| [画布文本截断](../../knowledge/pitfalls/canvas-text-truncation.md) | ECharts 轴标签/图例在 canvas，需截图核对，不能只做 DOM 断言。 |
| [切换态组件必须逐项核对](../../knowledge/pitfalls/switched-state-fidelity.md) | 收起/展开、故障筛选等切换态需子树清单与专项用例。 |
| [Ant Design 4.12.3 手册](../../knowledge/dependencies/antd-4.12.md) | Select/Input/Button/Table/Tag 已核实 API；Modal 用 `visible`，Tabs 无 `items`。 |
| [ECharts 5.6.0 手册](../../knowledge/dependencies/echarts-5.md) | 按需注册 Bar/Pie/Grid/Tooltip/Legend，`animation:false`，init 一次、setOption、dispose。 |
| [React 17.0.2 手册](../../knowledge/dependencies/react-17.md) | 使用 hooks 与 `ReactDOM.render`，不用 React 18 API。 |
| [TypeScript 5.9.3 手册](../../knowledge/dependencies/typescript.md) | strict 模式、内部契约 interface、DTO 只在适配器。 |

## 新增 / 修改文件清单

| 类型 | 文件 | 说明 |
| --- | --- | --- |
| 契约 | `src/services/contracts/self-service.ts` | 全部内部类型（含动态 `Island`） |
| 服务 | `src/services/self-service.ts` | 按 `apiMode` 选择 Mock/HTTP |
| 适配器 | `src/services/adapters/mock/self-service.ts` | 设计镜像数据；`mockScenario=islands` 动态岛场景 |
| 适配器 | `src/services/adapters/http/self-service.ts` | 真实接口未提供；明确错误桩，不猜 URL/DTO |
| 纯函数 | `src/utils/self-service.ts` | 格式化、过滤、动态岛归一化、图表 option |
| 页面 | `src/pages/self-service/SelfServicePage.tsx` | 页面组装与事件 |
| 样式 | `src/pages/self-service/self-service.module.css` | 页面/缩放/背景 |
| Hook | `src/pages/self-service/hooks/useClock.ts` | 实时时钟 |
| Hook | `src/pages/self-service/hooks/useSelfServiceDashboard.ts` | 加载/筛选/搜索/轮询/收起/错误 |
| 共享图表规格（R10） | `src/pages/self-service/charts/chart-spec.json` | 9 张柱图 + 2 张环形图的完整 ECharts option（几何/颜色/渐变/数据）；实现与基线页共用同一 JSON |
| 组件（R10 重建） | `src/pages/self-service/components/EChart.tsx` | CanvasRenderer、`animation:false`、init/setOption/ResizeObserver/dispose、`data-chart-ready="true"`、`tooltip.className='pam-chart-tooltip'` |
| 组件（R10 删除） | `ChartPlot.tsx`、`chart-plot.module.css` | R8 设计 DOM 绘图区；R10 图表可见层改 ECharts 后删除 |
| 组件 | `HeaderBar.tsx` + `header-bar.module.css` | 普通+特殊组件：标题栏 |
| 组件 | `FilterBar.tsx` + `filter-bar.module.css` | AntD Select/Input/Button |
| 组件 | `OperationPanel.tsx` + `operation-panel.module.css` | 左侧面板组装 |
| 组件 | `OperationGauge.tsx` + `operation-gauge.module.css` | 特殊组件：3D 仪表 |
| 组件 | `DonutCard.tsx` + `donut-card.module.css` | 特殊组件：环形图卡（R12：ECharts pie + 设计图例；名称 60px、数值自然宽 + 右对齐，四行右缘 = card right−4） |
| 组件 | `TrendBarChart.tsx` + `trend-bar-chart.module.css` | 左侧趋势图（R10：ECharts 双/单系列柱，柱渐变） |
| 组件 | `DeviceChart.tsx` + `device-chart.module.css` | 设备趋势卡（R10：ECharts 单系列柱，柱渐变） |
| 组件 | `TerminalScene.tsx` + `terminal-scene.module.css` | 特殊组件：动态岛场景 |
| 组件 | `Bubble.tsx` + `bubble.module.css` | 特殊组件：设备气泡 |
| 组件 | `BottomTable.tsx` + `bottom-table.module.css` | AntD Table + Tag |
| 组件 | `OnlineUsersCard.tsx` + `online-users.module.css` | 在线用户 |
| 组件 | `DevicePanel.tsx` + `device-panel.module.css` | 设备数据 + 收起 |
| 路由 | `src/App.tsx` | `?screen=self-service` / `/self-service` 进入新页；默认 `/` 保留 demo |
| 资源 | `src/assets/self-service/**` + `resources.ts` | 从需求归档复制的运行时资源与 URL 映射 |
| 单测 | `tests/unit/self-service.test.ts` | 纯函数 RED-GREEN |
| 单测 | `tests/unit/self-service-mock.test.ts` | Mock 契约与动态岛场景 |
| 验收 | `tests/acceptance/pam-self-service-screen.pre.spec.ts` | 联调前 CDP |
| 验收 | `tests/acceptance/pam-self-service-screen.post.spec.ts` | 联调后 CDP（真实接口提供后） |

### 运行时资源映射（从需求归档复制到 `src/assets/self-service/`）

| 来源归档 | 生产文件 | 使用位置 |
| --- | --- | --- |
| `resources/icons/header-left-wing.svg` | `header-left-wing.svg` | HeaderBar |
| `resources/icons/header-center-wing.svg` | `header-center-wing.svg` | HeaderBar |
| `resources/icons/header-right-wing.svg` | `header-right-wing.svg` | HeaderBar |
| `resources/icons/header-divider.svg` | `header-divider.svg` | HeaderBar |
| `resources/icons/header-clock-icon.svg` | `header-clock-icon.svg` | HeaderBar |
| `resources/icons/image-5.png` | `logo.png` | HeaderBar |
| `resources/backgrounds/page-base.svg` | `page-base.svg` | 页面背景 |
| `resources/icons/scene-glow.svg` | `scene-glow.svg` | TerminalScene |
| `resources/icons/island-base.svg` | `island-base.svg` | TerminalScene |
| `resources/icons/island-decor.svg` | `island-decor.svg` | TerminalScene |
| `resources/icons/kiosk-normal.png` | `kiosk-normal.png` | TerminalScene |
| `resources/icons/kiosk-fault.png` | `kiosk-fault.png` | TerminalScene |
| `resources/icons/gauge-ellipse-141/139/152/142/143.svg` | 同名 | OperationGauge |
| `resources/icons/gauge-union.svg`、`gauge-union-2.svg` | 同名 | OperationGauge |
| `resources/icons/bubble-pointer-h01.svg`、`bubble-pointer-a01.svg`、`bubble-line.svg` | 同名 | Bubble |
| `resources/icons/table-title-vector-22/23/25/26.svg` | 同名 | BottomTable 标题 |
| `resources/icons/section-title-vector-22.svg`、`table-title-vector-25/23/26.svg` | 同名 | 区块标题 |
| `resources/icons/online-vector.svg`、`section-title-vector-225/226.svg` | 同名 | OnlineUsersCard |
| `resources/icons/svg_bdffc380.svg` | `donut-ring-single.svg` | DonutCard（单人值机环形图） |
| `resources/icons/svg_23814a28.svg` | `donut-ring-multi.svg` | DonutCard（多人值机环形图） |

- 历史（R8–R9）：趋势/设备曾改设计 DOM/SVG，环形图曾改归档弧段 SVG（`donut-ring-single.svg` / `donut-ring-multi.svg`），并删除 `EChart` 包装。R10 用户纠正后，上述图表再次改为 ECharts Canvas（共享 `chart-spec.json`），`ChartPlot` 与 DOM/SVG 图表删除；donut-ring SVG 不再用于可见图表。
- 历史（R9）恢复记录：曾为满足“`src` 无 ECharts import”临时改默认 `/` demo，后恢复。R10 起自服务页重新使用 ECharts（Canvas 图表），`src/charts` 的 demo 保留 ECharts；demo 不属于本需求视觉验收范围。
- 字体文件不复制（不可用）；使用 CSS 替代字体栈。

### 样式与坐标边界

- 所有静态样式使用 `*.module.css`；不使用内联 style 承担静态样式。
- 动态岛/设备/气泡坐标来自数据，允许仅用内联 CSS 自定义属性（`--x/--y`）传递运行时坐标，定位规则写在 CSS Modules 中；这是数据驱动定位，不是设计图层平铺重放。
- ECharts 容器尺寸、颜色、字体栈写在 CSS Modules；图表 option 的视觉值来自 `ui-tokens.yaml` 与数据镜像表。

## 任务、文件与验证

### T1 需求档案与设计归档（已完成）

- 文件：`docs/requirements/pam-self-service-screen/**`、`assets/manifest.yaml`、预览与资源。
- 验证：`npm run validate:docs`；资源路径存在；manifest 引用可解析。

### T2 内部契约与数据层

- 文件：`src/services/contracts/self-service.ts`、`src/services/self-service.ts`、`src/services/adapters/mock/self-service.ts`、`src/services/adapters/http/self-service.ts`。
- 内容：按 `data-contract.md` 定义类型；`Island` 数量/ID/标签/坐标/设备由数据驱动；Mock 默认镜像设计 4 岛，另提供 `?mockScenario=islands` 的 3 岛/6 设备场景；HTTP 适配器仅保留明确错误桩（真实接口未提供，不猜 URL/字段）。
- 验证：`npm run typecheck`；`tests/unit/self-service-mock.test.ts`。

### T3 核心纯函数与单测（RED-GREEN-REFACTOR）

- 文件：`src/utils/self-service.ts`、`tests/unit/self-service.test.ts`。
- 验证：先写失败单测，确认因功能缺失失败；最小实现；全量单测通过后重构。

### T4 Hooks

- 文件：`src/pages/self-service/hooks/useClock.ts`、`src/pages/self-service/hooks/useSelfServiceDashboard.ts`。
- 内容：首屏加载、筛选、搜索、60s 轮询、AbortController 取消、加载/空/错状态、收起状态；不直接依赖具体 adapter。
- 验证：`npm run typecheck`；页面集成验收。

### T5 ECharts 包装与图表（R10：纯 ECharts 可见视觉）

- 文件：`src/pages/self-service/components/EChart.tsx`、`TrendBarChart.tsx`、`DeviceChart.tsx`、`DonutCard.tsx`、对应 `*.module.css`、`src/pages/self-service/charts/chart-spec.json`。
- 内容：按需注册 Bar/Pie/Grid/Tooltip/Graphic/CanvasRenderer；init 一次、setOption、ResizeObserver、dispose；`animation:false`；9 张柱图容器 442×81（趋势 left4/top45，设备 left4/top40 按设计卡内位置）、2 张环形图容器 95.59×89.26；24 小时类目 + 13 个 ECharts graphic 时间标签（00:00…24:00）、0..100/interval 25、双/单系列、全柱 LinearGradient、环形图 pie 19/27/20/34；tooltip 类名 `pam-chart-tooltip`；`data-chart-ready="true"` 在 Canvas 绘制后设置。
- 基线：`chart-spec.json` 同时被 `scripts/build-design-baseline.mjs` 读取并注入基线页；基线与实现使用同一 ECharts option，实现仅以运行时 Mock 数据替换 series.data（用户 2026-11-29 已确认该“图表层基线不再独立于实现”的取舍）。
- 删除：`ChartPlot.tsx`、`chart-plot.module.css` 及 R8 DOM 柱/网格/轴标签；不改默认 `/` demo 的 `src/charts/TrendChart.tsx`。
- 验证：`npm run typecheck`、`npm test`；CDP canvas 数量 11、`data-chart-ready` 11、tooltip 可见、截图与 ECharts 规格基线 <3%。

### T6 普通组件

- 文件：`src/pages/self-service/components/HeaderBar.tsx`、`FilterBar.tsx`、`OnlineUsersCard.tsx`、`BottomTable.tsx`、`DevicePanel.tsx`、`Bubble.tsx`、对应 `*.module.css`。
- 内容：AntD Select/Input/Button/Table/Tag；CSS Modules；`data-testid`；搜索/筛选/收起事件由页面回调传入。
- 验证：`npm run typecheck`；CDP DOM/computed style。

### T7 特殊组件任务

| 任务 | 特殊组件 | 文件 | 必查内容 | 验证 |
| --- | --- | --- | --- | --- |
| T7.1 | `header-bar-special` | `HeaderBar.tsx`、`header-bar.module.css` | 三段机翼固有尺寸、标题渐变/字距、logo、时钟/采集时间 | `PAM-SC-HEADER-001/002` |
| T7.2 | `terminal-scene-special` | `TerminalScene.tsx`、`terminal-scene.module.css` | 遍历 `islands` 数据坐标（Mock 默认 4 岛）、设备坐标/状态、底座/装饰/标签、光晕；不写死岛 ID/数量 | `PAM-SC-SCENE-001/002`、`PAM-FLOW-003` |
| T7.3 | `operation-gauge-special` | `OperationGauge.tsx`、`operation-gauge.module.css` | 6 个 SVG 百分比定位、数值/标签、三台复用 | `PAM-SC-GAUGE-001/002` |
| T7.4 | `device-bubble-special` | `Bubble.tsx`、`bubble.module.css` | 指针 22×94、面板 146×94/145×94、A01 旋转 180° | `PAM-SC-BUBBLE-001/002` |
| T7.5 | `donut-card-special` | `DonutCard.tsx`、`donut-card.module.css`、`chart-spec.json` | R12：ECharts pie 弧段（canvas 1/卡）、设计图例颜色、四行数值均两行、名称 60px、数值自然宽右对齐、四行右缘 = card right−4 | `PAM-SC-DONUT-001/002` |

- 特殊组件任务必须引用本地归档资源；关键截图/资源/卡片不完整时保持阻塞，不进入编码。

### T8 页面组装与路由

- 文件：`src/pages/self-service/SelfServicePage.tsx`、`self-service.module.css`、`src/App.tsx`。
- 内容：`ScaleStage` 包裹；`?screen=self-service` 或 `/self-service` 进入新页面，默认 `/` 保持 demo 页面，避免破坏既有 demo 验收。
- 验证：`npm run build`；CDP 页面可访问；demo 页面仍可访问。

### T9 联调前验收

- 文件：`tests/acceptance/pam-self-service-screen.pre.spec.ts`、`docs/requirements/pam-self-service-screen/acceptance/pre-report.md`。
- 内容：覆盖 `PAM-UI-001/002`、`PAM-FLOW-001/002/003`、五个特殊组件 CDP 用例、人工项记录；Mock 固定数据；1920×1080；冻结时钟；关闭动画；截图/差异/console/network 证据。
- 测试地址：`http://127.0.0.1:8080/?screen=self-service`；空/错/动态岛分别使用 `?mockScenario=empty|error|islands`；轮询检查可使用 `?pamPollMs=2000` 的测试参数（仅 mock 模式生效）。
- 验证：`ACCEPTANCE_PHASE=pre REQUIREMENT_ID=pam-self-service-screen npx playwright test`；基础 4 轮、自动追加最多 8 轮、累计上限 12 轮实现修复复验，方案先行、subAgent 执行。

### T10 真实接口适配与联调后验收

- 文件：`src/services/adapters/http/self-service.ts`、`api-adapter.md`、`tests/acceptance/pam-self-service-screen.post.spec.ts`、`post-report.md`。
- 当前状态：真实接口未提供，保持 `awaiting-api`；不编写猜测 DTO/URL，不声称 post 通过。
- 验证：真实接口提供后执行；未执行记为未执行/阻塞。

### T11 最终验证

- `npm run verify`（文档、技能、typecheck、单测、构建）。
- 经验候选写入 `experience-candidates.md`；Git 提交另行获得用户确认。

## 核心纯函数 TDD

| 函数 | 输入 | 输出 | 边界/异常 | 预设结果及依据 |
| --- | --- | --- | --- | --- |
| `formatNumber` | `number` | 千分位字符串 | 非有限值返回 `--`；0 返回 `0`；负数保留符号 | 设计展示 `2,120`、`13,120`；Intl 行为需避免环境差异，手动分组 |
| `formatClock` | `Date` | `{clock,date,weekday}` | 非法 Date 抛错 | 设计 `09:01:00`、`23/08/2022`、`星期二`；本地时间构造测试 |
| `filterKiosks` | `Kiosk[]`、`SelfServiceStatus`、`search` | `Kiosk[]` | 空数组返回空；search 去空格/大小写 | 需求：自助值机筛选与搜索；A-10 为 fault |
| `filterTableRows` | `CounterRow[]`、`search` | `CounterRow[]` | 空数组返回空；search 匹配柜台号 | 需求：搜索过滤表格 |
| `buildIslandScene` | `Island[]` | 归一化 `Island[]` + 扁平 `Kiosk[]` | 空数组返回空；任意数量/ID；坐标/尺寸必须有限；不写死 4 岛 | 用户确认：岛数量/ID 由接口回传；Mock 默认 A/J/C/H 4 岛、每岛 10 台；`islands` 场景 3 岛/6 台 |
| `buildTrendChartOption`（R10/R11） | `SelfServiceChartSpec`、趋势 key（`trend-checkin`/`trend-boarding`/`trend-flight-control`）、`TrendSeries[]` | 深拷贝后的 `EChartsOption`：24 个类目、0..100/interval 25、13 个 graphic 时间标签、series 名称/颜色/渐变/柱宽/柱距来自 spec，data 来自运行时 series | 不改动传入 spec；series 数量以模板为上限；values 缺项/非有限/负数 → 0，>100 → 100；空 series → 空 series 数组 | spec `chartOptions` 由设计几何/颜色/数据生成：checkin 双系列 44/79、barWidth 3/barGap 2/青色 #72F3FF→#A1F6FF 与蓝色 #2363E4→#1890FF（两端不透明）；boarding/flight-control 单系列设计数组、barWidth 10、渐变顶 #1890FF 不透明→底 rgba(35,99,228,0)（设计 SVG rect 翻转渲染方向）；grid left 21.75/top 8/width 420.25/height 59.27；x 类目 00:00…23:00 + graphic 13 个标签（00:00…24:00，右端 24:00 右对齐） |
| `buildDeviceChartOption`（R10/R11） | `SelfServiceChartSpec`、`number[]` | 深拷贝后的 `EChartsOption`：单系列 24 根柱、data 来自运行时 values | 不改动传入 spec；缺项/非有限/负数 → 0，>100 → 100；始终保留 24 个数据点 | 设计设备数组 [95,36,41,85,98,81,58,51,38,68,95,36,41,85,98,81,58,51,51,36,36,81,58,51]；barWidth 10；渐变顶 #1890FF 不透明→底 rgba(35,99,228,0)（设计 SVG rect 翻转渲染方向） |
| `buildDonutChartOption`（R10/R11，R12 调整半径） | `SelfServiceChartSpec`、`DonutLegendItem[]` | 深拷贝后的 `EChartsOption`：主环模板 data 顺序（白 19/黄 20/青 27/蓝 34）按颜色映射运行时 percent；环内 24 个刻度系列原样保留 | 不改动传入 spec；按颜色匹配、缺失回退名称；percent 非有限/负数 → 0，>100 → 100；刻度数据不参与图例映射 | 设计环 data 19/27/20/34；主环半径 `[76%,93%]`、中心 50%/50%、startAngle 113、顺时针、padAngle 2、圆角 4；刻度系列 radius `[54%,69%]`、padAngle 6、rgba(114,242,255,0.15)、24 项；颜色 #FFFFFF/#72F3FF/#FFC700/#1890FF |
| `computeBubblePlacement`（T15，当前契约） | `kioskRect: {x,y,width,height}`（页面坐标）、`bubbleSize: {width,height}`、`frame: {x,y,width,height}`（默认场景框 411,165,1098.14,690.19） | `{left, top, mode: 'above'\|'side', side: 'right'\|'left', pointerSide: 'left'\|'right'}`。**above（主放置，尖端锚定）**：`tipX = kiosk.x + 0.641 * kiosk.width`（kiosk 图顶面顶点 x，71 宽图中 x=44..47）、`tipY = kiosk.y`（顶面顶点 y=0）；`top = tipY - bubble.height`（面板底 = kiosk 顶 y）。`above` 仅在 `top >= frame.top` 且 `tipY <= frame.bottom` 时成立；水平侧由空间决定：`tipX + width <= frame.right` 优先 `right`，否则 `tipX - width >= frame.left` 用 `left`，都不足取空间更大侧；`left = side==='right' ? tipX : tipX - width`，再 clamp 到 `[frame.left, frame.right - width]`；`pointerSide = side==='right' ? 'left' : 'right'`。**side（回退）**：above 纵向放不下或 kiosk 顶超出 frame 底时，`right` 优先（`left = kiosk.right`），不足翻 `left`（`left = kiosk.left - width`），两侧不足取更大侧后 clamp；`top = kiosk.centerY - height/2` clamp 到 `[frame.top, frame.bottom - height]`；`side` 表示气泡在 kiosk 右/左，`pointerSide` 相反 | 不改动入参；任一坐标/尺寸非有限、kiosk/气泡宽高非正、frame 宽高非正抛 `RangeError`；frame 尺寸不足容纳气泡时仍锚定 frame 左上并尽力 clamp（该退化输入无法保证完全包含，只在 frame 可容纳时保证完全包含）；空间相等时右侧优先；frame 可容纳时保证 `left >= frame.left`、`top >= frame.top`、`left + width <= frame.right`、`top + height <= frame.bottom` | 用户 2026-11-29 T15 纠正：气泡需紧跟设备，指针尖端锚定设备顶面顶点（不是垂直居中贴侧边）。设计证据：MasterGo 预览 H01 气泡在设备上方，tip 落在 kiosk 顶面顶点、panel 底 = kiosk 顶 y、panel 左缘 = tip+22；设计 DSL 气泡 `left:1243 top:309`、指针 22×94 在面板左侧、tip 为指针左下 `(0,94.84)`。H01/A01/J05/C09/A10 为 above+right（tip = kiosk.x+0.641w），H10 近右缘为 above+left（left = tip-146）；J 岛最上排 kiosk 因上方空间不足回退 side+right。hover 基线由基线页同一算法生成 |
| `buildKioskBubble`（R11 引入，T15 更新） | `kiosk: Kiosk`、`island: Island`、`frame: SceneFrame`（默认 411,165,1098.14,690.19） | `KioskBubble`：`id/label = kiosk.id`；设备页面矩形 = `frame + island + kiosk`；位置/`mode/side/pointerSide` 由 `computeBubblePlacement` 给出；H01 146×94/在用绿、A01 145×94/未在用红、其他 146×94（normal→在用/#13A973、fault→未在用/#FF0000）；契约 `x/y` 为气泡视觉左上角，`mode` 供组件/验收区分 above 与 side，`side/pointerSide` 供 `Bubble` 选择指针资产与边框方向 | 同 `computeBubblePlacement`；H01/A01 也参与 above/side 与 clamp | 用户 2026-11-29 T15：hover 气泡尖端指向 kiosk 顶面顶点；外观（指针 22×94、面板、边框按 side）不变，above 不需要额外 DOM 变化 |
| `buildKioskBubble`（R11/R12，历史定义） | 旧口径（T15 已被上一行替代）：R12 任意 kiosk 视觉锚点 = 设备页面右缘、垂直居中，再 clamp；H01 146×94/rotation 0、A01 145×94/rotation 180。 | 保留仅作历史溯源，不再作为当前实现契约。 | 旧口径缺点：垂直居中贴侧边，用户 2026-11-29 T15 指出气泡未紧跟设备、要求尖端锚定顶面顶点。 |
| `getScenarioFromQuery` | `string` | `'success'|'empty'|'error'|'loading'` | 未知值返回 success | 既有 demo 的 mockScenario 约定；加载态用于验收 |

- R9：`buildDonutSeries` 与对应 2 项单测已删除。该函数只服务于已移除的 ECharts 环形图 pie series（输出 ECharts `itemStyle`），不是验收断言；R9 起环形弧段由归档设计 SVG 提供，页面数据仅驱动图例文本与颜色。
- R10：删除 R8 的 `buildTrendBarHeights`/`buildDeviceBarRects`/`buildTimeAxisLabels` 与对应单测；这些函数只服务于已移除的设计 DOM/SVG 图表，不是验收断言。新增上述 3 个 option 构建函数（图表可见层改回 ECharts，数据仍由 Mock/接口驱动）。
- R11：新增 `buildKioskBubble` 及单测（4 岛普通 kiosk、H01/A01 计算锚点与相邻关系、fault 状态、右/下与上边界 clamp、rotation 0/180、非有限/非正入参）；实现 hover 气泡，默认不渲染 `snapshot.bubbles`。仪表按设计 `special/gauge-1.png` 抬高/放大 `gaugeRing139`（140×58，top51）及内圈 142/143，允许外圈溢出 125×111；岛名改 3D 变换（perspective + rotateX + rotateZ(-32.25deg)，origin 0 100%）。用户细节纠正追加：环内 24 个 ECharts 刻度节点（第二 pie 系列）、主环 startAngle 113/padAngle 2；单系列柱渐变顶 #1890FF 不透明→底 rgba(35,99,228,0)。
- R12（T14）：新增 `computeBubblePlacement`（右侧优先/不足翻左/纵向 clamp，单测 6 项）并替换 `buildKioskBubble` 的固定右贴；`KioskBubble` 增加 `side/pointerSide`；仪表拆标题层/背景层并回退设计环几何（139 125×42.93/top68.06、142 94.05×28.83、143 72.53×23.47）；岛标签回退 2D `rotate(-32.25deg)`/origin 0 0（A offset -5.36/3.91）；环图主环 `[76%,93%]`、刻度 `[54%,69%]`；图例名称 60px、数值自然宽右对齐；基线几何按设计原型 computed bbox 回退（EC-PAM-017、技能 §3.3）。

RED-GREEN-REFACTOR 证据：

- RED：`npx tsx --test tests/unit/self-service.test.ts` → 10 项失败，错误均为 `not implemented`（功能缺失），不是拼写/环境错误。
- GREEN：实现 `src/utils/self-service.ts` 后 → 10/10 通过。
- Mock 契约：`tests/unit/self-service-mock.test.ts` → 6/6 通过；覆盖默认 4 岛/40 设备、`islands` 3 岛/6 设备、状态/搜索过滤、空态、错误、loading abort。
- 全量：`npm test` → 86/86 通过。
- 失败分类记录：首次 RED 为实现缺失；落地页验收首次 8/11 失败为测试代码错误（哈希化 `src` 与文件名断言不匹配），已改为 `data-state` + naturalWidth/src 检查，未改业务预期、未删断言、未放宽阈值。
- 验收：`npm run test:acceptance:pam:pre` → 14/14；场景非文字 2.79% <3%（总差 3.19%，岛标签 0.40% manual）；整页/文字/图表按用户口径 manual；功能/几何/轮询/同源请求全部通过。修复轮次 6/12。`npm run verify` 待最终复跑。

## R12 追加纠正（T14 执行中，用户 2026-11-29）

| 纠正 | 设计事实 | 落地 | 验证 |
| --- | --- | --- | --- |
| 仪表显式两层：标题层 / 背景层 | 设计原型 gauge `contentChart` 125×111；`tittle` div 相对(18.5,8) 89×51；value `p` 页面 bbox x=45.5..134.5、y=203..231（相对 18.5..107.5 / 31..59）；name 14/19 在其上方（页面 x76..104、y180..199） | `OperationGauge` 拆 `gaugeTitleLayer`（name+value）与 `gaugeBackgroundLayer`（6 个 SVG 子层），二者均 absolute 且互不影响布局；background 为 125×111 容器；value 宽度 100%（89px），name 自然宽居中。基线页同结构 | 标题层 bbox 45.5,180,89×51；value 45.5,203,89×28；name 76,180,28×19；background 27,172,125×111；与设计原型一致（±1px）；ring 几何保持设计百分比 |
| 环形图图例右对齐 | 设计原型 8090 multi 卡：card x=255..479（224 宽）；content x=255..479、padding 0 4；chart x=259..354.578（95.59）；legend row x=354.578..475（120.4219，right=card right-4）；row padding `2px 0 2px 4px`；名称 p 固定 60px；数值自然宽（22.09/24/28/28），四行 right 均为 475 | 卡片 padding 改 `16px 0`（设计仅上下），head 补 `0 16px`；content padding 保持 0 4；name 文本 wrapper 60px；row padding 去右 padding；value 移除固定 28px，自然宽 + `text-align:right`。基线同改 | 单卡 row x=126.578..247（w120.4219，right=cardRight-4=247），四值 right [247,247,247,247]；多卡 row 354.578..475，四值 right [475,475,475,475]；无横向溢出；chart 左缘 = card+4（31/259），与设计原型一致 |

- 说明：用户文字中的“chart 左缘 271”与设计原型 8090 实测（card+4 = 259）不一致；用户同时要求“按设计证据一并修”，故以设计原型 computed bbox 为准；row 宽 120.4219 也反证卡片横向 padding 为 0。
- 业务轮次：以上与 R12 原任务同轮完成，仍为 12/12；不新增轮次。

## T15 用户新纠正（2026-11-29，R12 后）

| 纠正 | 设计事实（主流程实测） | 落地 | 验证 |
| --- | --- | --- | --- |
| 1) 气泡弹出位置没有紧跟对应设备，要更精确的定位 | 当前 `computeBubblePlacement` 把气泡垂直居中于 kiosk bbox：气泡左缘 = kiosk 右缘，指针尖端（`bubble-pointer-h01.svg` path 尖端 `(0,94.84)` = 气泡左下）落在 kiosk 右下，面板悬在设备侧面。设计 H01 气泡 panel y=296..390、tip (1221,390)、panel 左缘 1243（=tip+22），即 panel 底 = kiosk 顶 y、tip = kiosk 顶面顶点；kiosk 图 71×127，顶面顶点 x=44..47（中心 45.5 ≈64.1% 宽）、y=0。设计 DSL 气泡为 `left:1243 top:309`、指针 22×94 在面板左侧、tip 为指针左下。 | `computeBubblePlacement` 改为 above 尖端锚定主放置 + side 回退（见上表）；`KioskBubble`/契约增加 `mode`；`Bubble.tsx` 增加 `data-mode`（外观不变）；`scripts/build-design-baseline.mjs` 的 hover 气泡定位同步算法/输出并更新 `EXPECTED` 气泡框；PAM-FLOW-004 / PAM-SC-BUBBLE-001 断言改为 above 时 `bubble.y+height = kiosk.y`、tip x = kiosk.x+0.641w（右）/ bubble 右缘 = tip（左），side 回退时贴 kiosk 左右缘；H10 为 above+left；保留 frame 包含、指针侧、hover 视觉 <3%；重生成 hover 基线 | 单测覆盖 above/right、above/left、top-row side 回退、水平 clamp、纵向/底部回退、frame 包含、精确贴合、非有限入参；`baseline-audit.ts t15` 全组件/page/scene <3%；`npm run test:acceptance:pam:pre` 16/16；H01/C09/H10 hover 截图人工可见指针贴合 kiosk 顶面顶点 |
| 2) 岛名与其所在的背景错位 | 设计预览 `page-overview.png` vs 实现 scene 裁剪（411,165,1098×690）glyph 中心：A 设计(366,392) vs 实现(378,389)、J (642.5,241.5) vs (653,238.5)、H≈(993.8,447.5) vs (1006.3,446.3)、C≈(707.5,606) vs (718.8,602.5) → 实现整体偏右 8–12px、偏上 1–3px；文字宽度/模糊为跨渲染器字体差异。 | 实现 Mock `ISLAND_VISUAL_OFFSETS.label` 在 A(-5.36,3.91)、J/H/C(0,0) 基础上减约 (11.5,2)（即 A(-16.86,5.91)、J/H/C(-11.5,2)）；基线 `labelLeft/labelTop` 同步减 (11.5,2)（A 338.1/234.92；J/H/C 343.46/231.01）；用中性亮色 glyph 质心/裁剪目检复测逐岛偏差，必要时逐岛微调至 ±2px；字体/字号/旋转不变 | `PAM-SC-SCENE-001` 的 `island-label-design-boxes` 期望 bbox = 设计原型 bbox + 校准偏移（实际 bbox 与期望 ±0.5px）；scene 总差保持 <3%；t15-after 存 `label-{A,J,H,C}-4x.png` 对照设计裁剪 |

- 执行结果：气泡单测 RED 11 项 → GREEN 19/19；H01 above/right 1148.344,333.625、C09 above/right 1072.688,516.156、H10 above/left 1253.344,380.625（tip x 与 kiosk 顶面顶点差 ≤0.01px，panel 底 = kiosk 顶 y）；hover 基线 H01 10,257 bytes/SHA `02978b9e…`、A01 11,890 bytes/SHA `225e8100…`，实现 hover 0.00%；标签统一校准后 glyph 中心残余（设计预览减实现，阈值 90）A +1.02/+0.29、J +0.98/+0.93、H +1.59/+0.56、C +2.02/+0.27（阈值 110 时 C 2.43），C 在 ±2px 边界；未逐岛微调，以保持 J/H/C 设计同锚点，H/C 残余属设计预览模糊/字体宽度跨渲染器不确定度；四岛 DOM bbox 与期望差 ≤0.004px；page 0.03%、scene 0.07%、其余 21 个可见组件 0.00%；pre 16/16、verify EXIT 0。
- 证据：`artifacts/_scratch/scene-design.png`、`scene-app.png`、`label-{A,J,H,C}-{design,app}-4x.png`、`probe-scene-labels2.cjs`、`app-bubble-H01-region-2x.png`、`design-H01-bubble-3x.png`；`artifacts/_scratch/ncc-label-shift-t15b.cjs`、`label-centroid-t15.cjs`、`label-mask-overlay-t15.cjs`、`probe-design-bubble-t15.mjs`；`artifacts/pam-self-service-screen/t15-after/`、`baseline-audit-t15/`、`baseline-audit-t15-verify/`。
- 轮次说明：pre 自检 12/12 已完成；T15 为用户新纠正（用户明确要求修复），按用户决策执行并如实记录，不改 3% 阈值、不删断言、不占用自动修复轮次口径。



- 确认门 1：2026-11-29 已确认；期间按用户反馈将中间岛改为接口回传的动态 `islands`，Mock 默认 4 岛 + `islands` 3 岛场景。
- 确认门 2：2026-11-29 已确认当前文件级实施计划。
