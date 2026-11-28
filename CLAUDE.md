# AI 大屏开发规则

## 必走路径

1. 新需求必须提供 MasterGo 链接和业务目标，使用 `/feature-flow`。
2. 需求/UI/数据契约/验收标准未获用户确认，不得制定实施计划。
3. 实施计划未获用户确认，不得修改业务源码。
4. 核心纯函数必须先在 `plan.md` 定义输入、输出、边界、预设结果及依据，再执行 RED-GREEN-REFACTOR。测试失败先审查预期设定、测试代码和实现，禁止改预期迎合实现。
5. 开发前后更新当前需求 `progress.md`，证据不足不得声称通过。
6. 不自动提交或推送 Git；只有用户明确要求时才提交。

## 资料优先级

已确认需求与项目硬约束 > 当前需求档案 > 版本化依赖手册 > 已晋升经验 > 模型记忆。事实、假设、建议、未决项必须分开书写。完整设计见 [模板设计](docs/superpowers/specs/2026-11-21-ai-development-template-design.md)。

## 前端架构硬约束

- 样式一律使用 CSS Modules（`*.module.css`）；仅 `src/index.tsx`、`src/App.tsx` 的历史全局样式入口豁免。禁止新增全局 `.css`，禁止用内联 style 承担组件样式。
- 严格遵守数据-视图分离：页面与组件不得直接依赖 `services/`（`services/contracts` 类型除外），数据获取/轮询/提交统一封装在 `hooks/use*.ts`。
- 用 React Hooks 组织数据与视图：hooks 负责数据与状态，组件只消费 hook 返回值渲染；纯数据逻辑按功能点放在 `src/utils/<feature>.ts` 并单测。
- 以上由 `npm run validate:docs` 中的前端架构校验强制执行。

## 验收

联调前使用 Mock，联调后使用真实 HTTP 适配器。两阶段均使用项目 `cdp-acceptance` 技能；环境不可用记为未执行或阻塞，不得记为通过。
