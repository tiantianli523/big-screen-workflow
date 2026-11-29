# 验收标准

## 联调前（Mock）

`<pre-acceptance>`

## 联调后（HTTP）

`<post-acceptance>`

## 特殊组件专项验收

每个特殊组件关联 `special_component_id`、`layer_ids`、`design_asset_ids` 和 `check_types`，覆盖关键子层、资源、字体、整体和必要整页回归。设计证据只读本地归档，不重新访问 MasterGo。

`<special-component-cases>`

## 人工验收

`<manual-acceptance>`

## 截图与 DOM 阈值

`<thresholds>`

## 修复复验上限

初次验收为基准执行，不占修复轮次。pre、post 各自基础 4 轮、自动追加最多 8 轮、累计上限 12 轮修改业务实现后的修复复验，按阶段统一计数；仅稳定测试环境且未改业务实现时不计轮次。第 12 轮仍失败即 blocked，不删除断言或放宽阈值。
