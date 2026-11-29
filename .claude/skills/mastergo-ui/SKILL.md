---
name: mastergo-ui
description: 从 MasterGo MCP 的页面和图层数据生成可追溯的 ui-spec.md 与 ui-tokens.yaml，适用于设计约束提取和更新。
---

# MasterGo UI

## 执行步骤

1. 从用户链接解析文件、页面或图层信息，使用已配置 MasterGo MCP 读取结构和 DSL；无权限或节点无效时列出问题并停止。
2. 记录 file_id、page_id/layer_id、图层名称和提取来源。读取失败不得用想象值补齐。
3. 组件级关键 UI 信息为强制提取项，逐组件记录并固化到 `ui-spec.md` 与 `ui-tokens.yaml`：尺寸、背景（含渐变/图片）、颜色、间距（padding/gap/margin）、字体排版（family/size/weight/line-height/letter-spacing/color）以及边框/圆角/阴影。缺少任一项时该组件不得标记拆解完成。
4. 首次提取时一次性准备整页截图、所有功能组件截图、特殊组件整体及必要关键子层截图，并下载图标、背景、线框、装饰和可获取字体，固定归档到当前需求：
   - 清单：`assets/manifest.yaml`
   - 整页：`assets/previews/page/`
   - 组件：`assets/previews/components/`
   - 特殊子层：`assets/previews/special/`
   - 资源：`assets/resources/icons/`、`assets/resources/backgrounds/`、`assets/resources/decorations/`、`assets/resources/fonts/`
5. 清单登记稳定 ID、相对路径、源节点、原始名称、组件/特殊组件/子层关联和提取状态。已归档路径必须存在；无法单独截图或获取资源时记录原因，不用空白或替代资源冒充。
6. 提取尺寸、位置、字号、字重、行高、字体、颜色、背景、圆角、边框、间距、内边距、对齐、层级与资源，保留原始设计 px 与色值，不擅自取整或改色。
7. 组件满足特殊背景/线框、特殊字体/文字效果、复合层级、特殊缩放、独立锚点或明确动态内容风险之一时，标记为特殊组件；无法确定时标待判定，在确认门 1 确认。
8. 在 `ui-spec.md` 为每个特殊组件记录身份证据、触发原因、子层几何与层级、资源和字体约束、裁切/平铺/拉伸规则、定位锚点、实现方式、禁止简化和验收用例 ID；在 `ui-tokens.yaml` 用相同 ID 保存 `components`、`special_components`、`layers` 和验收引用。
9. Markdown 供审阅，YAML 使用 schema_version: 1、requirement_id、1920×1080 design 和 mastergo source。事实、提取值、计算值、假设与未决项分开；缺失值写 unknown，不写 0。
10. 关键截图、资源、清单引用或特殊组件卡片不完整时，对应组件不得标记拆解完成，也不得进入编码。无法证明的交互交给 grill-me。
11. 后续详细设计、编码、验收和校准只读取本地归档，不重复调用 MasterGo 拉取同一资料。本地资料缺失或损坏时报告阻塞，不静默重新拉取；只有用户明确要求刷新或重新提取时才再次访问，并记录原因和范围。
12. 生产资源可从归档复制到 `src/assets/` 并保留路径映射，不使用临时 URL。校验 `npm run validate:docs`（含组件级关键 UI 信息完整性）；需要兜底核对设计实测值时，按当前需求补充实测比对脚本并与 `ui-tokens.yaml` 比对。展示变更供用户确认。
13. 组件或整页视觉差异达到 3% 时，执行 [高差异 UI 专项校准流程](../cdp-acceptance/visual-calibration.md)；复杂组件使用唯一校准表并拆到子层，需求冲突先交给 grill-me。项目可进一步配置为将所有视觉差异纳入专项校准。

## D2C 导出的已知偏差与强制核对（2026-11-29 晋升）

以下偏差在 `pam-self-service-screen` 实测确认；提取和实现时逐项核对，禁止按导出 HTML 字面直接落地。

1. **实例坐标可能缺失**：D2C 的 `ui-component` 实例可能只有 name/props 与宽高，没有 left/top。用 1x 预览中的稳定特征（如设备状态灯连通区域）反推实例左上角，按父组几何换算，记录方法与不确定度（来源 EC-PAM-001）。
2. **导出 HTML 与预览几何不一致**：flex/overflow 盒高与外框可能与 MasterGo 预览不同（如 donut 卡 180 vs 206、趋势卡 136/145 vs 132/141）。外框以预览实测为准，内部字体/颜色/间距以 DSL 为准，并在基线 README 记录取舍（EC-PAM-011）。
3. **`background-image` 是渲染提示**：D2C 给 `<img>` 的 `background-image` 常是填充/遮罩提示；归档 SVG 已含 `fill`/`linearGradient` 时再叠 CSS 背景会把细线画成粗色条。每层只保留一种填充来源，并读取 computed `background-image` 核对（EC-PAM-012/015）。
4. **渐变方向可能被翻转**：形状带 `transform="matrix(-1,0,0,-1,…)"` 时，objectBoundingBox 渐变随形状翻转；D2C 的 `linear-gradient(180deg, …)` 声明方向不等于渲染方向。必须对设计预览在形状顶部/底部采样像素确认方向，再写 ECharts/Canvas stops；同页不同图表可能混用约定，逐图核实（EC-PAM-016）。
5. **字体获取**：设计字体不在设计文件/团队库时先检索 npm（如 Alimama ShuHeiTi = `@fontpkg/alimama-shu-hei-ti`），归档真实字体并 `@font-face`；不得用近似字体或伪造文件；无法取得时记录 fallback/阻塞（EC-PAM-013/003）。
6. **资源获取**：MCP 文本结果可能只给临时 Artifact、不含 assetManifest/SVG；可从本地 MasterGo 服务的 `getSelectionNode` 取 `assetManifest/svg/image`，按 `logicalPath` 归档（EC-PAM-002）。
7. **层叠顺序**：页面底色层按 DSL z-index（如 z2）还原；标题/图例装饰只保留归档 SVG 一种填充来源（EC-PAM-012）。
8. **基线口径**：视觉基线必须是同渲染器设计基线（本地归档 HTML/DSL + 字体在同一 Chrome 渲染）；基线几何/样式变更必须引用设计证据（设计原型 computed bbox 或预览像素测量），禁止把实现新值复制进基线维持 0%（EC-PAM-010/017，详见 [visual-calibration §3.3](../cdp-acceptance/visual-calibration.md)）。
