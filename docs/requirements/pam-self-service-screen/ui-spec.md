# UI 约束

## 设计来源

- MasterGo 文件：`PAM数据可视化大屏`，file_id `186189328653122`
- 页面：`04-自助大屏`，page_id `0:205356`
- 根节点：`XXX大屏`，layer_id `0:213011`
- 原始链接：https://mastergo.com/goto/Y0tMfWls?page_id=0:205356&layer_id=0:213011&file=186189328653122&devMode=true
- 提取方式：MasterGo Vibe MCP 1.0.33 `get_selection_node` / `get_screenshot`，并读取完整 `assetManifest` 落盘 32 个 SVG、1 个 PNG。
- 设计坐标：1920×1080；页面根背景 `radial-gradient(50% 105.19% at 50% 50%, #000E38 13.24%, #00165F 100%)`。
- 说明：以下尺寸、颜色、字体、间距来自设计 DSL 或截图度量；计算值标注计算方式；缺失值写 `unknown`。

## 区块与尺寸

| 区块 | 源节点 | x | y | width | height | z-index | 说明 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| 标题栏 | `0:213332` | 0 | 0 | 1920 | 96 | 4 | 三段机翼装饰、时钟、logo、标题、版权 |
| 顶部筛选 | `0:213433` | 912 | 118 | 511 | 40 | 5 | 3 个下拉 + 搜索输入 + 搜索按钮 |
| 左侧业务操作数据 | `0:213551` | 25 | 114 | 456 | 946 | 8 | 指标、值机下拉、环形图卡、3 张趋势图 |
| 中间航站楼场景 | `0:213190` | 411 | 165 | 1098.14 | 690.19 | 1 | 4 个岛 × 10 台设备 + 岛标签 |
| 页面底色 | `0:213295` | 0 | 0 | 1920 | 1080 | 2 | SVG 底色叠加 |
| 场景光晕 | `0:213015` | 465 | 96 | 999 | 776.61 | 0 | 等距方块光晕装饰 |
| 底部柜台列表 | `0:213299` | 497 | 829 | 926 | 237 | 3 | 标题 + 表头 + 5 行数据 |
| 气泡 H01 | `0:213485` | 1243 | 309 | 146 | 94 | 6 | H01 在用 |
| 气泡 A01 | `0:213518` | 736 | 344 | 145 | 94 | 7 | A01 未在用，rotate 180° |
| 右上实时在线用户 | `0:216166` | 1440 | 114 | 456.13 | 116 | 10 | 100 / 今日峰值 120 |
| 右侧设备数据 | `0:214810` | 1443 | 243 | 456 | 828 | 9 | 6 张设备趋势卡，第一张有「收起」 |

### 中间场景几何

> 岛数量、岛 ID、岛标签与设备组成由接口回传；以下 4 岛 A/J/C/H 是 Mock 镜像设计稿的默认数据，不是实现常量。实现必须遍历 `islands` 渲染，并支持不同数量/ID 的 Mock 场景。

- 场景容器 `0:213190`：1098.14×690.19，页面原点 (411,165)。
- Mock 默认四个岛组（相对场景容器）：
  - A 岛 `0:213191`：left 0, top 151.69，475.5×317.03，z-index 0。
  - J 岛 `0:213217`：left 275.27, top 0，475.5×317.03，z-index 1。
  - H 岛 `0:213243`：left 622.64, top 214.64，475.5×317.03，z-index 2。
  - C 岛 `0:213269`：left 338.98, top 373.16，475.5×317.03，z-index 3。
- 每岛 10 台设备，设备尺寸 70.54×126.66；岛组内设备左上角坐标（由截图绿色状态指示灯反推，计算值）：
  - 后排 5 台：(148,0)、(190,25)、(234,48)、(277,72)、(320,95)
  - 前排 5 台：(69,48)、(112,72)、(155,95)、(199,119)、(242,143)
