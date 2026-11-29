# 交接说明（新会话继续用）

- 需求：`pam-self-service-screen`（PAM 自助值机大屏）
- 仓库：`D:/work/big-screen-workflow-framework-20261124/big-screen-workflow-framework`
- 分支：`main`；**未提交 Git**
- 当前状态：`awaiting-api`（T15 用户新纠正已完成）；pre 16/16、默认 22 个可见组件 `<3%`、整页 0.03%（536 px）、scene 0.07%（529 px）、hover 气泡 0.00%；`npm run verify` EXIT 0；真实接口 post 未执行
- **用户 2026-11-29 设计纠正（T15，最新，已完成）**：
  1. 气泡弹出位置没有紧跟对应设备：`computeBubblePlacement` 改 above 尖端锚定（tip = kiosk 顶面顶点 `x=kiosk.x+0.641w,y=kiosk.y`，panel 底 = kiosk 顶 y；panel 优先 tip 右侧、不足翻左、两侧不足取大侧并 clamp；上方/底部放不下回退 side 右侧优先/不足翻左/垂直居中 clamp）；新增 `mode` 字段与 `data-mode`。实测 H01 1148.344,333.625 146×94（above/right）、A01 525.203,270.688 145×94（above/right）、C09 1072.688,516.156（above/right）、H10 1253.344,380.625（above/left）、J01 上方不足 → side/right。
  2. 岛名与其背景错位：Mock label offset A(-16.86,5.91)、J/H/C(-11.5,2)；基线标签 A 338.1/234.92、J/H/C 343.46/231.01（R12 设计值统一减 (11.5,2)）；glyph 中心复测残余 A/J/H/C ≈ +1.0/+1.0/+1.6/+2.0px（设计预览减实现，阈值 90），四岛 DOM bbox 与期望差 ≤0.004px。
  - 基线：`design-baseline.png` 1,285,456 bytes、SHA-256 `d56de172dd9dba3970bb6e44de979af10fa796a45e65972fbb737ed7f727a570`；hover H01 146×94/10,257 bytes/SHA `02978b9e…4ad39836`、A01 145×94/11,890 bytes/SHA `225e8100…fcd18336`；hover 视觉 0.00%。
  - 验收：pre 16/16；独立 audit `t15`/`t15-verify` page 0.03%、scene 0.07%、其余 21 个可见组件 0.00%；证据 `artifacts/pam-self-service-screen/t15-after/`、`baseline-audit-t15*/`、`baseline/baseline-report.json`、`pre/results.json`。
  - 轮次：T15 为用户 R12 后新纠正（用户明确要求修复），不占自动修复轮次；不改 3% 阈值、不删断言；未提交 Git。
  - 经验晋升（2026-11-29）：通用结论已写入 `docs/knowledge/`（mastergo-design-analysis §11、visual-acceptance-baseline、component-level-ui-metrics、design-layer-replay、missing-design-fonts、css-modules-data-view、antd-4.12）与 `.claude/skills/mastergo-ui/SKILL.md`“D2C 已知偏差与强制核对”；候选状态已逐条更新。
- **用户 2026-11-29 设计纠正（T14，历史，R12 已完成）**：
  1. 业务操作数据 UI 效果与设计稿有差异（用户澄清是 UI 视觉，不是数据数值）：仪表改两层（标题层 + 背景层）、环 139/142/143 回退设计原型、岛标签回退 2D 设计位置；R11 曾把实现改动同步进基线导致 0% 假通过，已修正（EC-PAM-017/技能 §3.3）。
  2. 环形图环更窄：主环 [76%,93%]、环内刻度 [54%,69%]（24 个，rgba(114,242,255,0.15)），canvas tick 615 px。
  3. 岛名位置 + 气泡自动定位：岛标签 2D `rotate(-32.25deg)`/origin 0 0，四岛 bbox 与设计差 ≤0.004px；气泡 `computeBubblePlacement` 右侧优先/不足翻左/纵向 clamp，H10 左侧、其余右侧，hover 视觉 0.00%；图例四行数值右缘 = card right−4 = 475。
