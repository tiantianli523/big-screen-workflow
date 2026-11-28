---
name: experience-recorder
description: 开发排错、用户纠偏、API 误用、兼容性或验收失败后记录经验候选，并在用户确认后晋升全局知识。
---

# Experience Recorder

## 工作流程

1. 只在事件有实际证据时记录，写入当前需求 experience-candidates.md，不直接污染全局知识。
2. 每条包含现象、环境、根因、解决办法、适用范围、验证命令/证据、来源需求和“待确认”状态。
3. 用户确认后才把通用结论提炼到 practices、pitfalls、constraints 或对应依赖手册，并把候选改为“已晋升”加双向链接。
4. 晋升必须同时完成可检索化：按 `docs/templates/knowledge-entry.md` 写入元数据（name/description/type/tags/verified_on），并在 `docs/knowledge/README.md` 增加链接；否则 `npm run validate:docs` 失败。
5. 若该经验可用脚本拦截（如缺失字段、错误口径、禁用 API），同时加入 `scripts/` 校验并补测试，把“靠记忆”转为“靠校验”。
6. 一次性业务偏好不晋升为通用规则；重复候选更新证据而非复制。
