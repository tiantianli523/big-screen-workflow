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
13. 组件或整页视觉差异达到 10% 时，执行 [高差异 UI 专项校准流程](../cdp-acceptance/visual-calibration.md)；复杂组件使用唯一校准表并拆到子层，需求冲突先交给 grill-me。