- **用户 2026-11-29 设计纠正（T13，历史）**：
  1. 图表都要用 ECharts，可交互且效果与设计一致。
  2. 中间区域 hover 展示气泡。
  3. 环形图分类数字右对齐。
  4. 业务操作数据底部光圈更大、分内圈外圈。
  5. 多个柱状图柱体为渐变，不是纯色；单系列（登机/航班控制/设备）方向为顶部 #1890FF 不透明 → 底部 rgba(35,99,228,0) 透明（设计 SVG rect 翻转渲染方向）。
  6. 岛名是 3D 旋转立起来的文本，不是平铺。
  - 已记录方案与冲突：`visual-calibration.md` “用户设计纠正（T13）”；已更新 visual-calibration 技能 §3.1 与 EC-PAM-015（标题背景图晚修复的教训）。
  - 用户已确认：**纯 ECharts 可见视觉**（图表视觉基线改为 ECharts 规格渲染；canvas 断言改回 11；基线页允许本地 ECharts 脚本）；**仅 hover 显示气泡**（默认移除 H01/A01，新增 hover 基线与用例）。
  - **R10 已完成（2026-11-29）**：共享 `src/pages/self-service/charts/chart-spec.json`；3 趋势 + 6 设备 + 2 环形改 ECharts Canvas（11 canvas）；全柱渐变；环形图例数值 28px 右对齐；删除 ChartPlot/DOM 柱/网格/轴标签；基线 PNG 重新生成。
  - **R11 已完成（2026-11-29）**：默认无气泡；任意 kiosk hover 按设备几何计算锚点（贴右缘/垂直居中/clamp，H01 1173.672,443.969、A01 550.531,381.016、J05 999.297,323.828、H10 clamp 1363.14）；仪表外圈 140×58（top51，包住碗体底部）、内圈 105×35/85×30；岛标签 3D（perspective+rotateX/rotateZ，origin 底边）；环形图 24 个 ECharts 环内刻度、startAngle 113/padAngle 2；单系列柱渐变顶 #1890FF 不透明→底 rgba(35,99,228,0)。基线 PNG SHA-256 `7b8d1ad30ef261bfbb74305c147967f8664bea3210d736bf997fcfb75ce7c479`（1,379,215 bytes），hover 基线 `hover-bubble-H01/A01.png`。
  - **R12 已完成（2026-11-29，T14，业务轮 12/12）**：仪表拆标题/背景两层并回退设计几何（ring139 125×42.94@27,240.06、142 94.09×28.86、143 72.59×23.50，与设计 ≤0.07px）；岛标签 2D rotate(-32.25deg)/origin 0 0，A offset(-5.36,3.91)，四岛 bbox 差 ≤0.004px；环图主环 [76%,93%]/刻度 [54%,69%]（615 tick px）；图例四行 x=126.578..475、数值自然宽右对齐；气泡 `computeBubblePlacement`（H01/A01/J05/C09/A10 right、H10 left），hover 基线重生成 0.00%；基线 1,285,628 bytes SHA-256 `216e0d44…60ffd`。
  - 业务轮次：12/12（R12 为最后一轮）；后续仅验证性复跑与收尾。

## 用户最新决策（2026-11-29，优先级最高）

1. 去除所有 MANUAL 判断，全部机器判定。
2. 所有组件与整页基准偏差 `<3%`。
3. MasterGo 预览 PNG 与 Chrome 存在跨引擎文字/滤镜栅格差异；改用**同渲染器设计基线**：本地归档 MasterGo HTML/DSL + 资源 + 字体 → 同一 Chrome 渲染 → 归档基线 PNG；实现与基线逐组件/整页全像素 `<3%`。
4. 先逐组件自检修复，全部组件 `<3%` 后才做整页 `<3%`。

## T15 后当前结果（2026-11-29）

