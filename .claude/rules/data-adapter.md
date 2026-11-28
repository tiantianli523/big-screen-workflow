---
paths:
  - "src/**/*.{ts,tsx}"
---

页面只依赖 `src/services/contracts`。后端 DTO、URL、鉴权和字段转换只能存在于 HTTP 适配器；本地假设只能存在于 Mock 适配器和需求档案。真实接口缺失时保留内部契约，不编造接口事实。
