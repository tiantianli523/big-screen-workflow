---
name: moment
description: Moment 2.30.1 兼容场景约定
type: dependency
tags: [date, moment, antd]
verified_on: 2026-11-25
---

# Moment 2.30.1

## 版本与来源

锁定 `moment@2.30.1`。安装包 `moment.d.ts` 核实 `moment(input)` 和 `moment(input, format, strict)`；官方格式文档 https://momentjs.com/docs/#/displaying/format/ 。

## 已核实 API

```ts
import moment from 'moment';
const text = moment('2026-11-21T10:00:00+08:00').format('YYYY-MM-DD HH:mm');
```

## 错误写法

- 不在新工具函数中默认使用 Moment；项目默认 Day.js。
- 不把 Moment 对象当作 Day.js 对象传给其他库。
- 非标准字符串解析应显式格式并在需要时使用 strict，避免浏览器差异。

## 最佳实践

Moment 仅用于既有代码和 Ant Design 4.12 默认日期组件。新日期需求优先使用 Day.js，并避免同一业务值在两个库之间隐式转换。
