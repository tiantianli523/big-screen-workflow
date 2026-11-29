---
name: visual-acceptance-baseline
description: 视觉验收必须固定口径：同渲染器基线、先组件后整页、合成背景、隔离重叠层、分区拆分、基线不随实现漂移
type: practice
tags: [acceptance, visual, comparison, alpha, isolation, region-split, same-renderer, baseline-drift, resource-assertion]
verified_on: 2026-11-29
---

# 视觉验收基线口径

## 事实

- 截图时 ECharts canvas 未绘制完成会造成测量波动（整页 22%→40%）（来源 EC-004）。
- 旧比对脚本对 `alpha<128` 用实拍像素替代，等于丢弃设计透明区域；设计预览透明占比可达 93%（来源 EC-006）。
- 组件截图包含覆盖其上的其他组件时，差异无法归因于实现（来源 EC-008）。
- 不拆分文字/非文字差异，无法判断剩余差异是否可修（来源 EC-010）。
- 未先固定口径就修实现，会出现“接近达标”后结论翻转的返工（来源 EC-007）。
- 跨渲染器像素不可直接作为阈值：MasterGo 预览 PNG 与其 HTML/DSL 在同一 Chrome 渲染后仍有系统性文字/SVG 滤镜差异（filter 8.40%、gauge 12.70%、chart 18.21%）；改用同渲染器设计基线后同一实现可达 0.00%（EC-PAM-010）。
- 基线会随实现漂移：实现把仪表环/岛标签改掉并同步改基线 CSS 后，逐组件/整页仍是 0.00%，但用户对比设计稿发现偏离；机器 0% 被“实现 vs 实现”掩盖（EC-PAM-017）。
- 用截图反推位置的等距场景可做分层亚像素校准（底座/装饰/标签分别偏移搜索），把场景差异从 4.10% 降到 3.19%；文字层 manual 口径已被同渲染器基线替代（EC-PAM-009，历史部分）。
- 构建器会给资源 URL 加内容哈希，断言 `src` 含文件名会失败；应改用 `data-*` 语义属性与 `naturalWidth`/非 `data:`/`blob:` 检查（EC-PAM-005）。

## 适用条件

所有组件与整页视觉验收。

## 处理方式

1. 截图前固定视口、时钟、数据、动画，并等待渲染完成（断言 canvas 数量）。
2. 设计预览含半透明像素时，按 alpha 合成到页面背景参考图（如 `?backgroundOnly=1`）后比较；阈值不变。
3. 组件截图隔离重叠层（测试侧隐藏覆盖组件，不改变应用布局）。
4. 先组件达标，再比较整页；环境稳定操作不占修复轮次但必须记录。
5. blocked 时输出「文字区/非文字区」拆分：文字区占比 >80% 判字体阻塞，非文字区才是可修残差。
6. 基线优先使用**同渲染器设计基线**：本地归档 MasterGo HTML/DSL + 资源 + 字体，在同一 Chrome/视口渲染并归档；MasterGo 预览 PNG 仅作设计溯源。跨引擎差异不按实现缺陷处理。
7. 基线不得跟随实现改动：几何/样式/字体栈/标签 transform 的基线变更必须引用设计证据（设计原型 computed bbox/style 或设计预览像素测量）；实现改动后先取设计目标值，再判断基线是否过期。
8. 场景/重复组件可用分层亚像素校准：底座、装饰、标签分别偏移搜索并记录；拆分仅作诊断，通过口径仍是整场景总差。
9. 资源断言使用稳定语义属性与 `naturalWidth`，不依赖构建后的哈希文件名。

## 证据

`scripts/lib/image-diff.ts`（`compareWithBackground`）、对应需求的视觉验收用例、`visual-diff-context.md`、`diff-by-region.json`；`pam-self-service-screen` 的 `assets/baseline/`、`baseline-audit-*`、`pre/results.json`、EC-PAM-005/009/010/017。
