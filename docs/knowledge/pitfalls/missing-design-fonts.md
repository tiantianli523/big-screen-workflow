---
name: missing-design-fonts
description: 设计字体缺失会让文字占比高的组件无法达到视觉阈值；先检索 npm/团队库并归档真实字体，仍不可得才阻塞
type: pitfall
tags: [font, visual-acceptance, gate-1, blocked, npm, font-acquisition]
verified_on: 2026-11-29
---

# 设计字体缺失的验收边界

## 事实

- 字体未提供时，浏览器回退字体造成字形与字宽差异；小尺寸组件（如 200×117 的切换卡）文字区占差异 59%–68%（来源 EC-002、EC-011）。
- 个别组件的文字差异理论下限本身 ≥10%（如 techLink 约 10.01%），即使非文字差异清零也无法通过 3% 阈值（原 10% 阈值已按用户要求收紧为 3%）。
- 部分“缺失”字体其实可从 npm 取得：Alimama ShuHeiTi 在 `@fontpkg/alimama-shu-hei-ti`（Bold woff2/otf/ttf），归档后 `@font-face` 可真实加载（来源 EC-PAM-013）；Open Sans/Chakra Petch/MiSans 也可归档到需求资源。

## 适用条件

设计使用非系统字体（MiSans、YouSheBiaoTiHei、SJsanji…、DingTalk JinBuTi、Chakra Petch、Alimama ShuHeiTi 等）且文字为主要视觉元素时。

## 处理方式

1. 确认门 1 必须确认字体来源；先检索设计文件、团队库、系统字体，再检索 npm registry（按字体正式名称/拼音/厂商包名）。
2. 取得字体文件后归档到 `assets/resources/fonts/` 与 `src/assets/<feature>/fonts/`，manifest 记为 archived，声明 `@font-face`；验收检查 `document.fonts.check` 与 computed font-family（EC-PAM-013）。
3. 仍无法取得时，在验收标准中明确相关组件为阻塞或人工复核，不得使用近似字体、伪造字体文件或放宽阈值。
4. 报告必须给文字区差异占比与理论下限，作为阻塞证据。

## 证据

需求档案中的 `visual-diff-context.md`、`ui-tokens.yaml` 字体记录、`visual-calibration.md`；`pam-self-service-screen` 的 `assets/resources/fonts/alimama-shuheiti-bold.woff2`、`PAM-FONT-001`、EC-PAM-013。
