---
name: progress-tracker
description: 在需求任务开始、完成、阻塞、验收和恢复时更新 progress.md，维护合法状态、下一步与证据。
---

# Progress Tracker

## 工作流程

1. 读取当前档案，状态只能使用 draft、baseline-review、planning、plan-review、in-progress、pre-acceptance、awaiting-api、api-integration、post-acceptance、blocked、done。
2. frontmatter 始终包含 requirement_id、status、current_task、next_action、updated_at；blocked 另存 resume_status。
3. 任务记录写任务 ID、状态、实际变更和验证命令；特殊组件任务另记本地截图、资源和详细卡片是否完整。
4. 验收记录分别保存 pre/post 基准执行结果、实现修复轮次（0～4）、每轮修复方案与执行 subAgent、环境稳定操作、结果与证据路径。轮次按阶段统一计数，不因组件或重开任务清零。
5. 自检环节达到基础轮次上限仍 blocked 时自动追加最多 8 轮（累计上限 12 轮）并记录；最终仍失败写 blocked，列出未通过组件/子层、差异、根因、全部轮次证据与经验候选。测试未执行写“未执行”，环境不可用写“阻塞”，不得写“通过”。真实接口未验收不得进入 done。
6. 更新需求索引和 `npm run validate:docs`；不伪造时间、命令输出或用户确认。
