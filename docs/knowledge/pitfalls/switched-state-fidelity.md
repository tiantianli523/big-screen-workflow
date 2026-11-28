---
name: switched-state-fidelity
description: 切换态视觉比例通过不等于组件还原，必须按 DSL 子树清单逐项核对
type: pitfall
tags: [switched-state, component-parity, visual, checklist, acceptance]
verified_on: 2026-11-25
---

# 切换态组件必须逐项核对

## 事实

右侧运维态势切到「柜台感知」后，组件视觉差异 7.89% 显示“通过”，但实际未还原：缺少 6 层装饰平台与竖向光柱、缺少「A岛（9）」Tabs、柜台硬件只有 5 行（设计 10 行）、表头 32px（设计 40px）、状态为纯文本而非描边 Tag（来源 EC-013）。

设计预览大面积透明，`compareWithBackground` 的比例阈值无法单独拦住“缺装饰/少行”的问题。

## 适用条件

所有切换态/备选态组件（模块切换、标签页、展开态）。

## 处理方式

1. 验收范围必须覆盖每个设计视图状态，不能只验默认视图（已写入 `acceptance-criteria`）。
2. 每个切换态保留一份「组件子树清单」：标题、Tabs、装饰层、行数与表头/行高、Tag 与颜色、数据顺序，并按归档 DSL 节点逐项核对。
3. 比例阈值通过后仍需逐项核对清单；发现缺失按实现缺陷修复并补验收断言或截图证据。

## 证据

`visual-calibration.md`（ALT/切换态阶段）、`ui-spec.md` 的组件子树清单与切换态验收截图。
