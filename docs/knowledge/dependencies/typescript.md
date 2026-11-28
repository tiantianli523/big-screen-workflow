---
name: typescript
description: TypeScript 5.9.3 类型与严格模式约定
type: dependency
tags: [typescript, types]
verified_on: 2026-11-25
---

# TypeScript 5.9.3

## 版本与来源

锁定 `typescript@5.9.3`。配置以 `tsconfig.json` 和官方 strict 文档 https://www.typescriptlang.org/tsconfig/strict.html 为准。

## 本项目配方

- `strict: true`、`noEmit: true`，执行 `npm run typecheck`。
- 内部数据契约使用 `interface`；外部输入使用 `unknown` 后做运行时收窄。
- `.mjs` fixture 使用同名 `.d.mts` 声明供 TypeScript 测试导入。

## 错误写法

- 不用 `any` 掩盖后端 DTO 不确定性。
- 不因 Babel 能转译就跳过 `tsc`；转译不等于类型检查。
- 不为通过测试修改已确认的预期类型或断言。

## 最佳实践

核心纯函数先定义输入、输出、异常和测试预言，再 RED-GREEN-REFACTOR；适配器是唯一 DTO 转换边界。
