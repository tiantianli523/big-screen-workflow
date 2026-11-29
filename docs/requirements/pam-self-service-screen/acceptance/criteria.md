# 验收标准

## 阶段与范围

- 联调前（pre）：Mock 适配器、固定数据、1920×1080 视口、冻结时钟、关闭动画；覆盖页面布局、展示值、筛选/搜索/收起、故障态、加载/空/错、资源、字体（机器检查）、视觉像素比对、控制台与意外请求。
- 联调后（post）：真实接口提供后执行；覆盖真实请求、DTO 映射、接口失败、轮询；本阶段真实接口未提供，`post` 用例标记未执行，不记为通过。
- 视觉证据：机器基线为 `assets/baseline/design-baseline.png`（同渲染器设计基线）；MasterGo 预览 `page-overview.png` 与组件预览继续归档，用于设计溯源与人工参考，不作为机器 3% 基线。
- 视觉阈值与口径（用户 2026-11-29 最新指令，覆盖此前 system fonts/ECharts + manual 口径）：
  - 基线：用本地归档的 MasterGo HTML/DSL、资源与字体构建静态设计基线页，在同一 Chrome、同一视口、同一字体环境渲染并归档基线 PNG；不得从实现截图生成基线，不重新访问 MasterGo。
  - 整页：差异 `<3%` 机器断言（PAM-VIS-001）。
  - 逐组件：全部组件差异 `<3%` 机器断言（PAM-VIS-002）；任一组件 `≥3%` 即失败。
  - 特殊组件：视觉、几何、computed style、资源、字体全部机器检查；特殊组件视觉 `<3%`。
  - 场景：按整场景总差 `<3%` 断言（PAM-SC-SCENE-001）；非文字/标签拆分仅作为诊断证据，不得作为通过口径。
  - 图表层（用户 2026-11-29 决策）：3 张趋势图 + 6 张设备图 + 2 张环形图的可见元素全部由 ECharts Canvas 绘制（`animation:false`，tooltip/hover 可用）；图表视觉基线为共享 `src/pages/self-service/charts/chart-spec.json` 的 **ECharts 设计规格渲染**，其余组件仍为设计 DOM 基线。该取舍降低图表层基线的独立性，已由用户确认；图表组件仍按机器 `<3%` 比对。
  - 图表数量：`canvas` 11 个、`[data-chart-ready="true"]` 11 个；tooltip 类名 `.pam-chart-tooltip`，hover 后可见并包含数据。
  - 环形图：主环 radius `[76%, 93%]`、startAngle 113、padAngle 2，四段占比 19/27/20/34；环内 24 个浅青径向刻度节点由 ECharts 第二 pie 系列绘制（radius `[54%, 69%]`、padAngle 6、`rgba(114,242,255,0.15)`），canvas 刻度像素 >200；禁止用 CSS 叠加刻度。图例名称文本固定 60px，数值自然宽 + `text-align:right`；四行数值右缘一致且等于 card 右缘 - 4（±1px），legend row 宽 120.4219（±1px）、无横向溢出。
  - 柱状图所有柱使用独立 LinearGradient：`trend-checkin` 双系列两端不透明（青 #72F3FF→#A1F6FF、蓝 #2363E4→#1890FF）；`trend-boarding`、`trend-flight-control` 与 6 张设备单系列柱按设计 SVG rect 翻转后的渲染方向为顶部 #1890FF 不透明 → 底部 rgba(35,99,228,0) 透明（主色与 emphasis 一致）；环形图图例数值见上条（名称 60px、数值自然宽 + `text-align:right`，四行右缘一致）。
  - 不再保留 manual 判断或人工复核例外；文字、图表、AntD 均纳入机器 3% 口径。
  - 阈值保持 3%，不因实现困难放宽、不删断言、不伪造通过；无法达成时按 blocked 如实报告。
- 字体：Open Sans、Chakra Petch、MiSans、Alimama ShuHeiTi 已归档到 `assets/resources/fonts/` 并接入；机器检查 `computed font-family`、`document.fonts` 加载状态与字体文件引用。Alimama 来源 npm `@fontpkg/alimama-shu-hei-ti@1.0.5`，manifest 记为 `archived`。
- 资源：图标、背景、装饰必须引用本地归档；禁止临时 URL/占位图/近似替代；检查 SVG 固有尺寸与不拉伸。
- 数据：Mock 镜像设计展示值；数值、顺序、24 点数组与 `ui-spec.md` 数据镜像表一致。
- 动态岛：中间岛数量、ID、标签、坐标与设备组成来自 `islands` 数据；`PAM-FLOW-003` 使用 `?mockScenario=islands` 返回 3 岛/6 设备，证明未写死 4 个 ID。
- 交互：筛选、搜索、收起/展开、故障态、轮询均可执行；`PAM-POLL-001` 使用 `?pamPollMs=2000` 验证至少两次快照加载；无控制台错误与意外请求。
- 气泡（用户 2026-11-29 确认仅 hover 显示；T15 改为尖端锚定）：默认不渲染任何 kiosk 气泡；`PAM-FLOW-004` hover kiosk 显示对应气泡、移出隐藏；`computeBubblePlacement` 主放置 above：指针尖端 = kiosk 顶面顶点（`x = kiosk.x + 0.641w`、`y = kiosk.y`），panel 底 = kiosk 顶 y；panel 优先在 tip 右侧（H01 指针在左、顶部边框），右侧空间不足翻 tip 左侧（A01 镜像指针在右、底部边框），两侧都不足取更大侧并 clamp；上方放不下时回退 side（右侧空间足够时贴 kiosk 右缘、不足翻左、垂直居中并 clamp）；所有输出（frame 可容纳时）完全位于场景框内。H01/A01 保留设计尺寸/状态（146/145×94、指针 22×94），不使用固定锚点；实测 H01 `1148.344,333.625`（above/right）、A01 `525.203,270.688`（above/right）、C09 `1072.688,516.156`（above/right）、H10 `1253.344,380.625`（above/left）；J01 上方不足回退 side/right。fault kiosk 显示“未在用”红色。默认基线隐藏气泡，hover 状态由基线页同一算法/外观生成 `assets/baseline/hover-bubble-H01.png`、`hover-bubble-A01.png`，气泡视觉 `<3%`。
- 网络：Mock 模式不得出现 `/api/` 请求或跨域请求；请求仅允许同源静态资源。
- 未执行项：真实接口联调（post）、MasterGo 重新提取。未执行时明确标记，不记为通过。