- 岛底座：`svg_84fcfbc9`，固有尺寸 475.5×263.56，在岛组内 top 53.47（计算值：317.03×16.87%），left 0；宽度为岛组 100%，实际显示为 475.5 宽，右侧伸出岛组（设计 `left:100%; right:-100%`）。
- 岛标签：A岛/J岛/C岛/H岛，24px/700/33px `Open Sans`，`#FFFFFF`，`rotate(-32.25deg)`，transform-origin `0 0`。
- 设备状态：正常蓝、故障红（A 岛第 10 台）；设备图片为设计组件截图 `kiosk-normal.png` / `kiosk-fault.png`（71×127，透明 PNG）。

## 字体、颜色、间距与背景

### 字体（设计值）

| 用途 | 设计字体 | 字号/行高 | 字重/字距 | 颜色/效果 |
| --- | --- | --- | --- | --- |
| 页面标题 | Alimama ShuHeiTi | 42/59 | 字距 8.4px | 线性渐变 #FFFFFF→#C9E0FF；text-shadow 0 0 20 rgba(252,252,252,0.58) |
| 顶部时钟 | Chakra Petch | 32/42 | 700 | #FCFCFC |
| 顶部日期 | Open Sans | 14/19 | — | #FCFCFC |
| 星期 | Open Sans | 12/16 | — | #9B9B9B |
| 采集时间/版权 | Open Sans | 16/22、12/16、14/19 | — | #FCFCFC、#B8B8B8 |
| 区块标题 | MiSans | 18/24 | 600 | 渐变 #FFFFFF→#73BCFF（text clip） |
| 指标数值 | Chakra Petch | 28/28 | 700 | #0AF0FF；text-shadow 0 0 6 rgba(252,252,252,0.3) |
| 指标标签 | Open Sans | 14/19 | — | #FFFFFF |
| 下拉/搜索/图例 | Open Sans / MiSans | 14/19、12/16、10/13 | — | #FFFFFF、rgba(255,255,255,0.7)、#9BA3AA |
| 图表轴刻度 | Open Sans | 10/14、8/11 | — | rgba(255,255,255,0.5) |
| 环形图图例 | MiSans | 10/13 | — | #FFFFFF |
| 环形图数值 | Chakra Petch | 10/13 | 700 | #FFFFFF/#72F3FF/#FFC700/#1890FF |
| 气泡编号 | Chakra Petch | 16/21 | 700 | #FCFCFC |
| 气泡状态 | Chakra Petch | 10/13 | 700 | #13A973（在用）/#FF0000（未在用） |
| 在线用户数值 | Chakra Petch | 32/45 | 600 | #FFFFFF |
| 收起 | MiSans | 16/28 | 500 | #0AF0FF |

### 字体归档与回退（机器检查）

Open Sans（OFL）、Chakra Petch（OFL）、MiSans（Apache-2.0）、Alimama ShuHeiTi（阿里巴巴设计，免费商用）均已归档到 `assets/resources/fonts/` 并接入页面；Alimama 来源 npm `@fontpkg/alimama-shu-hei-ti@1.0.5`（Bold woff2），manifest 状态 `archived`。CSS 字体栈：

- `Open Sans` → `'Open Sans', 'Microsoft YaHei', Arial, sans-serif`
- `Chakra Petch` → `'Chakra Petch', Bahnschrift, 'Segoe UI', sans-serif`
- `MiSans` → `MiSans, 'Microsoft YaHei', 'Segoe UI', sans-serif`
- `Alimama ShuHeiTi` → `'Alimama ShuHeiTi', 'MiSans', 'Microsoft YaHei', SimHei, sans-serif`

字体验收全部机器执行：检查 `computed font-family` 命中设计字体/回退栈、`document.fonts` 加载状态与归档引用；四类字体均要求真实加载，不保留人工例外。

### 颜色

