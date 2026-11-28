# 可复用 AI 大屏开发模板设计

- 日期：2026-11-21
- 仓库：`big-screen-workflow`
- 状态：已确认；同日增补核心纯函数 TDD 与测试预言审查约束
- 目标平台：Claude Code

## 1. 背景与目标

当前仓库只有基础 `package.json`。本项目将从零建设一个可复制到其他大屏项目的 AI 开发模板，把需求分析、MasterGo 设计约束、开发规则、进度记录、CDP 验收和经验沉淀放进同一套可审查的工作流。

核心目标：

1. 建立需求、踩坑、开发经验、接口和硬性约束知识库。
2. 提供项目内置技能，不依赖用户机器上的全局 `grilling` 插件。
3. 使用 React 17、webpack 4、TypeScript、ECharts 5、Ant Design 4.12、Day.js 和 Moment 建立可运行工程。
4. 用版本化本地手册和已核实 API 清单降低依赖 API 幻觉。
5. 通过内部数据契约和可切换适配器隔离页面与真实后端接口。
6. 通过 Playwright over CDP 完成联调前和联调后的可复查验收。

## 2. 已确认决策

| 决策项 | 结论 |
| --- | --- |
| 仓库定位 | 可复用开发模板，附带最小可运行大屏工程 |
| 总体架构 | Claude 原生轻量模板，不开发独立工作流引擎 |
| 技能编排 | 一个主流程技能与可独立调用的子技能 |
| 最低需求输入 | MasterGo 设计稿链接和一句话业务目标；PRD、已有接口文档可选 |
| 人工门禁 | 需求基线确认和实施计划确认两道门 |
| 需求归档 | 每个需求独立目录，全局知识库按类型组织 |
| 经验沉淀 | 自动记录候选，经用户确认后晋升到全局知识库 |
| UI 约束格式 | Markdown 与 YAML 并存 |
| 开发语言 | TypeScript |
| 包管理器 | npm，提交 `package-lock.json` |
| ECharts | 5.x |
| 大屏适配 | 固定 1920×1080 设计坐标系，默认双向拉伸铺满全屏，不裁切、不居中留白 |
| 接口策略 | 内部契约先行，Mock/HTTP 适配器可切换，真实接口在适配层接入 |
| 实现方式 | 核心纯函数强制执行 RED-GREEN-REFACTOR；失败先审查测试预言与实现，禁止改预期迎合代码 |
| 日期库 | 新代码优先 Day.js，Moment 只用于兼容场景 |
| 防幻觉机制 | 项目规则、技能检查和校验脚本，不声称绝对杜绝幻觉 |
| 需求拷问 | 项目内置中文 `grill-me`，独立问题可批量提出，依赖问题逐题追问 |
| CDP 驱动 | Playwright 连接本地 Chrome 的 CDP 端口 |
| UI 验收 | 截图视觉差异与 DOM 几何、computed style 双重验证 |
| 验收失败 | 明确实现缺陷在联调前、联调后各自最多自动修复并复验四轮；修复前先出方案并交 subAgent 执行，需求变化则暂停询问 |

## 3. 非目标

- 不开发独立 CLI 状态机或 Web 管理后台。
- 不完整镜像所有第三方库的官方文档。
- 不同时支持 ECharts 4/5 或多种大屏适配策略。
- 不把本地 HTTP 测试服务称为用户真实后端联调。
- 没有真实 MasterGo 设计稿时，不宣称 MasterGo 实机提取已验收。
- 不自动提交或推送 Git 提交；如需提交，必须另行获得用户明确要求。

## 4. 仓库结构