- 逐组件：默认 22 个可见组件全部 `<3%`；21 个 0.00%，`terminal-scene` 529 px（0.07%，全部为标签校准后的抗锯齿差异）。H01/A01 默认不渲染，逐组件 audit 跳过。
- 整页：独立 audit page 0.03%（536 px / 1920×1080），`<3%`。
- 场景：独立 audit scene-region 0.07%（529 px），`<3%`；PAM-SC-SCENE-001 标签 bbox 与期望差 ≤0.004px（断言 ±0.5px）。
- hover 气泡：PAM-FLOW-004 通过；H01 1148.344,333.625（146×94，above/right）、A01 525.203,270.688（145×94，above/right）、J05 above/right、C09 1072.688,516.156（above/right）、A10 未在用 above/right、J01 上方不足回退 side/right；H10 1253.344,380.625（above/left，tip+146 超出场景右缘翻转）；PAM-SC-BUBBLE-001 hover 视觉 H01/A01 均 0.00%（0 px）。
- 仪表：显式两层（背景层 125×111；标题层 18.5/8、89×51，value 18.5/31、89×28）；ring139 125×42.94@27,240.06、142 94.09×28.86、143 72.59×23.50，与设计原型差 ≤0.07px；同渲染器 diff 0。
- 岛标签：2D `rotate(-32.25deg)`/origin 0 0；四岛 bbox 与设计原型差 ≤0.004px。
- 环形图：主环 [76%,93%]、刻度 [54%,69%]（24 个，canvas 615 tick px，四色齐全），startAngle 113/padAngle 2；图例四行 x=126.578..475（right=card right−4），数值自然宽 + 右对齐，四行右缘均 475。
- 图表：11 个 ECharts canvas、`data-chart-ready` 11；hover tooltip 可见且含数据；单系列柱渐变顶 #1890FF 不透明→底 rgba(35,99,228,0)。
- 特殊组件：header/gauge/bubble/donut 视觉、几何、资源、字体全部通过；四类字体真实加载；无控制台错误。
- 完整 pre：`npm run test:acceptance:pam:pre` **16/16 passed**（2026-11-29 17:45 T15 后复跑）；`npm run verify` EXIT 0（validate docs/skills、typecheck、单测、build）；独立 audit `t15`/`t15-verify` page 0.03%、scene 0.07%、其余 21 个可见组件 0.00%。
- 业务修复轮次：12/12（旧口径 R1–R6 + 同渲染器基线 R7–R12）；T15 为用户 R12 后新纠正，不占自动修复轮次；后续仅验证性复跑/收尾。
- 未执行：真实接口 post；需求不得进入 `done`。

## 关键约束（不可违反）

- 不伪造 MasterGo/接口/CDP/视觉结果；不删断言、不放宽阈值、不伪造通过。
- 自检+修复轮次：累计上限 12；当前 12/12（R12 为最后一轮）。
- 修复方案先行、subAgent 执行、主流程复核；主流程不直接手改业务源码。
- 不自动提交/推送 Git。
- 前端：CSS Modules；页面/组件不直接依赖 `services/`（contracts 类型除外）；数据在 hooks；纯函数在 `src/utils` 并单测。
- 自服务页图表（3 趋势/6 设备/2 环形）使用 ECharts Canvas，配置唯一来源为 `src/pages/self-service/charts/chart-spec.json`；图表基线与其共享配置（用户确认取舍）。默认 `/` demo 页保留既有 ECharts（不在本需求范围）。

## 基线口径与环境