| Token | 值 | 用途 |
| --- | --- | --- |
| page-bg-start | `#000E38` | 页面径向渐变起点 |
| page-bg-end | `#00165F` | 页面径向渐变终点 |
| primary-cyan | `#0AF0FF` | 指标数值、强调文字 |
| accent-cyan | `#72F3FF` | 图例、虚线边框、装饰 |
| primary-blue | `#1890FF` | 渐变、图例 |
| deep-blue | `#2363E4` | 搜索按钮、柱体、边框 |
| warning-yellow | `#FFC700` | 环形图第三段 |
| text-primary | `#FFFFFF` / `#FCFCFC` | 主文字 |
| text-muted | `#B8B8B8` / `#9B9B9B` / `#9BA3AA` | 次级文字 |
| status-online | `#13A973` | 设备在用 |
| status-offline | `#FF0000` | 设备未在用/故障 |
| panel-card | `rgba(70,70,70,0.2)` | 趋势图卡背景 |
| donut-card | `rgba(114,243,255,0.1)` | 环形图卡背景，圆角 12 |
| bubble-bg | `rgba(0,0,0,0.6)` | 气泡面板 |

### 间距与边框

- 左侧内容 `0:213553`：left 2, top 42，452×904；纵向 `space-between`。
- 左侧指标行 `0:213555`：446 宽，padding 16/0，三列 `space-between`；每个仪表 125×111。
- 左侧图卡行 `0:213789`：`gap:4px`；两张卡各 `flex:1`，padding 16，圆角 12。
- 趋势图卡：452 宽，padding 8/4，虚线边框 #72F3FF 上下 2px，卡内 `gap:16`。
- 图表绘图区：左侧图表 420.25×59.27（计算值：Group 921 81 高 - 8 top - 11 轴标签 = 59.27 绘图区；柱体区 414.31×54.49）。
- 右侧设备卡：452 宽，padding 6/4，`gap:4`，虚线边框同上；图表绘图区同上。
- 底部表格：`table` 924×192，1px 实线 rgba(10,240,255,0.3)，圆角 8；行高 32；标题 924×29。
- 气泡：padding 8/12，`gap:4`，背景 rgba(0,0,0,0.6)，左边框/描边与指针由 SVG。

## 本地设计资料

- 清单：`assets/manifest.yaml`
- 整页截图：`assets/previews/page/page-overview.png`（1920×1080）
- 全部组件截图：`assets/previews/components/`（31 张）
- 特殊组件及子层截图：`assets/previews/special/`（14 张）
- 图标、背景、装饰和字体：`assets/resources/icons/`、`assets/resources/backgrounds/`、`assets/resources/decorations/`、`assets/resources/fonts/`（Open Sans/Chakra Petch/MiSans/Alimama ShuHeiTi 均已归档）
- 首次提取完整归档后，设计、编码、验收和校准只读本地文件，不重复拉取 MasterGo。

## 组件清单与度量

> 尺寸取自设计 DSL；部分截图因抗锯齿/溢出略大，截图仅作视觉参考。背景、颜色、间距、字体为组件子树聚合值。