```text
.claude/
  rules/
    dependency-api.md
    data-adapter.md
    tdd.md
    acceptance.md
  skills/
    feature-flow/
      SKILL.md
    grill-me/
      SKILL.md
    mastergo-ui/
      SKILL.md
    acceptance-criteria/
      SKILL.md
    cdp-acceptance/
      SKILL.md
    progress-tracker/
      SKILL.md
    experience-recorder/
      SKILL.md
CLAUDE.md
docs/
  knowledge/
    constraints/
    dependencies/
      react-17.md
      antd-4.12.md
      echarts-5.md
      dayjs.md
      moment.md
      typescript.md
      webpack-4.md
    interfaces/
    practices/
    pitfalls/
  requirements/
    README.md
    <requirement-id>/
      brief.md
      requirements.md
      ui-spec.md
      ui-tokens.yaml
      data-contract.md
      api-adapter.md
      acceptance/
        criteria.md
        cases.yaml
        pre-report.md
        post-report.md
      plan.md
      progress.md
      experience-candidates.md
  superpowers/
    specs/
scripts/
  # 仅承担文档、YAML、状态、索引和验收支持，不成为工作流引擎
src/
  components/
  pages/
  charts/
  services/
    contracts/
    adapters/
      mock/
      http/
  styles/
  utils/
tests/
  unit/
  acceptance/
artifacts/                  # 本地验收截图、差异图、网络日志，默认忽略
.gitignore
.nvmrc
package.json
package-lock.json
```

`CLAUDE.md` 是规则和知识导航入口，不复制所有知识正文。`.claude/rules` 按文件路径加载开发约束。个人配置、凭据和本地验收产物不进入版本控制。

## 5. 主流程

```text
MasterGo 链接＋业务目标
  → 建立需求档案并读取已有资料
  → grill-me 需求拷问
  → mastergo-ui 提取 UI 约束
  → 定义内部数据契约和适配器假设
  → acceptance-criteria 生成两阶段验收标准
  →【确认门 1：需求 / UI / 数据契约 / 验收标准】
  → 拆分实施计划
  →【确认门 2：实施计划】
  → 识别核心纯函数、预设结果及依据 → 写失败单测 → 最小实现 → 重构
  → 查依赖手册并开发，持续更新进度和经验候选
  → cdp-acceptance 联调前验收（Mock）
  → 真实 API 适配器联调
  → cdp-acceptance 联调后验收（真实 API）
  → 类型检查、测试、构建和文档校验
  → 最终报告；经验晋升另行确认
```

规则：

- 两道确认门均不得由主流程自行代替用户确认。
- 设计稿无法证明的交互必须提问；未知内容保持“未决”或“假设”。
- 真实接口不可用时可完成联调前验收，但需求进入 `awaiting-api`，不能记为完整完成。
- 验收标准只能因经确认的需求变化而修改，不能为通过测试而放宽。
- 核心纯函数先写失败单测再实现。测试失败先审查预期设定、测试代码和实现；不得直接修改预期值迎合实现，确属预期错误时保留证据和修改理由，涉及已确认需求必须重新确认。

## 6. 七个项目技能

### 6.1 `feature-flow`

- 接收设计稿链接和业务目标，创建或恢复需求档案。
- 按主流程调用子技能，检查输入、确认门、状态和验收证据。
- 在实施计划确认后组织核心纯函数 TDD：先确定预设结果及依据，再执行 RED-GREEN-REFACTOR，并审查每次失败的原因。
- 可从已有需求档案恢复，不重复覆盖已确认内容。
- 不代替用户批准基线、计划或经验晋升。

### 6.2 `grill-me`

- 完全在项目内实现，不调用全局插件。
- 使用中文逐层拷问目标、用户、内容、交互、状态、接口工作模式、异常和验收标准。
- 互不依赖的问题可每批提出 1～4 个；有依赖关系时逐题追问。
- 每题提供推荐答案和互斥选项，允许多选场景，并始终允许用户自定义回答。
- 区分事实、建议、假设和未决项；未达成共同理解前不得进入实施。

### 6.3 `mastergo-ui`

- 通过已配置的 MasterGo MCP 读取页面、图层、DSL 和可用资源。
- 提取尺寸、字号、字重、行高、颜色、背景、间距、内边距、对齐、层级和资源来源。
- `ui-spec.md` 供人工审阅，`ui-tokens.yaml` 供开发与校验使用。
- 关键值记录 MasterGo 文件、页面/图层标识及来源，保留原始设计像素值。
- 不擅自取整、改色或美化；无法提取的值明确标为未决。

### 6.4 `acceptance-criteria`

