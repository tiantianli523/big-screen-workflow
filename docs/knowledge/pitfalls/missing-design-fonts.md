---
name: missing-design-fonts
description: 设计字体缺失会让文字占比高的组件无法达到视觉阈值，必须在确认门 1 前置确认
type: pitfall
tags: [font, visual-acceptance, gate-1, blocked]
verified_on: 2026-11-25
---

# 设计字体缺失的验收边界

## 事实

- 字体未提供时，浏览器回退字体造成字形与字宽差异；小尺寸组件（如 200×117 的切换卡）文字区占差异 59%–68%（来源 EC-002、EC-011）。
- 个别组件的文字差异理论下限本身 ≥10%（如 techLink 约 10.01%），即使非文字差异清零也无法通过 10% 阈值。

## 适用条件

设计使用非系统字体（MiSans、YouSheBiaoTiHei、SJsanji…、DingTalk JinBuTi、Chakra Petch 等）且文字为主要视觉元素时。

## 处理方式

1. 确认门 1 必须确认字体来源与能否取得字体文件。
2. 无法取得时，在验收标准中明确相关组件为阻塞或人工复核，不得使用近似字体、伪造字体文件或放宽阈值。
3. 报告必须给文字区差异占比与理论下限，作为阻塞证据。

## 证据

需求档案中的 `visual-diff-context.md`、`ui-tokens.yaml` 字体不可用记录、`visual-calibration.md`。