| 组件 ID | 源节点 | 预览 | 尺寸 | 背景 | 主要颜色 | 间距 | 字体 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `header-bar` | 0:213332 | components/header-bar.png | 1920×96 | transparent（机翼 SVG） | #FCFCFC、#9B9B9B、#B8B8B8、#0AF0FF | gap 8 | Alimama ShuHeiTi 42/59；Chakra Petch 32/42；Open Sans 12–16 |
| `filter-bar` | 0:213433 | components/filter-bar.png | 511×40 | transparent；输入框 rgba(35,99,228,0.3)、按钮 #2363E4 | #FFFFFF、rgba(255,255,255,0.7)、#2363E4 | 输入框 140×40、按钮 80×40 | Open Sans 14/19、12/16 |
| `left-panel` | 0:213551 | components/left-panel.png | 456×946 | transparent | #0AF0FF、#FFFFFF、#72F3FF、#2363E4、#FFC700、#1890FF | content top 42、gap 16、padding 4/8 | Open Sans 10–14；Chakra Petch 10–28；MiSans 10/16 |
| `operation-metrics` | 0:213555 | components/operation-metrics.png | 446×143 | transparent | #0AF0FF、#FFFFFF、rgba(252,252,252,0.3) | padding 16/0、gap 4 | Chakra Petch 28/28 700；Open Sans 14/19 |
| `donut-cards` | 0:213790、0:213903 | components/donut-card-single.png、donut-card-multi.png | 224×206（计算值 (452-4)/2） | rgba(114,243,255,0.1)；圆角 12 | #FFFFFF、#72F3FF、#FFC700、#1890FF、#2363E4 | padding 16、gap 8/16 | MiSans 10/13；Chakra Petch 10/13 700、20/26 700 |
| `trend-chart-checkin` | 0:214017 | components/chart-checkin.png | 452×132 | rgba(70,70,70,0.2)；#72F3FF 虚线上下 2px | #FFFFFF、#72F3FF、#2363E4 | padding 8/4、gap 16 | Open Sans 8–14；MiSans 10/13 |
| `trend-chart-boarding` | 0:214349 | components/chart-boarding.png | 452×141 | 同上 | 同上 | 同上 | 同上 |
| `trend-chart-flight-control` | 0:214570 | components/chart-flight-control.png | 452×141 | 同上 | 同上 | 同上 | 同上 |
| `terminal-scene` | 0:213190 | components/terminal-scene.png | 1098.14×690.19 | transparent | #FFFFFF（岛标签） | — | Open Sans 24/33 700 |
| `island` | 0:213191 等 | components/island-a.png 等 | 475.5×317.03 | transparent | #FFFFFF | — | Open Sans 24/33 700 |
| `kiosk` | 0:213197、0:213206 | components/kiosk-normal.png、kiosk-fault.png | 70.54×126.66 | transparent | 正常蓝/故障红 | — | 无文本 |
| `bubble` | 0:213485、0:213518 | components/bubble-h01.png、bubble-a01.png | 146×94 / 145×94 | rgba(0,0,0,0.6) | #FCFCFC、#13A973、#FF0000、#0AF0FF | padding 8/12、gap 4 | Chakra Petch 16/21、10/13；Open Sans 12/16 |
| `bottom-table` | 0:213299 | components/bottom-table.png | 926×237 | transparent；table 边框 rgba(10,240,255,0.3) | #1890FF、#FFFFFF、#72F3FF | table top 45、行高 32、标题 29 | MiSans 18/24 600；Open Sans 14/19 |
| `table-header` | 0:213303 | components/table-header.png | 924×32 | 深色表头（从整页截图裁切） | #FFFFFF | — | Open Sans 14/19 |
| `table-row` | 0:213307 | components/table-row.png | 924×32 | transparent | 深灰文字、青色 Tag 边框 | — | Open Sans 14/19 |
| `right-online-users` | 0:216166 | components/right-online-users.png | 456.13×116 | transparent | #FFFFFF、#1890FF、rgba(24,144,255,0.4) | gap 7 | Chakra Petch 32/45 600；Open Sans 14/19 |
| `right-device-panel` | 0:214810 | components/right-device-panel.png | 456×828 | transparent | #FFFFFF、#0AF0FF、#72F3FF、#2363E4 | content top 38、gap 8 | Open Sans 14/19；Chakra Petch 28/28；MiSans 16/28 |
| `device-chart` | 0:214814 等 6 个 | components/device-chart-*.png | 452×125 | rgba(70,70,70,0.2)；虚线边框 | #FFFFFF、#0AF0FF、#72F3FF | padding 6/4、gap 4 | Open Sans 14/19、10/14、8/11；Chakra Petch 28/28 |
| `select` | 0:213773 | components/select.png | 140×40 | 透明/antd 默认 | — | — | Open Sans 14/19 |
| `search-line` | 0:213469 | components/search-line.png | 20×20（图标） | transparent | #FFFFFF | — | — |

## 特殊组件判定

| 组件 | 触发条件 | 结论 |
| --- | --- | --- |
| `header-bar` | 特殊背景/线框（三段机翼 SVG）、特殊文字效果（渐变+字距+发光）、复合层级 | 特殊组件 |
| `terminal-scene` | 复合视觉层级（4 岛×10 设备+底座+标签）、特殊背景/装饰（光晕）、独立锚点（气泡）、动态内容风险（故障态） | 特殊组件 |
| `operation-gauge` | 复合视觉层级（5 层椭圆+Union）、特殊背景/发光、动态数字 | 特殊组件 |
| `device-bubble` | 独立锚点、复合层级（指针+面板+文本）、动态状态颜色 | 特殊组件 |
| `donut-card` | 复合视觉层级（环形图+刻度+图例）、复杂渐变、动态数据 | 特殊组件 |
| `bottom-table` | 标题渐变文字、装饰 Vector、Tag 行 | 用户确认按普通组件实现；标题装饰作为资源引用，不新增特殊组件卡片与专项用例 |