- 在开发前把需求、UI 约束和数据契约转成可执行验收项。
- 每项包含 ID、需求引用、适用阶段、前置条件、操作、预期结果和证据要求。
- UI 项定义截图和 DOM 指标阈值；交互项使用稳定定位策略，必要时添加 `data-testid`。
- 联调前覆盖 Mock 下的 UI、基础功能、加载/空/错状态、控制台和意外请求。
- 联调后覆盖真实请求、响应、字段映射、接口失败以及适用的轮询/WebSocket 行为。
- 无法通过 CDP 可靠验证的项目明确标为人工验收，不伪装成自动化通过。

### 6.5 `cdp-acceptance`

- 使用 Playwright `chromium.connectOverCDP` 连接独立本地 Chrome 调试实例。
- 默认只连接用户明确提供的本地 `CDP_ENDPOINT`，不连接外部浏览器或远程服务。
- 执行联调前和联调后验收，保存报告、截图、差异图、控制台与网络证据。
- 为截图固定视口、Mock 数据、时间和动画状态；ECharts 关闭动画后再截图。
- 请求头、Cookie、令牌和业务敏感数据必须脱敏。
- 明确实现缺陷在联调前、联调后各自最多自动修复并复验四轮；初次基准执行不占轮次，按阶段统一计数；每轮先出方案再交 subAgent 执行。需求或接口假设变化时暂停询问；第四轮仍失败则 blocked。
- Chrome、应用或服务不可用时记为“未执行/阻塞”，不能记为通过。

### 6.6 `progress-tracker`

- 在任务开始、完成、阻塞、验收和状态恢复时更新 `progress.md`。
- 记录当前状态、当前任务、下一步、阻塞原因、验收轮次和证据路径。
- 测试未执行时只能记为未执行，不能记为通过。
- 标准状态：`draft`、`baseline-review`、`planning`、`plan-review`、`in-progress`、`pre-acceptance`、`awaiting-api`、`api-integration`、`post-acceptance`、`blocked`、`done`。
- `blocked` 必须保存恢复前状态；`done` 必须有所需验收和构建证据。

### 6.7 `experience-recorder`

- 在报错排查、用户纠偏、API 误用、兼容性处理和验收失败时生成经验候选。
- 候选包含现象、根因、解决方法、适用范围、验证证据和相关需求链接。
- 默认写入当前需求的 `experience-candidates.md`。
- 只有用户确认后才提炼到 `docs/knowledge/practices`、`pitfalls` 或对应依赖手册。

## 7. 数据契约与适配器

页面组件只依赖 `src/services/contracts` 中定义的内部 TypeScript 类型和操作接口。

- `adapters/mock`：使用显式标记的本地假设数据，实现同一内部契约，支持延迟和加载/空/错场景。
- `adapters/http`：真实接口确定后负责 URL、参数、认证接入、后端 DTO 与内部模型转换、错误规范化。
- 通过公开环境配置选择 `mock` 或 `http`，页面组件不直接读取后端 DTO，也不直接拼接接口 URL。
- `data-contract.md` 描述页面稳定需要的数据和行为；`api-adapter.md` 记录本地假设、真实接口来源、字段映射和联调结果。
- 若真实接口无法满足内部契约，先尝试适配层解决；必须改变页面行为时退回需求确认。
- 未提供的 URL、字段、轮询、WebSocket、错误码和鉴权行为不得写成事实。

## 8. 工程与 UI 约束

- React 固定 `17.0.2`，webpack 固定 `4.47.0`，Ant Design 使用 `4.12.x`，ECharts 使用 `5.x`。
- 其余依赖由 `package-lock.json` 固定实际安装版本。
- Node 基线使用 22，写入 `.nvmrc` 和 `engines`；构建验证必须记录实际 Node 版本。
- 大屏设计坐标固定为 1920×1080，默认使用 `scaleX=viewportWidth/1920`、`scaleY=viewportHeight/1080` 双向拉伸铺满全屏，不保持宽高比、不裁切、不居中留白。
- ECharts 按需注册组件，实例在卸载时释放，尺寸变化时按项目规则处理。
- 新代码使用 Day.js；Moment 用于既有代码和 Ant Design 4.12 默认日期组件等兼容场景。
- Ant Design 4.12 日期组件所需 Moment 值不得直接替换为 Day.js 对象，除非另行配置并验证对应日期适配方案。

### 8.1 核心纯函数 TDD

