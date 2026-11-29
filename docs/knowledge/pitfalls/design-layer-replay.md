---
name: design-layer-replay
description: 设计图层平铺或绝对定位重放不能作为实现，装饰资源须按固有尺寸使用；D2C 背景提示与渐变翻转须核对
type: pitfall
tags: [implementation, d2c, layout, svg, decorations, background-image, gradient]
verified_on: 2026-11-29
---

# 设计图层不能直接当实现

## 事实

- 按设计测量结果整页平铺或绝对定位重放，视觉上接近但结构不可维护，违反 D2C 约束（来源 EC-003）。
- 大尺寸装饰 SVG 若按估计尺寸做背景（如 258×30），会与固有尺寸（1920×38、1475×70）不符，导致错位（来源 EC-005）。
- D2C 给 `<img>` 的 `background-image` 是 MasterGo 渲染器的填充/遮罩提示；归档 SVG 已含 fill 时再叠 CSS 背景，会把细线/斜角画成整块粗色条（来源 EC-PAM-015）。
- 带 `transform="matrix(-1,0,0,-1,…)"` 的形状会让 objectBoundingBox 渐变随形状翻转；把 D2C 的 `linear-gradient(180deg, …)` 声明当渲染方向会做反（来源 EC-PAM-016）。

## 适用条件

所有大屏页面实现，尤其 MasterGo D2C 导出的装饰 SVG、标题条、图例条与渐变柱/光带。

## 处理方式

1. 按 `ui-spec` 组件拆分，采用流式布局（flex/grid）；设计测量只用于确定几何与资源，不作为运行时结构。
2. UI 优先复用锁定依赖的已核实 API（antd 4.12 / ECharts 5）。
3. 装饰 SVG 读取 `width/height` 固有尺寸后设置 `background-size` 或等比自适应。
4. 确需浮层（弹窗遮罩、错误提示）才允许定位，并在评审中说明原因。
5. 装饰层每层只保留一种填充来源（优先归档 SVG 自带 fill），首个组件轮次读取 computed `background-image` 与 SVG 源核对；看起来“更粗/更实”先怀疑重复填充，不要先归因字体。
6. 渐变/翻转形状先在设计预览形状顶部与底部采样像素确认方向，再写 ECharts stops；同页不同图表逐图核实。

## 证据

`feature-flow`、`dependency-api` 规则；组件实现与 Header 修复记录；`.claude/skills/cdp-acceptance/visual-calibration.md` §3.1–§3.2；`pam-self-service-screen` R7/R11 证据（EC-PAM-015/016）。