## 特殊组件详细卡片

### `header-bar-special`：顶部标题栏

- 源组件/节点：`header-bar` / `0:213332`
- 触发原因：特殊背景/线框（三段机翼 SVG）、特殊文字效果（渐变标题、字距 8.4px、text-shadow）、复合视觉层级。
- 本地预览：`assets/previews/components/header-bar.png`；子层 `assets/previews/special/header-left-wing.png`、`header-center-wing.png`、`header-right-wing.png`。
- 子层拆解：
  - `header-left-wing`：左侧机翼装饰，源 `0:213333`，固有尺寸 666×95，页面 left -0.5, top 1，z-index 0。
  - `header-center-wing`：中间机翼装饰，源 `0:213357`，681×95（截图 681×96），页面 left 619, top 0，z-index 2。
  - `header-right-wing`：右侧机翼装饰，源 `0:213345`，666×95，页面 left 1920, top 1，z-index 1；归档资源本身为右翼，实现置于 right:0，不额外镜像。
  - `header-title`：源 `0:213427`，42px/59，字距 8.4，渐变 #FFFFFF→#C9E0FF，text-shadow 0 0 20 rgba(252,252,252,0.58)，left 836, top 10，z-index 5。
  - `header-logo`：源 `0:213418`，60.44×32，页面 left 1430, top 37，object-fit cover。
  - `header-clock`：源 `0:213390`（32/42 Chakra Petch 700 #FCFCFC）；日期/星期/采集时间/版权按设计字号。
- 资源约束：`svg_fa177489.svg`（666×95）、`svg_052d28a9.svg`（681×95）、`svg_683b2408.svg`（666×95）、`image-5-0-213418.png`（60.44×32）；按固有尺寸使用，不拉伸变形。
- 字体约束：标题 Alimama ShuHeiTi、时钟 Chakra Petch、正文 Open Sans；四类字体均已归档并机器校验加载（Alimama 为 Bold woff2）。
- 实现契约：header 固定 1920×96；三段机翼绝对定位、按固有尺寸；标题/时钟/版权用 flex/绝对定位混合；不把整张 header 作为背景图。
- 验收映射：`PAM-SC-HEADER-001`（视觉 <3%/几何/computed-style/资源/字体，机器）。
- 事实/计算/假设/未决：机翼尺寸为 SVG 固有尺寸；`header-right-wing` 页面 left 1920 表示从右边缘起始，归档资源本身为右翼并置于 right:0；字体替代为已确认假设。

### `terminal-scene-special`：中间航站楼场景

- 源组件/节点：`terminal-scene` / `0:213190`
- 触发原因：复合视觉层级、特殊背景/装饰、独立锚点、动态内容风险。
- 本地预览：`assets/previews/components/terminal-scene.png`；岛组 `island-a/j/c/h.png`；子层 `scene-glow.png`、`island-base.png`、`island-decor.png`。
- 子层拆解：
  - `scene-backdrop`：源 `0:213015`，`svg_0d61c6b9` 999×776.61，页面 left 465, top 96，z-index 0。
  - `island-base`：源 `0:213192`，`svg_84fcfbc9` 475.5×263.56，岛组内 top 53.47，z-index 0；每组复用。
  - `island-decor`：源 `0:213207`，`svg_88c121cb` 113.01×109.16，岛组内 left 88.44%、top 58.42%、z-index 11。
  - `island-label`：源 `0:213212` 等，24/33 Open Sans 700 #FFFFFF，z-index 12；R12 回退设计原型 2D `rotate(-32.25deg)`、`transform-origin:0 0`；T15 按设计预览 glyph 中心校准，基线 left/top 为 A 338.1/234.92、J/H/C 343.46/231.01（相对岛 root，即 R12 设计值统一减 (11.5, 2)）。
  - `kiosk-normal` / `kiosk-fault`：40 个实例，70.54×126.66；正常蓝、故障红（A 岛第 10 台）；位置见「中间场景几何」。
