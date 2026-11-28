---
name: visual-acceptance-baseline
description: 视觉验收必须固定口径：先组件后整页、合成背景、隔离重叠层、分区拆分
type: practice
tags: [acceptance, visual, comparison, alpha, isolation, region-split]
verified_on: 2026-11-25
---

# 视觉验收基线口径

## 事实

- 截图时 ECharts canvas 未绘制完成会造成测量波动（整页 22%→40%）（来源 EC-004）。
- 旧比对脚本对 `alpha<128` 用实拍像素替代，等于丢弃设计透明区域；设计预览透明占比可达 93%（来源 EC-006）。
- 组件截图包含覆盖其上的其他组件时，差异无法归因于实现（来源 EC-008）。
- 不拆分文字/非文字差异，无法判断剩余差异是否可修（来源 EC-010）。
- 未先固定口径就修实现，会出现“接近达标”后结论翻转的返工（来源 EC-007）。

## 适用条件

所有组件与整页视觉验收。

## 处理方式

1. 截图前固定视口、时钟、数据、动画，并等待渲染完成（断言 canvas 数量）。
2. 设计预览含半透明像素时，按 alpha 合成到页面背景参考图（如 `?backgroundOnly=1`）后比较；阈值不变。
3. 组件截图隔离重叠层（测试侧隐藏覆盖组件，不改变应用布局）。
4. 先组件达标，再比较整页；环境稳定操作不占修复轮次但必须记录。
5. blocked 时输出「文字区/非文字区」拆分：文字区占比 >80% 判字体阻塞，非文字区才是可修残差。

## 证据

`scripts/lib/image-diff.ts`（`compareWithBackground`）、对应需求的视觉验收用例、`visual-diff-context.md`、`diff-by-region.json`。
