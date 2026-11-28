# UI 约束

## 设计来源

`<mastergo-source>`

## 区块与尺寸

`<layout>`

## 字体、颜色、间距与背景

`<visual-constraints>`

## 本地设计资料

- 清单：`assets/manifest.yaml`
- 整页截图：`assets/previews/page/`
- 全部组件截图：`assets/previews/components/`
- 特殊组件及子层截图：`assets/previews/special/`
- 图标、背景、装饰和字体：`assets/resources/`

首次提取完整归档后，设计、编码、验收和校准只读本地文件，不重复拉取 MasterGo。缺失或损坏时记录阻塞；用户明确要求刷新时才重新提取。

## 特殊组件判定

特殊背景/线框、特殊字体/文字效果、复合视觉层级、特殊缩放、独立锚点或明确动态内容风险，满足任一条件即纳入；无法确定时标记待判定并在确认门 1 确认。

## 特殊组件详细卡片

### `<special-component-id>`：`<name>`

- 源组件/节点：`<component-id>` / `<source-layer-id>`
- 触发原因：`<triggers>`
- 本地预览：`<component-and-sublayer-preview-assets>`
- 子层拆解：`<layer-geometry-z-index-visibility>`
- 资源约束：`<asset-path-format-transparency-crop-tile-stretch>`
- 字体约束：`<font-file-weight-size-line-height-letter-spacing-effects-fallback-impact>`
- 实现契约：`<dom-css-svg-image-anchor-scaling-states-forbidden-simplifications>`
- 验收映射：`<acceptance-case-ids-and-required-checks>`
- 事实/计算/假设/未决：`<evidence-classification-and-open-items>`

关键截图、资源或详细卡片不完整时，对应组件不得进入编码。

## 人工确认项

`<manual-confirmations>`
