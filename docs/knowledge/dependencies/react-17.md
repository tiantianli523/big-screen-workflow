---
name: react-17
description: React 17.0.2 可用 API 与限制
type: dependency
tags: [react, hooks]
verified_on: 2026-11-25
---

# React 17.0.2

## 版本与来源

锁定 `react@17.0.2`、`react-dom@17.0.2`。核对来源为安装包和 `@types/react@17.0.83`、`@types/react-dom@17.0.25`；官方源码标签为 https://github.com/facebook/react/tree/v17.0.2 。

## 已核实 API

- `ReactDOM.render(element, container)`：React 17 挂载入口。
- `useState`、`useEffect`、`useRef`、`useCallback`：函数组件状态、副作用、持久引用和稳定回调。
- `PropsWithChildren<P>`：包含可选 `children` 的 props 类型。

```tsx
import React from 'react';
import ReactDOM from 'react-dom';
ReactDOM.render(<App />, document.getElementById('root'));
```

## 错误写法

- 不使用 React 18 的 `createRoot`；本版本应使用 `ReactDOM.render`。
- 经典 JSX 转换下，每个 TSX 模块显式 `import React`。
- effect 清理函数释放订阅、事件和图表实例，不返回异步 Promise。

## 最佳实践

优先函数组件与 hooks；异步请求在组件卸载或重复触发时按业务需要取消/忽略过期结果；核心计算提取为纯函数并先写单测。
