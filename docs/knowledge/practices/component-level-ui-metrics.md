---
name: component-level-ui-metrics
description: 组件级关键 UI 信息必须在 UI 提取阶段固化并经脚本兜底核对
type: practice
tags: [mastergo, ui-spec, ui-tokens, verification, component]
verified_on: 2026-11-25
---

# 组件级关键 UI 信息固化

## 事实

只在整页层面提取，会导致实现阶段反复返工字号、间距、颜色与背景；验收时才发现与设计不符（来源 EC-001）。

## 适用条件

所有基于 MasterGo 的大屏需求，从首次 UI 提取开始。

## 处理方式

1. 每个组件必须记录：尺寸、背景（含渐变/图片）、颜色、间距（padding/gap/margin）、字体排版（family/size/weight/line-height/letter-spacing/color）、边框/圆角/阴影。
2. 同时固化到 `ui-spec.md`（表格）与 `ui-tokens.yaml` 的 `components[].metrics`。
3. `npm run validate:docs` 对缺失 metrics 的组件直接失败。
4. 按当前需求补充归档 DSL 实测脚本，写入或比对 `ui-tokens.yaml` 的 `components[].metrics`；`npm run validate:docs` 做完整性兜底。

## 证据

`scripts/lib/ui-constraints.ts`、`tests/scripts/ui-constraints.test.ts`、`docs/templates/requirement/ui-tokens.yaml`。
