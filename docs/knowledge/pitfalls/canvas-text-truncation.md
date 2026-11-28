---
name: canvas-text-truncation
description: 画布文本截断无法用 DOM 断言发现，必须截图核对
type: pitfall
tags: [text, truncation, echarts, canvas, acceptance]
verified_on: 2026-11-25
---

# 画布文本截断

## 事实

ECharts 轴标签、图例、雷达标签绘制在 canvas 中，不在 DOM 里。DOM 的 `scrollWidth/clientWidth` 断言（如 UI-TEXT-001）通过，但雷达左右标签仍被亮环遮挡、压力图末位标签仍被画布裁切（来源 EC-012）。

## 适用条件

任何使用 canvas 图表文本（坐标轴、图例、雷达轴名、标注）的页面。

## 处理方式

1. 文本完整性与两个维度一起验证：DOM 溢出断言 + 组件截图核对。
2. 画布标签截断通过调整 `radar.axisNameGap`、`grid` 边距、`axisLabel.padding`、画布宽度解决；保持数据映射宽度不变，避免为留白压缩绘图区。
3. 截图证据与实现同轮保存，报告中给出证据路径。

## 证据

验收报告中的雷达图、告警图、压力图截图，以及对应文本溢出验收用例（如 UI-TEXT-001）。
