---
name: project-constraints
description: 项目硬性约束：设计坐标、缩放策略、技术栈、适配器与确认门
type: constraint
tags: [constraints, layout, stack, workflow]
verified_on: 2026-11-25
---

# 项目硬性约束

- 1920×1080 设计坐标；默认按 `scaleX=viewportWidth/1920`、`scaleY=viewportHeight/1080` 双向拉伸铺满全屏，不保持宽高比、不裁切、不居中留白。
- React 17.0.2、webpack 4.47.0、Ant Design 4.12.x、ECharts 5.x、TypeScript、npm。
- 页面依赖内部数据契约，Mock/HTTP 适配器可切换。
- 新代码优先 Day.js；Ant Design 4.12 默认日期组件保留 Moment。
- 两道人工确认门不可跳过；经验先记录候选，用户确认后晋升。
- 核心纯函数按 RED-GREEN-REFACTOR 开发，不得修改测试预期迎合实现。
- 前端架构：组件样式使用 CSS Modules（`*.module.css`）；数据-视图分离，页面/组件不直接依赖 `services/`（类型除外），数据访问封装在 hooks，纯逻辑在 `src/utils`。
- 真实 MasterGo、真实接口和 CDP 未执行时必须明确标记，禁止伪报。