- 基线源码：`docs/requirements/pam-self-service-screen/assets/baseline/index.html`（70,550 bytes；设计 DOM/SVG + 11 个 ECharts canvas；仅本地 ECharts 脚本，无远程 URL；H01/A01 默认 hidden）。
- 基线 PNG：`assets/baseline/design-baseline.png`（1920×1080，1,285,456 bytes，SHA-256 `d56de172dd9dba3970bb6e44de979af10fa796a45e65972fbb737ed7f727a570`）。
- hover 基线：`assets/baseline/hover-bubble-H01.png`（146×94，10,257 bytes，SHA-256 `02978b9e…4ad39836`，above box 1148.344,333.625）、`hover-bubble-A01.png`（145×94，11,890 bytes，SHA-256 `225e8100…fcd18336`，above box 525.203,270.688），按 `computeBubblePlacement` 尖端锚定算法生成。
- 图表基线：`src/pages/self-service/charts/chart-spec.json` 同时注入基线页与实现；基线与实现共享 ECharts 配置（用户 2026-11-29 确认）。
- 生成：`node scripts/build-design-baseline.mjs`；`node scripts/generate-design-baseline.mjs`（等待 `window.__BASELINE_CHARTS_READY__`）；报告 `artifacts/pam-self-service-screen/baseline/`。
- MasterGo 预览：`assets/previews/page/page-overview.png` 与组件预览仅作设计溯源，不再作为机器 3% 基线。
- 环境：1920×1080、Mock 固定数据、时钟冻结 2022-08-23 09:01:00、Chrome 158 headless CDP 9222、dev server `http://127.0.0.1:8080/?screen=self-service`。
- 静态服务器（基线页/资源）：`node artifacts/_scratch/static-server.cjs . 8090`。

## 已确认的关键事实

- 跨引擎差异：设计 DSL HTML 在 Chrome 渲染后与 MasterGo 预览比对仍有 filter 8.40%、gauge 12.70%、chart 18.21%；同渲染器基线下同一实现可到 0.00%。这是基线口径的依据。
- 页面底色层按 DSL 为 `z-index: 2`（场景 z1 之上）；`screenBase` 从 z0 改 z2 后场景区域差异 10.85%→7.76%。
- section title 归档 SVG 已自带渐变；再给 `<img>` 加 CSS `background-image` 会变粗色条。
- 图表规格（R10/R11）：图表容器 442×81（趋势 left4/top45、设备 left4/top40）；grid 21.75/8/420.25/59.27；y 轴 0..100/interval 25；x 轴 24 类目 + ECharts graphic 13 个时间标签；双系列柱宽 3/间距 2，单系列柱宽 10。渐变：checkin 双系列两端不透明（青 #72F3FF→#A1F6FF、蓝 #2363E4→#1890FF）；boarding/flight-control/device 单系列顶 #1890FF 不透明→底 rgba(35,99,228,0)（设计 SVG rect `matrix(-1,0,0,-1,…)` 翻转渲染方向）。
- 环形图（R12）：24 个环内浅青刻度节点（第二 ECharts pie，radius 54%–69%，rgba(114,242,255,0.15)，padAngle 6）；主环 [76%,93%]、startAngle 113、padAngle 2；数据占比保持 19/27/20/34；canvas 实测刻度 615 像素、四色齐全；图例四行 x=126.578..475（right=card right−4），数值自然宽 + 右对齐，四行右缘均 475。
- 气泡（T15）：默认无；任意 kiosk hover 由 `computeBubblePlacement` 尖端锚定（above：tip = kiosk 顶面顶点 `x=kiosk.x+0.641w,y=kiosk.y`、panel 底 = kiosk 顶 y；panel 优先 tip 右侧、不足翻左、两侧不足取大侧并 clamp；上方/底部放不下回退 side）；H01/A01 保留设计尺寸/镜像/状态但不使用固定坐标；H10 tip+146 超出场景右缘 → above/left；J 岛最上排回退 side；hover 视觉 0.00%。
- 仪表/岛标签（R12 + T15）：仪表显式两层（标题层 18.5/8、89×51，value 18.5/31、89×28；背景层 6 个 SVG），ring139 125×42.94@27,240.06、142 94.09×28.86、143 72.59×23.50（与设计原型 ≤0.07px）；岛标签 2D `rotate(-32.25deg)`/origin 0 0，T15 按设计预览统一减 (11.5,2)（A offset -16.86/+5.91、J/H/C -11.5/+2），四岛 bbox 与期望差 ≤0.004px。
- 值机趋势双系列 44/79；登机/航班控制单系列设计数组；设备单系列设计数组（Mock 数据镜像 spec）；6 张设备卡共用同一 option 模板。
- 基线规则（R12）：基线几何/样式只能来自设计证据（设计原型 computed bbox/style 或预览像素测量），禁止把实现新值复制进基线维持 0%（R11 仪表/标签漂移已修正；EC-PAM-017、技能 §3.3）。
- 设计预览整页缺 TravelSky logo；基线按 DSL/manifest 保留 logo，不删除。
- 设计预览几何与 DSL flex 高度个别不一致（donut 卡 DSL 180 vs 预览 206；趋势卡 136/145 vs 132/141）；基线以预览几何为准、DSL 内部样式为准。

