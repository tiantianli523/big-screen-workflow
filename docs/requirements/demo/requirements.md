# 需求基线

## DEMO-REQ-UI

1920×1080 视口下显示标题、两个 KPI、趋势图和更新时间；标题为 40px/600，KPI 数值为 42px/600/#37D5FF，图表面板为 1168×480。

## DEMO-REQ-MOCK

Mock 成功时销售额 ¥128,600、订单数 326；`?mockScenario=empty` 显示空趋势和零 KPI；`?mockScenario=error` 显示可重试错误。

## DEMO-REQ-HTTP

HTTP 模式请求 `/api/summary` 和 `/api/trend`，snake_case DTO 映射到内部 camelCase 模型；fixture 销售额 ¥256,800、订单数 652。

## DEMO-REQ-MASTERGO

真实 MasterGo 还原复核不属于本地模拟示例的完成条件，当前未执行。不得把模拟 UI 约束称为设计稿提取结果。
