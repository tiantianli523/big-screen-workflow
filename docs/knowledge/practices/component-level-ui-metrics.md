---
name: component-level-ui-metrics
description: 组件级关键 UI 信息必须在 UI 提取阶段固化并经脚本兜底核对；含右对齐与复合组件分层规则
type: practice
tags: [mastergo, ui-spec, ui-tokens, verification, component, right-align, layered-component]
verified_on: 2026-11-29
---

# 组件级关键 UI 信息固化

## 事实

- 只在整页层面提取，会导致实现阶段反复返工字号、间距、颜色与背景；验收时才发现与设计不符（来源 EC-001）。
- 表格式图例/统计列用固定宽度单元格做右对齐，长名称行会把数值顶出（实现 value right=476.7 > row right=459，四行不齐）；设计原型是名称固定 60px、数值自然宽、行无右 padding，四行右缘 = card right−4（EC-PAM-018）。
- 复合 3D/装饰型 KPI（仪表）把标题/数值与装饰层混在同一坐标与层叠，背景几何校准会带动整体观感；设计原型是标题层 18.5/8、89×51 固定，背景层独立百分比定位（EC-PAM-019）。

## 适用条件

所有基于 MasterGo 的大屏需求，从首次 UI 提取开始；表格式图例/统计列与复合装饰型组件额外适用后两条。

## 处理方式

1. 每个组件必须记录：尺寸、背景（含渐变/图片）、颜色、间距（padding/gap/margin）、字体排版（family/size/weight/line-height/letter-spacing/color）、边框/圆角/阴影。
2. 同时固化到 `ui-spec.md`（表格）与 `ui-tokens.yaml` 的 `components[].metrics`。
3. `npm run validate:docs` 对缺失 metrics 的组件直接失败。
4. 按当前需求补充归档 DSL 实测脚本，写入或比对 `ui-tokens.yaml` 的 `components[].metrics`；`npm run validate:docs` 做完整性兜底。
5. 右对齐列：名称固定为设计宽度（如 60px）、数值自然宽 + `text-align:right`、行不设右 padding；机器断言四行数值右缘相等且 = 容器右缘−设计 padding（±1px）、无横向溢出（EC-PAM-018）。
6. 复合视觉组件：显式拆“标题层 + 背景层”两个绝对定位容器；标题/数值按设计固定，背景层可溢出但不参与标题层布局；基线使用同一设计几何，分别断言标题 bbox 与背景子层 bbox（EC-PAM-019）。

## 证据

`scripts/lib/ui-constraints.ts`、`tests/scripts/ui-constraints.test.ts`、`docs/templates/requirement/ui-tokens.yaml`；`pam-self-service-screen` 的 `PAM-SC-DONUT-001` legend-align、`PAM-SC-GAUGE-001` layers/rings、EC-PAM-018/019。
