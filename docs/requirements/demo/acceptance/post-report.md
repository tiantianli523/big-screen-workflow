# 联调后验收报告

- 状态：通过（1/1，本地 HTTP fixture）
- 时间：2026-11-21
- 环境：Node 22.14.0、Chrome 153.0.8010.36、1920×1080、HTTP 适配器。
- 范围：DEMO-API-001。

## 实际结果

- `/api/summary` 与 `/api/trend` 均实际请求并返回 HTTP 200。
- 销售额 `¥256,800`、订单数 `652`，趋势图可见。
- 截图差异阈值 `maxDiffPixelRatio=0.01`，最终复验通过；控制台/pageerror 断言为空。

## 证据

- `artifacts/demo/post/results.json`
- `artifacts/demo/post/html/`
- `tests/acceptance/demo.post.spec.ts-snapshots/demo-post-darwin.png`

本报告只证明本地 HTTP fixture 的适配器切换与联调流程。用户真实后端未提供，真实后端联调未执行；真实 MasterGo 验收也未执行。