- 资源约束：`svg_0d61c6b9`、`svg_84fcfbc9`、`svg_88c121cb`、`kiosk-normal.png`、`kiosk-fault.png`；所有资源按固有尺寸/等比使用。
- 字体约束：岛标签 Open Sans 24/33 700；字体已归档并机器校验加载。
- 实现契约：场景容器 1098.14×690.19；遍历 `islands` 按数据坐标绝对定位（Mock 默认四岛坐标来自设计）；每岛设备按其数据坐标绝对定位；设备用 `<img>` 资源，故障态切换 `kiosk-fault.png`；岛标签取 `island.label` 并旋转；气泡为场景外部独立锚点，不随岛组缩放；不得写死 4 个岛 ID。
- 亚像素校准（视觉校准 R4–R6/T15，属实现数据）：设备偏移 A(0,0)/J(0.5,-0.5)/H(0.5,0)/C(0.5,0)；底座偏移 A(0,0)/J(0.5,0.5)/H(0.5,0.5)/C(1,1)；装饰偏移 A(12,12)/J(12,12)/H(12,-8)/C(-12,-12)；标签偏移 A(-16.86,5.91)/J/H/C(-11.5,2)（T15 在设计原型 A(-5.36,3.91)、其余(0,0) 基础上统一减 (11.5,2)）。字段见 `data-contract.md` 的 `baseOffset/decorOffset/labelOffset`。
- 验收映射：`PAM-SC-SCENE-001`（整场景总差 <3%、几何、computed-style、资源、字体，机器）。
- 事实/计算/假设/未决：设备坐标为截图反推计算值；Mock 默认设备顺序与故障位置镜像设计（A 岛第 10 台），但实现由数据驱动，不写死；气泡锚点为设计独立坐标；真实接口的岛坐标字段结构未定。

### `operation-gauge-special`：3D 仪表

- 源组件/节点：`operation-metrics` / `0:213555`（三台仪表 `0:213556`、`0:213628`、`0:213700`）。
- 触发原因：复合视觉层级（5 层椭圆 + Union + 文本）、特殊背景/发光、动态数字。
- 本地预览：`assets/previews/special/gauge-1.png`、`gauge-2.png`、`gauge-3.png`；组件整体 `assets/previews/components/operation-metrics.png`。
- 子层拆解：
  - `gauge-glow`：Ellipse 141（`svg_dea9008e`，108.2×88.54）+ Ellipse 139（`svg_c4ea060d`；R12 回退设计原型层盒 `left/right 0、top 61.32%、bottom 0` = 125×42.93）。
  - `gauge-rings`：Ellipse 152（`svg_3e7525c9`，73.87×59.04）+ Ellipse 142（R12 设计原型 94.05×28.83，`12.37%/41.38%/32.63%`）+ Ellipse 143（R12 设计原型 72.53×23.47，`20.97%/68.58%/10.27%`）。
  - R12 起仪表 DOM 显式两层：标题层（name+value，18.5/8、89×51，value 89×28 @18.5/31）与背景层（上述 6 个 SVG）；背景层几何不影响标题层。
  - `gauge-union`：Union（`svg_587b6582`，118.42×32.83）。
  - `gauge-value`：标签 14/19 Open Sans #FFFFFF；数值 28/28 Chakra Petch 700 #0AF0FF，text-shadow。
- 资源约束：6 个 SVG 按设计百分比定位（left/right/top/bottom 百分比来自 DSL）；不合并为一张近似图。
- 字体约束：数值 Chakra Petch、标签 Open Sans；已归档并机器校验加载。
- 实现契约：容器 125×111；子层按 DSL 百分比绝对定位；数值/标签绝对定位覆盖；三台复用同一组件。
- 验收映射：`PAM-SC-GAUGE-001`（视觉 <3%/几何/computed-style/资源/字体，机器）。
- 事实/计算/假设/未决：椭圆百分比来自 DSL；Union 为装饰层；数值 2,120 为设计值。

### `device-bubble-special`：设备气泡

