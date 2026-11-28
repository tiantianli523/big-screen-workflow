---
name: echarts-5
description: ECharts 5.6.0 按需注册与已核实图表 API
type: dependency
tags: [echarts, charts, pie, bar, line, radar, gauge]
verified_on: 2026-11-25
---

# ECharts 5.6.0

## 版本与来源

锁定 `echarts@5.6.0`（安装包 `package.json` 已核实）。`echarts/core.d.ts` 导出 `types/dist/core`，其中包含 `init`、`use`、`EChartsType`；`echarts/charts.d.ts` 导出 `PieChart`、`BarChart` 及对应 SeriesOption；`echarts/components.d.ts` 导出 `MarkLineComponent` 和 `MarkLineComponentOption`。具体选项以安装包 `types/dist/shared.d.ts` 为准；官方按需引入指南 https://echarts.apache.org/handbook/en/basics/import/ 。

## 已核实 API

- `import { PieChart, BarChart } from 'echarts/charts'`：两个命名导出均可传给 `echarts.use`；对应选项类型为 `PieSeriesOption`、`BarSeriesOption`。
- `PieSeriesOption`：`type?: 'pie'`，`data?: (OptionDataValueNumeric | OptionDataValueNumeric[] | PieDataItemOption)[]`，支持 `radius?: (number | string)[] | number | string`、`center?: string | number | (string | number)[]`、`roseType?: 'radius' | 'area'`、`label`、`itemStyle`、`emphasis`；饼图数据项可使用 `{ name, value, itemStyle }`。
- `BarSeriesOption`：`type?: 'bar'`，`data?: (BarDataItemOption | OptionDataValue | OptionDataValue[])[]`，支持 `name?: string`、`stack?: string`、`barWidth?: number | string`、`barMaxWidth?: number | string`、`showBackground?: boolean`、`label`、`itemStyle`。
- `import { MarkLineComponent } from 'echarts/components'`：命名导出可传给 `echarts.use`；系列上的 `markLine?: MarkLineOption` 支持 `data?: (MarkLine1DDataItemOption | MarkLine2DDataItemOption)[]`、`symbol?: string[] | string`、`lineStyle`、`label`。一维数据项支持 `{ name?, xAxis?: number | string, yAxis?: number | string, type?: 'average' | 'min' | 'max' | 'median', ... }`；二维数据项为起点、终点二元数组。
- 对应选项类型可从 `echarts/charts` 导入 `PieSeriesOption`、`BarSeriesOption`，从 `echarts/components` 导入 `MarkLineComponentOption`。
- `LegendOption.formatter?: string | ((name: string) => string)`（`shared.d.ts` line 3335）：ECharts 5 允许用回调把图例文案与 series `name` 解耦，不需要改 series 名称。
- 类目轴 `xAxis.axisLabel.interval?: 'auto' | number | ((index: number, value: string) => boolean)`（`CategoryAxisBaseOption`）：可只显示首尾日期标签；`axisLabel.alignMinLabel` / `alignMaxLabel?: TextAlign` 可把首尾标签分别左/右对齐。
- `xAxis.splitLine.interval?: 'auto' | number | ((index: number, value: string) => boolean)`（`SplitLineOption`）：类目轴按索引间隔绘制竖直网格线，例如 24 表示每个日区间一条。
- `SeriesOption.z?: number`（`shared.d.ts` line 7262 起）：控制线/面积系列绘制层级；需要把青色折线画在灰色面积之上时使用。
- 折线系列 `areaStyle.origin?: 'auto' | 'start' | 'end' | number`（`shared.d.ts`）：面积填充基线值；设为正数可让面积在坐标轴上方截止，避免覆盖底部轴线。
- 折线系列 `areaStyle.opacity?: number`（`shared.d.ts`，默认 0.7）：面积填充整体不透明度；颜色本身带 alpha 时最终 alpha 为两者乘积，需要精确匹配设计透明度时显式设 `opacity: 1`。

```ts
import * as echarts from 'echarts/core';
import { LineChart, PieChart, BarChart } from 'echarts/charts';
import { GridComponent, TooltipComponent, MarkLineComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
echarts.use([LineChart, PieChart, BarChart, GridComponent, TooltipComponent, MarkLineComponent, CanvasRenderer]);
const chart = echarts.init(element);
chart.setOption(option);
chart.resize();
chart.dispose();
```

## 错误写法

- 不混用 ECharts 4 的文档或假设所有组件已注册。
- 不在每次数据更新时重复 `init`；初始化一次，数据变化调用 `setOption`。
- 不忽略卸载时的 `dispose`，避免实例和事件泄漏。

## 最佳实践

按需注册图表、组件和 renderer；使用 ResizeObserver 处理容器尺寸；验收时 `animation: false` 并固定数据；单系列图提供 tooltip、语义标签和数据表视图。

## 补充核实（2026-11-24，基于安装包类型）

- `echarts/types/dist/charts.d.ts` 导出 `RadarChart`/`RadarSeriesOption`、`LineChart`/`LineSeriesOption`、`PieChart`/`PieSeriesOption`、`BarChart`/`BarSeriesOption`、`GaugeChart`/`GaugeSeriesOption`。
- `echarts/types/dist/components.d.ts` 导出 `RadarComponent`、`LegendComponent`、`GridComponent`、`TooltipComponent`、`TitleComponent`、`MarkLineComponent`。
- 雷达图按需注册：`echarts.use([RadarChart, RadarComponent, TooltipComponent, LegendComponent, CanvasRenderer])`；选项包含 `radar.indicator`（`{ name, max }[]`）与 `series[].type: 'radar'`、`series[].data[].value`。
- 大屏图表统一 `animation: false`；同一容器只 `init` 一次，数据变化调用 `setOption`，卸载时 `dispose`。
- 雷达组件选项（`echarts/types/src/coord/radar/RadarModel.d.ts`）：`radar.startAngle?: number`（默认 90，第一个指标轴的角度）、`radar.radius`、`radar.axisNameGap`、`radar.axisName` 受支持；指标轴按 `angle = startAngle + index * 2π/n` 排列，可用 `startAngle` 与 `indicator` 顺序对齐设计标签位置。
