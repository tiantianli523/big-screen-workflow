---
name: mastergo-design-analysis
description: MasterGo 页面与组件拆解流程：证据链、特殊组件、本地归档、D2C 偏差核对与 CDP 验收
type: practice
tags: [mastergo, design-extraction, special-component, assets, acceptance, d2c, gradient, instance-position, font-acquisition]
verified_on: 2026-11-29
---

# MasterGo 页面与组件拆解流程

## 1. 目标与证据原则

目标不是“生成一份看起来像设计稿的代码”，而是建立一条可追踪链路：

```text
原始链接/选中节点
→ 整页预览与结构
→ 功能组件拆分及组件预览
→ 节点代码/DSL 细节
→ 交互与数据问题
→ UI 约束和验收标准
→ 实现
→ 整页及组件 CDP 验收
```

每条结论必须区分：

- **已确认**：用户确认、原型交互数据或 MCP 明确返回。
- **提取值**：可从节点代码/DSL 直接找到的属性。
- **计算值**：由父子节点坐标、尺寸计算得到，必须附计算方式。
- **推测**：只能作为待确认建议，不能进入已确认 UI 基线。
- **未决**：资料不足或工具未执行。

整页截图用于理解视觉与作为视觉回归参考；节点代码/DSL 用于精确数值；二者不能相互替代。

## 2. 先区分 Vibe MCP 与 Magic MCP

| 能力 | Vibe MCP | Magic MCP |
| --- | --- | --- |
| 典型入口 | 当前 MasterGo 客户端、当前文件、当前选中图层 | 文件链接、fileId、page_id、layer_id |
| 官方包 | `@mastergo/vibe-mcp` | `@mastergo/magic-mcp` |
| 预览 | `get_selection_image` | 图层渲染/预览工具 |
| 节点代码 | `get_selection_code` | 分区 DSL、节点 DSL 等工具 |
| 主要优势 | 当前选中内容的代码和视觉上下文、本地基准与画布差异 | 按链接枚举页面/图层并做远程设计数据提取 |
| 必要状态 | 客户端启动、文件打开、MCP 在线 | 当前会话已加载对应 MCP 工具，文件可访问 |

禁止把 Vibe 工具名当成 Magic 工具调用，或反过来。先检查当前会话实际可用的工具，再选择路径。

### Vibe 官方前置条件