1. 在 `plan.md` 列出核心纯函数、输入、输出、边界、异常和每个预设结果的依据；预设结果必须来自已确认需求、设计约束、数据契约或可推导规则。
2. RED：一次写一个行为的单测，运行并确认它因功能缺失而失败，而不是因拼写或测试环境错误失败。
3. GREEN：只写满足当前行为的最小实现，运行当前测试和完整单测。
4. REFACTOR：测试通过后清理重复和命名，不改变行为，再次运行完整单测。
5. 测试失败先分类为“预期设定错误”“测试代码错误”或“实现错误”。实现错误只改实现；测试代码错误修正测试执行方式但不改业务预期。
6. 禁止为通过测试直接修改预期值、删除断言或放宽已确认标准。确有证据证明预期设定错误时，先记录原预期、新预期、证据和理由；涉及已确认需求时重新获得用户确认后再修改。

## 9. 依赖手册与规则

每个依赖手册必须包含：

1. 适用版本和官方来源。
2. 已核实的导入路径和 API 签名。
3. 常用、可运行配方。
4. 错误写法和版本陷阱。
5. 与当前技术栈有关的最佳实践。

开发规则：

- 使用依赖 API 前先查对应版本手册和已核实 API 清单。
- 未收录 API 必须查对应版本的官方资料或安装包类型定义，核实后先补手册再使用。
- 无法核实时必须向用户说明，不得凭记忆编造。
- 项目规则是行为约束，脚本负责可确定结构校验；两者不能提供“零幻觉”的数学保证。

## 10. 验收数据与证据

`acceptance/criteria.md` 供审阅，`cases.yaml` 保存结构化验收项，并据此维护可执行的 Playwright 验收测试。

- 联调前报告：`pre-report.md`。
- 联调后报告：`post-report.md`。
- 大体积或敏感原始产物保存在 `artifacts/<requirement-id>/`，默认不提交。
- 报告记录每项结果、实际值、阈值、失败原因、修复轮次和证据路径。
- 截图比较与 DOM 几何/computed style 必须结合使用，不能仅凭一张截图判定全部 UI 通过。

## 11. 异常处理

| 异常 | 处理方式 |
| --- | --- |
| MasterGo 无权限、节点无效、数据缺失 | 暂停对应提取，列出缺失项并询问，不编造 UI 约束 |
| 数据契约与真实接口冲突 | 优先在适配层转换；页面行为变化时退回需求确认 |
| 文档 YAML、状态或索引校验失败 | 阻止进入下一阶段 |
| Chrome/CDP、应用或 Mock 不可用 | 验收记为未执行或阻塞 |
| UI/网络/控制台验收失败 | 保留证据，按每阶段四轮上限修复复验或标记阻塞 |
| 单测失败 | 先审查预期设定、测试代码与实现；禁止直接改预期迎合实现，预期变更保留证据和理由 |
| 需求或接口假设变化 | 暂停并提问，不自动修改已确认事实 |
| 测试未运行 | 明确报告未运行，不作成功声明 |

## 12. 模板自身验证

1. 校验七个技能的 `SKILL.md`、项目规则、文档链接和模板文件。
2. 单元测试缩放计算、Mock/HTTP 适配器、进度状态和文档校验脚本。
3. 实际执行类型检查、单元测试、生产构建和知识库校验。
4. 用最小示例页面执行 Mock 联调前 CDP 验收。
5. 用本地 HTTP 测试服务验证适配器切换和联调后流程，但明确其不是用户真实后端。
6. 没有真实 MasterGo 设计稿时，只验证技能结构和模拟数据流程，并标记真实设计稿提取未验收。
7. 所有验证报告区分通过、失败、未执行和不适用。

## 13. 实施阶段

### 阶段一：治理与知识库

建立目录、规则、知识模板、文档 schema、状态约束和校验脚本。

### 阶段二：项目技能

实现七个技能及需求、UI、数据契约、验收、进度和经验模板。

### 阶段三：前端工程与依赖手册

建立 React + TypeScript 工程、大屏缩放、内部数据契约、Mock/HTTP 适配器和版本化依赖手册。

### 阶段四：端到端验证

加入最小示例需求和页面，执行两阶段 CDP 流程、构建与文档校验，编写使用说明并如实记录未覆盖的真实环境验证。