- 源组件/节点：`bubble` / `0:213485`（H01）、`0:213518`（A01）。
- 触发原因：独立锚点、复合层级（指针 SVG + 半透明面板 + 文本）、动态状态颜色。
- 本地预览：`assets/previews/components/bubble-h01.png`、`bubble-a01.png`；子层 `bubble-pointer-h01.png`、`bubble-pointer-a01.png`。
- 子层拆解：
  - `bubble-pointer`：源 `0:213487`（H01，`svg_bfdb9cbb` 22×94）、`0:213520`（A01，`svg_064e11d5` 22×94）。
  - `bubble-panel`：146×94 / 145×94，背景 rgba(0,0,0,0.6)，padding 8/12，gap 4；A01 整体 rotate 180°。
  - `bubble-text`：编号 H01/A01 16/21 Chakra Petch 700 #FCFCFC；「设备状态」12/16 Open Sans #FCFCFC；「在用」10/13 Chakra Petch #13A973；「未在用」10/13 #FF0000。
- 资源约束：指针 SVG 按固有尺寸 22×94 使用；不拉伸。
- 字体约束：编号/状态 Chakra Petch、正文 Open Sans；已归档并机器校验加载。
- 实现契约：气泡为页面级绝对定位（不放在岛组内）；不随数据点缩放。T15 起由 `computeBubblePlacement` 尖端锚定（above 主放置）：指针尖端 = kiosk 顶面顶点（x = kiosk.x + 0.641w、y = kiosk.y），panel 底 = kiosk 顶 y；panel 优先在 tip 右侧（H01 指针在左、顶部边框），右侧空间不足翻左侧（A01 镜像指针在右、底部边框），两侧不足取更大侧并 clamp；上方放不下时回退 side（右侧优先、不足翻左、垂直居中并 clamp）。指针始终朝向 kiosk，文本正向可读（不旋转整个 DOM）。不使用固定锚点 1243,309 / 591,250；默认不渲染，仅 hover 显示。
- 验收映射：`PAM-SC-BUBBLE-001`（视觉 <3%/几何/computed-style/资源/字体，机器）。
- 事实/计算/假设/未决：气泡位置为设计页面坐标；A01 旋转与文本二次旋转为设计 DSL 事实；气泡文本由 Mock 镜像设计。

### `donut-card-special`：环形图卡

- 源组件/节点：`donut-cards` / `0:213790`（单人）、`0:213903`（多人）。
- 触发原因：复合视觉层级（环形图 + 刻度 + 图例）、复杂渐变、动态数据。
- 本地预览：`assets/previews/components/donut-card-single.png`、`donut-card-multi.png`；子层 `assets/previews/special/donut-ring-single.png`。
- 子层拆解：
  - `donut-arcs`：源 `0:213807`，`svg_bdffc380` 95.59×89.26；多人卡 `svg_23814a28` 95.59×89.26；环形内侧刻度已包含在设计 SVG 中。
  - `donut-legend`：四行图例，MiSans 10/13 #FFFFFF；数值 Chakra Petch 10/13，颜色 #FFFFFF/#72F3FF/#FFC700/#1890FF；四行数值均为两行（`count/` + 换行 + `percent%`），与同渲染器基线一致。
- 资源约束：运行时使用归档设计弧段 SVG（`src/assets/self-service/donut-ring-single.svg` / `donut-ring-multi.svg`，逐字节来自 `svg_bdffc380`/`svg_23814a28`）；图例由数据驱动；不使用临时 URL/占位图。
- 字体约束：图例 MiSans、数值 Chakra Petch；已归档并机器校验加载。
- 实现契约：卡片 224×206，背景 rgba(114,243,255,0.1)，圆角 12，padding 16，gap 16；环形图 95.59×89.26 且左缘 = card 左缘 + 4（设计原型 271 vs card 255）；content gap 0、padding 0 4、opacity 0.8；图例行 x=354.58..475（相对 card 99.58..224-4）、宽 120.42、padding `2px 0 2px 4px`、左边框 #2363E4、渐变背景；图例名称文本 60px、数值自然宽 + `text-align:right`，四行右缘 = card right − 4；R10 起可见弧段由共享 `chart-spec.json` 的 ECharts pie（Canvas）渲染，比例 19/27/20/34；R12：主环 `[76%,93%]`、startAngle 113/padAngle 2，环内 24 个浅青径向刻度节点（第二 pie 系列，radius `[54%,69%]`，padAngle 6，rgba(114,242,255,0.15)）。
- 验收映射：`PAM-SC-DONUT-001`（视觉 <3%/几何/computed-style/资源/字体，机器）。
- 事实/计算/决策：弧段比例为设计固定值 19/27/20/34（来自归档 SVG）；图例数值由 Mock/接口数据驱动。若真实数据需要弧形随比例动态变化，需另行确认并在设计资产之外实现；当前同渲染器基线以设计弧段为准。

