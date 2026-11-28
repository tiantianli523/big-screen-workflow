---
name: webpack-4
description: webpack 4.47.0 构建与资源处理约定
type: dependency
tags: [webpack, build, loader]
verified_on: 2026-11-25
---

# webpack 4.47.0

## 版本与来源

锁定 `webpack@4.47.0`、`webpack-cli@4.10.0`、`webpack-dev-server@4.5.0`、`webpack-dev-middleware@5.2.1`。安装包确认 webpack 4 使用 Acorn 6；DefinePlugin 文档 https://v4.webpack.js.org/plugins/define-plugin/ 。

## 本项目配方

- Babel 处理 TS/TSX 和现代语法，`fork-ts-checker-webpack-plugin` 单独检查类型。
- `DefinePlugin` 注入 `__API_MODE__` 和 `__API_BASE_URL__`。
- `HtmlWebpackPlugin@4` 生成 HTML；CSS 使用 style-loader/css-loader。
- PNG/SVG/字体使用 `file-loader@6.2.0`，不使用 webpack 5 asset modules。
- Babel 目标 Chrome 60，确保可选链/空值合并等语法不会被保留给 webpack 4 的 Acorn 6 解析器。

## 错误写法

- 不使用 webpack 5 的 `output.clean`、asset modules 或新版配置文档。
- 不让 webpack-dev-server 浮动到带 schema-utils 4 的传递组合；schema-utils 4 声明 webpack 5 peer。当前锁树必须使用 schema-utils 3.3.0。
- 不把 `npm run build` 的 performance warning 写成测试失败，但应如实报告包体积。

## 最佳实践

提交 lockfile，并用 `npm ls --package-lock-only --all` 校验依赖树；升级 dev-server 时重新检查 middleware/schema-utils 的 webpack peer。
