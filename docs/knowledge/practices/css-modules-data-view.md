---
name: css-modules-data-view
description: 组件样式使用 CSS Modules，数据与视图通过 hooks 严格分离
type: practice
tags: [css-modules, hooks, architecture, data-view-separation, react]
verified_on: 2026-11-25
---

# CSS Modules 与数据-视图分离

## 事实

项目要求：组件样式使用 CSS Modules；页面与组件不直接依赖 `services/`；数据访问与状态封装在 hooks；纯数据逻辑放 `src/utils` 并单测。

## 适用条件

所有前端页面与组件开发，包括存量页面重构。

## 处理方式

1. 新建样式一律 `*.module.css`，通过 `styles.xxx` 使用；仅 `src/index.tsx`、`src/App.tsx` 历史全局样式入口豁免。
2. 数据获取/轮询/提交放在 `src/pages/<feature>/hooks/use*.ts`；组件只接收 props 或 hook 返回值。
3. 纯逻辑（过滤、排序、聚合、校验）放 `src/utils/<feature>.ts`，先写单测。
4. 由 `npm run validate:docs` 的前端架构校验强制检查；违反即失败。

## 证据

`scripts/lib/frontend-architecture.ts`、`tests/scripts/frontend-architecture.test.ts`、`.claude/rules/frontend-architecture.md`。
