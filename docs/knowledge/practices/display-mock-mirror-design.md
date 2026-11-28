---
name: display-mock-mirror-design
description: 展示用 Mock 必须镜像设计值，内部契约一致性不得倒逼展示值改变
type: practice
tags: [mock, data-contract, visual, design-parity]
verified_on: 2026-11-25
---

# 展示 Mock 对齐设计

## 事实

设计稿展示值可能本身不自洽（例：订单总数 892 与分项和 144；工单概览 320/120/180/20 而列表 3 行）。若把“总数=分项和”的契约一致性强加给展示 Mock，会与设计产生额外差异（来源 EC-009）。

## 适用条件

使用 Mock 数据做视觉还原与验收时。

## 处理方式

1. 展示 Mock 保留设计原值，必要时由服务单独提供概览值，与列表示例分离。
2. 内部契约保证类型与适配关系，不要求展示数据在数学上自洽；真实接口阶段再按业务口径处理。
3. 修改 Mock 展示值时，在测试中注明“设计为展示口径依据”，并保留原契约字段。

## 证据

`src/services/adapters/mock/` 的展示数据、对应单测与 `visual-calibration.md`（Mock 对齐记录）。
