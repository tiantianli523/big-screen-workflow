---
paths:
  - "src/**/*.{ts,tsx}"
---

使用第三方 API 前，先读 `docs/knowledge/dependencies` 对应版本手册。未收录 API 必须查官方版本资料或安装包类型定义，补入手册后才能使用；无法核实就向用户说明。禁止混用 React 18 API、ECharts 4 写法、Ant Design 5 写法或把 Day.js 对象传给默认 Moment 日期组件。

UI 组件与图表优先使用项目锁定依赖的已核实 API：Ant Design 4.12（Button/Input/TextArea/Modal/Tabs/Table/Tag/Select）与 ECharts 5（Pie/Bar/Line/Radar/Gauge 等）；禁止手写等价组件、表格或图表替代。API 来源以 `docs/knowledge/dependencies` 版本手册和安装包类型为准。
