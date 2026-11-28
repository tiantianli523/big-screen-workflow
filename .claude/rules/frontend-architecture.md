---
paths:
  - "src/**/*.{ts,tsx}"
---

- 组件样式使用 CSS Modules：新建样式必须为 `*.module.css`，通过 `import styles from './x.module.css'` 使用；仅 `src/index.tsx`、`src/App.tsx` 的历史全局样式入口豁免。
- 数据-视图分离：页面与组件不得直接 import `services/`（`services/contracts` 的类型除外）；数据获取、订阅、提交封装在 `src/pages/<feature>/hooks/use*.ts`。
- React Hooks 负责数据与状态；组件只消费 hook 返回值进行展示；纯数据逻辑按功能点放在 `src/utils/<feature>.ts` 并单测。
- 新增/修改代码由 `npm run validate:docs` 的前端架构校验检查。
