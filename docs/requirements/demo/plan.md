# 实施计划与 TDD 记录

完整模板任务见 [实施计划](../../superpowers/plans/2026-11-21-ai-development-template.md)。

## 核心纯函数

| 函数 | 输入 | 输出 | 边界/异常 | 预设结果及依据 |
| --- | --- | --- | --- | --- |
| calculateScale | 正有限视口宽高 | 较小设计比例 | 非正/非有限值抛错 | 1920×1080 等比包含约束 |
| Mock 适配器 | success/empty/error | 固定内部模型 | error 抛出明确异常 | DEMO-REQ-MOCK |
| HTTP 适配器 | 本地 DTO 响应 | camelCase 内部模型 | 非 2xx 抛错 | DEMO-REQ-HTTP |

RED/GREEN 证据以实际命令输出为准；任何失败先审查预期设定、测试代码和实现，禁止修改预期迎合实现。
