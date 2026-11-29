# 联调后验收报告

- 状态：未执行（真实接口未提供）
- 阶段：post（真实 HTTP）
- 需求：`pam-self-service-screen`
- 时间：2026-11-29
- 说明：用户确认先 Mock、真实接口后补；`api-adapter.md` 未收到真实 URL/字段/鉴权，禁止猜测 DTO。需求在真实接口提供前保持 `awaiting-api`。
- 当前 HTTP 适配器：`src/services/adapters/http/self-service.ts` 为明确错误桩，不发起猜测请求。
- post 测试：`tests/acceptance/pam-self-service-screen.post.spec.ts` 标记 skipped，不能记为通过。

## 计划范围

- `PAM-API-001`：真实请求、DTO 映射、接口失败、轮询。
- 特殊组件在真实数据下的溢出、错位、遮挡、资源变形复验。

## 实际结果

- 未执行。

## 证据

- 待生成：`artifacts/pam-self-service-screen/post/`。