### 趋势图/设备图实现（2026-11-29 基线口径）

- 趋势卡（`chart-checkin/boarding/flight-control`）与设备卡（6 张）R10 起均为 ECharts Canvas 柱图，共享 `chart-spec.json`：绘图容器 442×81（趋势卡内 left4/top45，设备卡内 left4/top40），y 轴 0..100/interval 25，24 个类目 + 13 个时间标签，`animation:false`，tooltip 可用。渐变：checkin 双系列青 #72F3FF→#A1F6FF、蓝 #2363E4→#1890FF；boarding/flight-control/device 单系列顶 #1890FF 不透明→底 rgba(35,99,228,0)（设计 SVG rect 翻转渲染方向）。
- 趋势：卡 452×132/141/141；绘图区 442×81，5 条网格线、13 个时间标签、5 个纵轴标签；双系列（值机）24 组 8px 组宽（3px 青 + 2px 间隔 + 3px 蓝，组距 9.5，高度 `value/100×54.49`，顶部圆角 1.5px）；单系列（登机/航班控制）24 根 10px 柱、间距 7.5，高度同公式。
- 设备：卡 452×125；R10 起改为 ECharts Canvas 单系列 24 根 10px 柱（不再使用 R8 inline SVG）；渐变顶 #1890FF 不透明→底 rgba(35,99,228,0)（设计 SVG rect 翻转渲染方向）。
- 数据：值机双系列 44/79；登机/航班控制单系列；设备单系列 24 点（见下方数据镜像表）。

## 数据镜像表（Mock 展示值）

- 值机数据（`chart-checkin`）：双系列，24 点；单人系列 44×24，多人系列 79×24（0..100 刻度）。
- 登机数据、航班控制（`chart-boarding`、`chart-flight-control`）：单系列 24 点，数组：
  `[80,21,26,70,83,66,43,36,22,53,80,21,26,70,83,66,43,36,36,21,21,66,43,36]`
- 六类设备趋势：单系列 24 点，设计六卡重复同一数组：
  `[95,36,41,85,98,81,58,51,38,68,95,36,41,85,98,81,58,51,51,36,36,81,58,51]`
- 换算方法（计算值）：从组件截图柱高像素按 `value = round(height / 59.27 * 100)` 换算，`59.27px` 为设计绘图区高度；柱高由 1x 截图逐柱检测。该值为展示镜像，不代表真实业务口径。2026-11-29 按 3% 视觉验收复核后，将 24 小时类目从 25 槽改为 24 槽并复位为上述设计柱高值。
- 其他展示值见 `requirements.md` 与 `data-contract.md`。

## 已确认假设 / 未决项

1. 字体与视觉全部机器 3% 验收（用户 2026-11-29 最新指令）；同渲染器设计基线已归档，四类字体均已归档并真实加载，不保留人工豁免。
2. 加载/空/错态无设计稿，按 `requirements.md` 的假设实现，需在确认门 1 确认。
3. 右下设备面板「收起」为全局折叠，需确认。
4. 搜索过滤表格与气泡、自助值机筛选设备与气泡为假设，需确认。
5. 航站楼 Mock 选项暂定 T1/T2/T3，需确认真实接口前的展示口径。
6. `bottom-table` 已由用户确认按普通组件实现（标题渐变文字 + 装饰 Vector + Tag 作为普通组件资源/样式）。