## 特殊组件专项

| 特殊组件 | 用例 | 检查类型 | 关键子层 |
| --- | --- | --- | --- |
| `header-bar-special` | PAM-SC-HEADER-001 | visual（<3%）、geometry、computed-style、resource、font（机器） | 左/中/右机翼、标题、logo、时钟 |
| `terminal-scene-special` | PAM-SC-SCENE-001 | visual（整场景总差 <3%）、geometry、computed-style、resource、font（机器） | 光晕、岛底座、岛装饰、正常/故障设备、2D 岛标签（rotate(-32.25deg)、origin 0 0；T15 设计预览校准：A 338.1/234.92，J/H/C 343.46/231.01；bbox 期望 = 设计原型 bbox + (-11.5,+2)，±0.5px） |
| `operation-gauge-special` | PAM-SC-GAUGE-001 | visual（<3%）、geometry、computed-style、resource、font（机器） | 仪表显式两层：标题层（name+value，18.5/8、89×51；value 89×28 @18.5/31）与背景层（6 个 SVG；ring139 125×42.93/top68.06、ring142 94.05×28.83/top45.93、ring143 72.53×23.47/left26.2/top76.11） |
| `device-bubble-special` | PAM-SC-BUBBLE-001 | hover 后 visual（<3%）、geometry、computed-style、resource、font（机器） | 指针、面板、文本；`computeBubblePlacement` 尖端锚定（above：tip = kiosk 顶面顶点、panel 底 = kiosk 顶；上方不足回退 side），指针朝向 kiosk，顶部/底部边框按 side；默认隐藏，hover 基线归档 |
| `donut-card-special` | PAM-SC-DONUT-001 | visual（<3%）、geometry、computed-style、resource、font（机器） | ECharts pie 主环 radius [76%,93%]（startAngle 113/padAngle 2）+ 24 个环内刻度节点（radius [54%,69%]，第二 pie 系列）、设计 DOM 图例（name 60px、数值自然宽右对齐、四值右缘=card right-4） |

## 证据要求

- 每项保存实际值、阈值、结果、失败原因和证据路径到 `artifacts/pam-self-service-screen/<phase>/`。
- CDP 证据：截图、DOM bounding box、computed style、canvas 数量、控制台/pageerror、网络请求。
- 视觉证据：整页/逐组件 ratio、差异图、失败组件清单；组件截图与设计基线同坐标裁剪。
- 特殊组件证据：设计预览（本地归档）、实现截图、差异图、子层 bounding box、资源映射、字体 computed style 与 `document.fonts` 状态。
- 图表证据：11 个 ECharts canvas 与 `data-chart-ready`、hover 后 `.pam-chart-tooltip` 文本、`chart-spec.json` 与基线页同源注入；基线报告 `charts`/`staticConstraints` 字段；环形图 canvas 刻度像素（>200）与四色、径向带宽；单系列柱顶/底像素采样（实现页 vs 设计 PNG）。
- 环形图图例证据：`donut-*-legend-align` 附件（card/chart/row/value bbox）；四行数值右缘相等且 = card right-4 ±1px；row 宽 120.4219 ±1px；无横向溢出。
- 仪表分层证据：`gauge-*-layers` 附件（background/title/value/name bbox 与 position）；标题层/value 与设计原型 ±1px；ring 盒与设计原型 ±0.5px。
- hover 气泡证据：默认 0 气泡；hover 后 bounding box、`data-mode`/`data-side`/`data-pointer-side`、与 kiosk 的锚定关系（above：panel 底 = kiosk 顶 y、tip x = kiosk.x+0.641w；side：右侧左缘贴 kiosk 右缘 / 左侧右缘贴 kiosk 左缘）、指针资产/边框方向、场景框内与 clamp 结果；`assets/baseline/hover-bubble-H01.png` / `hover-bubble-A01.png` 与实现截图 `<3%`。
- 场景证据：整场景总差为通过口径；非文字/标签差异拆分只作为诊断记录。
- 阈值判定、字体回退、资源引用均由测试机器断言；不以人工确认替代。
- 环境不可用（Chrome/CDP、应用、Mock）记为未执行或阻塞，不记为通过。
