---
name: design-layer-replay
description: 设计图层平铺或绝对定位重放不能作为实现，装饰资源须按固有尺寸使用
type: pitfall
tags: [implementation, d2c, layout, svg, decorations]
verified_on: 2026-11-25
---

# 设计图层不能直接当实现

## 事实

- 按设计测量结果整页平铺或绝对定位重放，视觉上接近但结构不可维护，违反 D2C 约束（来源 EC-003）。
- 大尺寸装饰 SVG 若按估计尺寸做背景（如 258×30），会与固有尺寸（1920×38、1475×70）不符，导致错位（来源 EC-005）。

## 适用条件

所有大屏页面实现。

## 处理方式

1. 按 `ui-spec` 组件拆分，采用流式布局（flex/grid）；设计测量只用于确定几何与资源，不作为运行时结构。
2. UI 优先复用锁定依赖的已核实 API（antd 4.12 / ECharts 5）。
3. 装饰 SVG 读取 `width/height` 固有尺寸后设置 `background-size` 或等比自适应。
4. 确需浮层（弹窗遮罩、错误提示）才允许定位，并在评审中说明原因。

## 证据

`feature-flow`、`dependency-api` 规则；组件实现与 Header 修复记录。
