# 知识库索引

后续开发进入任何任务前，先扫描本索引的「检索关键词」，读取命中的条目，并在 `plan.md` 记录「适用知识」。本索引由 `npm run validate:docs` 强制校验：每条知识必须有元数据并被本页链接。

## 使用方式

1. **开工检索**：按任务关键词（如 字体、视觉比对、MasterGo、图表、适配器、验收）检索下表。
2. **冲突优先级**：已确认需求与项目硬约束 > 当前需求档案 > 依赖手册 > 已晋升经验 > 模型记忆。
3. **写入条件**：新经验先在需求 `experience-candidates.md` 记录，经用户确认后晋升到本库，并补充元数据与本页链接。
4. **可脚本化的规则优先脚本化**：同一类问题重复出现时，加入 `scripts/` 校验，而不是只写文档。

## 硬约束

- [项目硬性约束](constraints/project.md) — 关键词：1920×1080、缩放、技术栈、适配器、确认门

## 依赖手册（按锁定版本）

- [Ant Design 4.12.3](dependencies/antd-4.12.md) — 关键词：antd、Button、Input、Modal、Tabs、Table、Table rowKey、Tag、Select
- [ECharts 5.6.0](dependencies/echarts-5.md) — 关键词：echarts、Pie、Bar、Line、Radar、Gauge、markLine、areaStyle
- [Day.js 1.11.13](dependencies/dayjs.md) — 关键词：日期、格式化、dayjs
- [Moment 2.30.1](dependencies/moment.md) — 关键词：antd 日期组件、moment 兼容
- [React 17.0.2](dependencies/react-17.md) — 关键词：react、hooks、class 组件、Ref
- [TypeScript 5.9.3](dependencies/typescript.md) — 关键词：类型、strict、声明文件
- [webpack 4.47.0](dependencies/webpack-4.md) — 关键词：构建、loader、file-loader、dev server

## 实践

- [MasterGo 页面与组件拆解流程](practices/mastergo-design-analysis.md) — 关键词：MasterGo、组件拆解、特殊组件、本地归档、D2C 偏差、实例坐标、渐变方向、字体获取、CDP 验收
- [组件级关键 UI 信息固化](practices/component-level-ui-metrics.md) — 关键词：组件、尺寸、字体、间距、颜色、ui-tokens、metrics、右对齐、标题层/背景层
- [视觉验收基线口径](practices/visual-acceptance-baseline.md) — 关键词：视觉验收、同渲染器基线、基线漂移、合成背景、重叠层、分区拆分、资源断言、渲染等待
- [展示 Mock 对齐设计](practices/display-mock-mirror-design.md) — 关键词：Mock、契约、设计值
- [CSS Modules 与数据-视图分离](practices/css-modules-data-view.md) — 关键词：CSS Modules、hooks、数据视图分离、架构校验、类名冲突

## 踩坑

- [设计字体缺失的验收边界](pitfalls/missing-design-fonts.md) — 关键词：字体、阻塞、确认门 1、npm 字体、归档字体
- [设计图层不能直接当实现](pitfalls/design-layer-replay.md) — 关键词：平铺、绝对定位、D2C、SVG 固有尺寸、background-image、渐变翻转
- [画布文本截断](pitfalls/canvas-text-truncation.md) — 关键词：截断、ECharts、雷达标签、截图核对
- [切换态组件必须逐项核对](pitfalls/switched-state-fidelity.md) — 关键词：切换态、组件子树、Tabs、行数、Tag

## 接口

（暂无独立条目）

## 晋升检查清单

- [ ] 元数据完整：`name`（kebab-case、唯一）、`description`（≥10 字）、`type`、`tags`、`verified_on`
- [ ] 已写入正确分类目录，并在本页新增链接
- [ ] 内容区分事实/假设/未决项，附证据路径
- [ ] 可在脚本中拦截的规则，已加入 `scripts/` 校验并补测试