## 证据

- `artifacts/pam-self-service-screen/baseline-audit-t15/`、`baseline-audit-t15-verify/`（T15 后默认态逐组件；22 个可见组件 <3%，page 0.03%，scene 0.07%；两次复跑一致）
- `artifacts/pam-self-service-screen/t15-after/`（`evidence.json`、hover H01/C09/H10 kiosk 区域截图 2x、label-{A,J,H,C}-{design,app}-4x、`hover-ratios.json`、`app-page.png`）
- `artifacts/pam-self-service-screen/baseline-audit-r12/ratios.json`、`baseline-audit-r12-verify/`（R12 历史）
- `artifacts/pam-self-service-screen/pre/results.json`（T15 后 pre 16/16；component-threshold failures=[]；hover H01/A01 0.00%；独立 audit page 0.03%/536 px、scene 0.07%/529 px）
- `artifacts/pam-self-service-screen/pre/test-results/`（逐组件 diff）
- `artifacts/pam-self-service-screen/r11-before/`、`r11-after/`（R11 历史：hover/仪表/岛名 before/after、`evidence.json`、`bar-gradient-evidence.json`、donut canvas probe）
- `artifacts/pam-self-service-screen/r12-before/`、`r12-after/`（R12：仪表/环图/标签/气泡 before/after、`left-panel-compare.json`、`gauge-design-prototype-vs-app-diff.png`、`region-*-diff.png`）
- `artifacts/pam-self-service-screen/baseline/baseline-report.json`、`vs-mastergo.json`
- `artifacts/pam-self-service-screen/r11-verify.log`、`r12-verify.log`（`npm run verify` EXIT 0）
- `docs/requirements/pam-self-service-screen/acceptance/pre-report.md`、`visual-calibration.md`、`progress.md`、`experience-candidates.md`

## 未完成

1. 真实接口地址/字段/鉴权未提供；post 未执行，需求保持 `awaiting-api`，不进入 `done`。
2. post 阶段需接入 HTTP 适配器，执行 `npm run test:acceptance:pam:post`，复核真实数据下的溢出/错位/遮挡/轮询与错误态。
3. pre 已全绿（16/16、verify EXIT 0、独立 audit page 0.03%/scene 0.07%/其余 0.00%）；T15 用户新纠正已完成；如无用户新纠正，不再改业务实现。

## 新会话启动建议

1. 读取 `CLAUDE.md`、`.claude/skills/cdp-acceptance/SKILL.md`、`visual-calibration.md`（同渲染器基线口径）、`progress.md`、本文件。
2. 启动 dev server（8080）与 Chrome CDP 9222；静态服务器 8090 仅基线复现需要。
3. 先跑 `npm run test:acceptance:pam:pre` 确认 16/16；再确认 `PAM-BASE-001`、基线 PNG 与两条 hover 基线存在。
4. 用户提供真实接口后再进入 post；不得猜测 URL/DTO，不得把 pre 结果当作 post 通过。
5. 不自动提交 Git；如需提交，先征得用户明确同意。
