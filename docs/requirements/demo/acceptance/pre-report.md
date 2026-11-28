# 联调前验收报告

- 状态：通过（2/2）
- 时间：2026-11-21
- 环境：Node 22.14.0、Chrome 153.0.8010.36、1920×1080、Mock 适配器。
- 范围：DEMO-UI-001、DEMO-FLOW-001。

## 实际结果

- 销售额 `¥128,600`、订单数 `326`，趋势图可见。
- 标题 computed style 为 40px/600；KPI 为 42px 和 rgb(55, 213, 255)；图表面板为 1168×480。
- 空趋势、零 KPI、Mock 错误和重试按钮均可见。
- 截图差异阈值 `maxDiffPixelRatio=0.01`，最终复验通过；控制台/pageerror 断言为空。

## 修复记录

1. 本机 Privoxy 代理改写 localhost CDP WebSocket 地址；脚本增加 `NO_PROXY/no_proxy` 后恢复。
2. favicon 404 通过内联空 favicon 修复。
3. Ant Design 两个汉字按钮的精确名称定位不稳定，改用 `data-testid=retry`，可见性预期未变。

## 证据

- `artifacts/demo/pre/results.json`
- `artifacts/demo/pre/html/`
- `tests/acceptance/demo.pre.spec.ts-snapshots/demo-pre-darwin.png`

真实 MasterGo 验收：未执行；本报告只证明模拟 UI 约束与 Mock 功能。
