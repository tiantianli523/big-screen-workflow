---
name: antd-4-12
description: Ant Design 4.12.3 已核实 API 与用法约束（含 Table rowKey 稳定键要求）
type: dependency
tags: [antd, ui, button, input, modal, tabs, table, table-rowkey, tag, select]
verified_on: 2026-11-29
---

# Ant Design 4.12.3

## 版本与来源

锁定 `antd@4.12.3`（安装包 `package.json` 已核实）。API 以安装包 `es/button/index.d.ts`、`es/date-picker/index.d.ts`、`es/select/index.d.ts`、`es/input/index.d.ts`、`es/input/Input.d.ts`、`es/input/TextArea.d.ts`、`es/modal/Modal.d.ts`、`es/tabs/index.d.ts` 及其引用的 `rc-*` 类型为准；源码标签 https://github.com/ant-design/ant-design/tree/4.12.3 。

## 已核实 API

- `import Button from 'antd/es/button'`：默认导出 Button；支持 `onClick`、`loading` 和 `data-testid` 透传。
- `import ConfigProvider from 'antd/es/config-provider'`：`ConfigProviderProps` 支持 `autoInsertSpaceInButton?: boolean`（4.12 默认对两个汉字按钮自动插入空格，需要与设计字号精确一致时置为 `false`）。
- `import 'antd/dist/antd.css'`：本模板的全局样式入口。
- DatePicker 的 `value` 类型为 `Moment`，安装包类型明确使用 `PickerProps<Moment>`。
- `import Select from 'antd/es/select'`：默认导出泛型 Select；`SelectProps<VT>` 支持 `value?: VT`、`defaultValue?: VT`、`options?: OptionsType`、`disabled?: boolean`、`placeholder?: ReactNode`、`showSearch?: boolean`、`allowClear?: boolean`、`suffixIcon?: React.ReactNode`，`onChange?: (value: VT, option: OptionsType[number] | OptionsType) => void`。`Select.Option` 已挂载，`OptionProps` 包含 `value?: RawValueType`、`disabled?: boolean` 和必需的 `children`。
- `import Input from 'antd/es/input'`：默认导出 Input，并挂载 `Input.TextArea`。`InputProps` 继承原生 input 属性（忽略并重定义 `size`、`prefix`、`type`），支持 `value`、`onChange`、`placeholder`、`disabled`、`maxLength`、`allowClear?: boolean`、`bordered?: boolean`、`onPressEnter?: KeyboardEventHandler<HTMLInputElement>`。
- `Input.TextArea` 的 `TextAreaProps` 支持原生 textarea 的 `value`、`onChange`、`placeholder`、`disabled`、`maxLength`，另支持 `autoSize?: boolean | AutoSizeType`、`allowClear?: boolean`、`showCount?: boolean | { formatter({ count, maxLength }): string }`、`onPressEnter?: KeyboardEventHandler<HTMLTextAreaElement>`。
- `import Modal from 'antd/es/modal'`：默认导出 Modal；`ModalProps` 支持 `visible?: boolean`、`title?: ReactNode | string`、`width?: string | number`、`footer?: ReactNode`、`confirmLoading?: boolean`、`destroyOnClose?: boolean`、`maskClosable?: boolean`、`keyboard?: boolean`、`afterClose?: () => void`、`onOk?: (e: MouseEvent<HTMLElement>) => void`、`onCancel?: (e: MouseEvent<HTMLElement>) => void`。本版本受控显隐属性是 `visible`，不是 Ant Design 5 的 `open`。
- `import Tabs from 'antd/es/tabs'`：默认导出 Tabs，并挂载 `Tabs.TabPane`；`TabsProps` 支持 `activeKey?: string`、`defaultActiveKey?: string`、`animated?: boolean | AnimatedConfig`、`destroyInactiveTabPane?: boolean`、`onChange?: (activeKey: string) => void`。`TabPaneProps` 支持 `tab?: ReactNode`、`tabKey?: string`、`disabled?: boolean`、`forceRender?: boolean`、`destroyInactiveTabPane?: boolean`；本版本不要套用 Ant Design 5 的 `items` 写法。
- `import Table from 'antd/es/table'`：`TableProps` 的 `rowKey?: string | GetRowKey<RecordType>`；`rowKey` 函数若使用 `(record, index)` 的 index 参数，4.12 会输出 `[antd: Table] index parameter of rowKey function is deprecated` 警告。数据行必须有稳定唯一 `id`（如 `row-1`），使用 `rowKey="id"`；不要用 index 作为键。

```tsx
import Button from 'antd/es/button';
<Button loading={loading} onClick={load}>刷新</Button>
```

## 错误写法

- 不套用 Ant Design 5 的 token、CSS-in-JS 或新版日期库文档。
- 默认 DatePicker 不接受 Day.js 对象；需要 Day.js 时必须单独配置并验证 generatePicker 方案。
- 不为两个汉字的按钮用容易受 Ant Design 自动空格影响的精确名称定位；验收使用稳定 `data-testid`。

## 最佳实践

本模板使用直接组件导入和全量 CSS，简单可靠。生产项目若需减包，应先验证 Babel 按需加载与样式方案，再修改构建配置。

## 补充核实（2026-11-24，基于安装包类型）

- `import Table from 'antd/es/table'`：`TableProps` 支持 `columns?: ColumnsType<T>`、`dataSource?: T[]`、`pagination?: false | TablePaginationConfig`、`size?: SizeType`、`onRow?: GetComponentProps<RecordType>`；列定义支持 `title`、`dataIndex`、`key`、`width`、`render`、`align`、`className`。大数据屏表格使用 `pagination={false}` 与固定 `rowKey`。
- `onRow` 返回 `React.HTMLAttributes<HTMLElement>`（`rc-table/es/interface.d.ts`），可用于给行附加 `data-*` 属性（如分类过滤标记 `data-status`）。
- `import Tag from 'antd/es/tag'`：`TagProps` 继承 `HTMLAttributes<HTMLSpanElement>`，支持 `color?: LiteralUnion<PresetColorType | PresetStatusColorType, string>`、`closable?: boolean`、`onClose`。可用于状态/级别标签；自定义颜色直接传色值字符串。
- 上述组件均来自 `antd@4.12.3` 安装包 `es/table/*`、`es/tag/index.d.ts`，使用前保持 `import 'antd/dist/antd.css'` 全局样式。
