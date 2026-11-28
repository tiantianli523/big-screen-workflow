---
name: dayjs
description: Day.js 1.11.13 日期处理约定
type: dependency
tags: [date, dayjs]
verified_on: 2026-11-25
---

# Day.js 1.11.13

## 版本与来源

锁定 `dayjs@1.11.13`。安装包 `index.d.ts` 核实 `dayjs(config)` 和 `Dayjs.format(template?: string): string`；官方文档 https://day.js.org/docs/en/displaying/format 。

## 已核实 API

```ts
import dayjs from 'dayjs';
const text = dayjs('2026-11-21T10:00:00+08:00').format('YYYY-MM-DD HH:mm');
```

插件使用 `import plugin from 'dayjs/plugin/pluginName'` 后调用 `dayjs.extend(plugin)`；具体插件必须先查对应文档。

## 错误写法

- Day.js 对象不是 Moment，不能直接传给 Ant Design 4.12 默认 DatePicker。
- 不假设所有 Moment 方法在 Day.js 存在；未内置能力通常需要插件。
- 非标准日期字符串的解析结果需按目标浏览器验证，不依赖模糊格式。

## 最佳实践

新业务默认 Day.js；在数据适配层完成日期字符串规范化，页面只负责展示格式化。