依据用户提供的 [Vibe MCP 官方文档](https://mastergo.com/help/ai-features/vibe-mcp.html)：

- 安装并启动 MasterGo 客户端，打开文件且 MasterGo MCP 处于连接状态。
- Node.js ≥ 18、npm ≥ 8，IDE/CLI 支持 MCP。
- Vibe 运行在本地客户端，无需个人令牌；默认本地服务为 `http://127.0.0.1:30678`，端口占用时使用实际端口。
- 配置变化后重启或重新加载 IDE/CLI 的 MCP 配置。
- MCP 操作画布时不要切换页面；如需并行设计操作，按官方建议在浏览器另开画布。

## 3. 阶段 A：整页预览与页面结构

### A1. 确定文件和页面

1. 保存原始 URL、fileId、page_id/layer_id、提取时间和 MCP 类型。
2. 只有 fileId 时先获取页面清单；单页面使用默认页，多页面必须让用户选择，不能默认拆解第一个页面。
3. 如果用户给的是具体组件链接，先识别它属于哪个页面和父容器，避免把组件误认为完整页面。
4. 页面不存在、无权限或数据不可用时停止；真实空页面与加载失败必须分别报告。

### A2. 获取整页预览

- Vibe：让用户选中页面根节点，调用 `get_selection_image`。官方保存路径为 `.mastergo/.preview/{documentId}/{pageId}/{nodeId}.png`。
- Magic：使用当前可用的图层渲染工具生成页面根节点预览，记录实际输出路径。
- 必须实际读取图片，记录页面尺寸、视觉分区、阅读顺序、主次层级、重复模式、滚动区域和可见异常。
- 预览图是视觉证据，不提供精确 DOM/CSS 结论；文字遮挡、图片缺失、隐藏节点和渲染失败需要单独标记。

### A3. 获取结构清单

记录页面根节点与一级区块：节点 ID、名称、类型、父节点、页面绝对坐标、宽高、子节点数和预览路径。结构树是组件拆分的主依据，视觉分组只作补充。

## 4. 阶段 B：功能组件拆分与组件预览

### B1. 拆分原则

优先按真实容器、组件和实例边界拆分，再按功能合并重复视觉单元。典型功能区块包括：

- 页面外壳、顶部导航、侧边栏、工具栏。
- 筛选器、搜索框、按钮、分页器。
- KPI 卡片、图表卡片、列表、表格、详情面板。
- 弹窗、抽屉、提示、悬浮层和状态反馈。
- 图例、图标、图片、装饰背景和切图资源。

不得为了“组件化”把设计中的任意矩形都变成业务组件；组件边界应能回答其独立职责、输入和复用方式。

### B2. 组件清单

每个组件记录：

| 字段 | 内容 |
| --- | --- |
| component_id | 需求内稳定 ID |
| source_layer_id | MasterGo 节点 ID |
| name/type | 原始名称和节点类型 |
| responsibility | 单一功能职责 |
| bbox | 页面绝对 x/y/width/height |
| parent/children | 结构关系 |
| preview | 组件预览实际路径 |
| repetition | 是否重复、重复项差异 |
| states | 默认、悬停、选中、禁用、加载等证据状态 |
| interactions | 已确认交互或待确认问题 |
| data | 内部数据需求与未知后端字段 |

### B3. 获取组件预览

- Vibe：选中目标组件后调用 `get_selection_image`；官方文档说明多选场景支持批量读取，但所有目标必须在当前文件可访问。
- Magic：对同一功能组件节点生成预览，不只截整页。
- 对每个关键组件检查边距、对齐、内容溢出、状态差异和与相邻组件的留白。
- 组件实例内部节点无法单独预览时，预览实例本身，不把内部节点 ID 当成独立实例。

## 5. 阶段 C：节点代码/DSL 精确细节

### C1. 获取节点代码

- Vibe：选中根节点时，`get_selection_code` 保存完整页面代码到 `.mastergo/design/`；选中子节点时返回节点片段，并在条件允许时更新本地基准。
- Magic：先取分区/结构概览，再按组件获取对应 DSL；完整 DSL 只作为分区能力不可用或允许回退时的方案。
- 节点代码/D2C 输出是设计证据和实现参考，不直接替代项目 React 组件、数据适配层和工程约束。

### C2. 每个组件的提取表

| 类别 | 必查字段 | 注意事项 |
| --- | --- | --- |
| 几何 | x、y、width、height | 区分页面绝对坐标与父容器相对坐标 |
| 布局 | auto-layout、constraints、padding、gap、alignment | 外边距常需由相邻节点计算，不能冒充源属性 |
| 字体 | family、size、weight、line-height、letter-spacing | 保留字重原值与字体实际名称，不自动映射 |
| 文本 | content、align、vertical-align、wrap、ellipsis | 检查定高下换行和溢出规则 |
| 填充 | solid/gradient/image、color、opacity | 节点 opacity 与 fill alpha 分开记录 |
| 描边 | color、width、style、position | 不把边框宽度计入 padding |
| 圆角 | 统一或四角 radius | 四角不同不得合并 |
| 效果 | shadow、blur、offset、spread | 保留方向和透明度 |
| 层级 | 顺序、遮挡、overlay 关系 | DOM 顺序与视觉层级需一致 |
| 资源 | 图片、图标、切图、SVG 来源 | 不使用占位图冒充设计资源 |
| 交互 | prototype/interactive 字段 | 静态外观不能证明交互 |

### C3. 数值规则

- 原始单位默认为设计 px；保留小数，不擅自取整。
- 颜色保留原始 hex/rgb/rgba；同时记录节点透明度和填充透明度。
- 间距必须标注来源：`padding`、`gap`、`absolute-position` 或 `calculated-distance`。
- 计算间距写明公式，例如 `next.x - (current.x + current.width)`。
- 缺失值写 `unknown`，不能写 0；只有明确返回 0 才写 0。
- 组件变体按实际属性/状态比较，不默认第一个变体就是默认状态。

## 6. 阶段 D：交互、数据与状态拷问

静态设计只能证明“看到了什么”，不能证明“应该怎么动”。以下内容没有原型或用户确认时必须交给 `grill-me`：

1. 点击、双击、右键、悬停、聚焦、键盘和滚动行为。
2. 页面跳转、组件状态切换、弹窗/抽屉、外链、关闭与返回。
3. 加载、空数据、错误、禁用、无权限、部分数据和超时状态。
4. 图表 tooltip、图例开关、缩放、刷选、下钻和数据更新模式。
5. 接口来源、字段映射、刷新、轮询、WebSocket、重试和缓存。
6. 大屏缩放后 hover/点击区域、浏览器窗口变化及全屏行为。

原型字段存在时按其实际语义整理。若旧 MCP 只给出无触发语义的 navigation 信息，不得把组件变体切换直接实现成页面路由。

输出问题必须给推荐选项，并允许用户自定义；回答后更新事实/假设/未决清单。

## 7. 阶段 E：形成可执行交付物

每个需求至少更新：

- `brief.md`：原始链接、业务目标和输入资料。
- `requirements.md`：功能、交互、状态、数据和验收口径。
- `ui-spec.md`：整页结构、组件清单、视觉层级、节点细节和证据路径。
- `ui-tokens.yaml`：1920×1080 设计信息、MasterGo 来源、组件和样式值。
- `data-contract.md`：页面内部稳定数据契约。
- `api-adapter.md`：Mock 假设与真实接口映射，二者分开。
- `acceptance/cases.yaml`：整页、组件、交互和接口的可执行验收项。

预览和原始 DSL 大文件保存到实际产物目录，文档记录路径；不要把大段 DSL 或 base64 图片塞进 Markdown。

## 8. 阶段 F：CDP 还原验收

### 联调前

1. 使用固定 Mock 数据和 1920×1080 视口，关闭动画。
2. 对整页截图与真实设计预览做视觉差异比较。
3. 对关键组件读取 bounding box 和 computed style，核对字号、字重、颜色、背景、尺寸、padding/gap。
4. 执行已确认交互，检查加载/空/错、控制台和意外请求。
5. 不用“实现截图自比较”冒充设计还原；基线必须来自设计证据或经确认的实现回归基线，两者用途分开命名。

### 联调后

1. 切换真实 API 适配器，复验整页和组件。
2. 检查实际请求、响应状态、DTO 映射、错误、重试和适用的心跳/轮询/WebSocket。
3. 保留脱敏网络证据和截图，真实接口不可用则报告未执行或阻塞。

明确实现缺陷在联调前、联调后各自基础 4 轮、自动追加最多 8 轮、累计上限 12 轮修复复验；初次基准执行不占轮次，按阶段统一计数，第 12 轮仍失败即阻塞。每轮先出修复方案再交 subAgent 执行。涉及设计或需求变化时先询问，不能修改既定阈值迎合实现。

## 9. 失败处理与复核清单

高差异组件必须执行共享的 [高差异 UI 专项校准流程](../../../.claude/skills/cdp-acceptance/visual-calibration.md)，使用唯一校准表，按组件/子层定位，全部组件达标后再比较整页。

- 页面/节点无权限、链接无效、MCP 未加载：停止对应提取并报告，不生成虚构结构。
- 预览失败但 DSL 可用：可做数值整理，视觉复核保持未执行。
- DSL 缺失但预览可用：可做视觉分析，所有精确数值保持未决。
- 图片资源缺失：标记资源失败，不用空白或占位图代替。
- 大型容器超限：枚举更小的真实功能组件，不反复请求同一超限容器。
- 父容器局部更新：保留全部子元素结构，防止丢失节点。
- 未获用户明确要求，不执行同步、覆盖、修改或删除 MasterGo 画布内容。

最终复核：整页预览、组件预览、节点细节、交互证据、数据契约、验收项和实际报告是否都能追溯到来源。

## 10. 示例文件执行记录

- 示例链接：https://mastergo.com/file/186189328653122
- fileId：`186189328653122`
- 当前状态：尚未取得页面清单、整页预览、组件清单或节点 DSL。
- 原因：当前会话没有加载可调用的 MasterGo MCP 工具；不能把 CLI 显示已连接等同于本会话工具可调用。
- 下一步：重新加载当前会话的 MCP 配置后，先枚举页面；多页面时由用户选择，再按本流程执行。

## 11. D2C 导出偏差与核对清单（2026-11-29）

来源：`pam-self-service-screen` 的 EC-PAM-001/002/011/012/013/015/016（详见该需求 `experience-candidates.md` 与 `visual-calibration.md`）。以下均为实测确认，不是推测。

### 事实

- **实例坐标缺失**：`get_selection_node` 返回的 40 个 `ui-component` 只有 name/props 与尺寸（70.54×126.66），没有 left/top；父组无 flex/grid 可推导。用 1x 预览的状态灯连通区域反推实例左上角，按父组坐标换算。
- **HTML 导出 flex 与外框不一致**：donut 卡导出 224×180、趋势卡 136/145，而预览 224×206、132/141；直接按导出 HTML 布局会整体错位。
- **`background-image` 重复填充**：D2C 给装饰 `<img>` 的 `background-image` 是 MasterGo 渲染器的形状填充/遮罩提示；归档 SVG 已含 fill 时再叠 CSS 背景，会把细线画成整块粗色条（online 20.25%→10.88%、table 12.01%→7.76%）。
- **渐变方向翻转**：设计柱 SVG 的 rect 带 `transform="matrix(-1,0,0,-1,…)"`，objectBoundingBox 渐变随形状翻转；声明的 `linear-gradient(180deg,#2363e400 0%,#1890ff 100%)` 渲染为顶部 #1890FF 不透明 → 底部透明。按声明字面写 ECharts stops 会做反。
- **字体获取**：Alimama ShuHeiTi 可从 npm `@fontpkg/alimama-shu-hei-ti@1.0.5` 取得 Bold woff2；归档后 `@font-face` 真实加载。
- **资源 API**：MCP 文本结果可能只给临时 Artifact，不含 assetManifest/SVG；本地 MasterGo 服务的 `getSelectionNode` 可返回 `assetManifest/svg/image`，按 `logicalPath` 归档。
- **层叠**：页面底色层在 DSL 中为 z-index 2（场景 z1 之上）；未按 DSL 还原会使场景区域差异 10.85%→7.76%。

### 处理方式

1. 提取阶段就把上述偏差写入 `ui-spec.md` 的“事实/计算/假设/未决”区，并注明采用预览几何还是 DSL 内部样式。
2. 装饰层每层只保留一种填充来源（优先归档 SVG 自带填充）；首个组件轮次读取 computed `background-image` 与 SVG 源核对。
3. 渐变/翻转形状先在设计预览顶部、底部采样像素确认方向，再写图表 stops；同页不同图表逐图核实。
4. 字体先检索 npm/团队库并归档真实文件；无法取得才记阻塞/fallback，不用近似字体。
5. 视觉基线使用同渲染器设计基线；基线几何/样式变更必须引用设计证据，禁止复制实现值维持 0%（见 [视觉验收基线口径](visual-acceptance-baseline.md)）。

### 证据

`pam-self-service-screen` 的 `assets/baseline/`、`artifacts/pam-self-service-screen/baseline/`、`r7-*`、`r11-*`、`r12-*`、`t15-*`；技能 `.claude/skills/mastergo-ui/SKILL.md` 的“D2C 已知偏差与强制核对”；`.claude/skills/cdp-acceptance/visual-calibration.md` §3.1–§3.3。
