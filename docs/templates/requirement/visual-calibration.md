# UI 专项校准表与修复方案

流程来源：`.claude/skills/cdp-acceptance/visual-calibration.md`。本文件是当前需求唯一视觉校准台账。

## 基准执行

| 组件 | 差异 | 状态 | 备注 |
| --- | --- | --- | --- |
| `<component-id>` | `<ratio>` | pending/fixing/pass/blocked | `<note>` |

## 修复方案 R`<n>`（方案先行，交给 subAgent 执行）

- 阶段：pre / post
- 轮次：第 `<n>` 轮（累计上限 12）
- 执行 subAgent：`<agent 标识>`
- 失败分类：`<环境 / 数据 / 实现 / 字体或资源缺失 / 需求冲突>`
- 证据：`<设计预览、实际截图、差异图、bounding box、computed style 路径>`
- 根因假设：`<已验证或 unknown>`

| 组件 | 失败分类 | 根因假设 | 拟改文件 | 验证命令 |
| --- | --- | --- | --- | --- |
| `<component-id>` | `<category>` | `<hypothesis>` | `<files>` | `<command>` |

约束：只用流式布局；只用项目锁定依赖（antd 4.12 / ECharts 5）已核实 API；不改阈值、脚本与断言；字体或资源缺失如实记录，不伪造。

## 轮次记录

| 轮次 | 变更 | 实际差异 | 结果 |
| --- | --- | --- | --- |
| `<n>` | `<change>` | `<ratio>` | pass/fixing/blocked |
