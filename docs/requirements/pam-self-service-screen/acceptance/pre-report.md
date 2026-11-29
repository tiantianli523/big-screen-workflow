# 联调前验收报告

- 状态：自动化通过（16/16）；默认 22 个可见组件与整页 `<3%`，hover 气泡视觉 0.00%（同渲染器设计基线；图表层为共享 ECharts 规格基线；全机器判定，无 manual）；T15 气泡尖端锚定与岛名对齐已完成
- 阶段：pre（Mock）
- 需求：`pam-self-service-screen`
- 时间：2026-11-29（R12 后，T15 用户新纠正完成）
- 环境：Node 22.20.0；Chrome 158.0.8127.38 headless（CDP `http://127.0.0.1:9222`）；webpack dev server `127.0.0.1:8080`；视口 1920×1080；Mock 适配器；时钟冻结为 2022-08-23 09:01:00；基线与实现使用同一 Chrome/字体/视口渲染。

## 验收口径（用户 2026-11-29 确认）

- 整页、全部组件、全部特殊组件均按像素差异比 `<3%` 机器断言；场景按整场景总差 `<3%`；文字/图表/AntD 不再 manual。
- 基线为**同渲染器设计基线**：用本地归档的 MasterGo HTML/DSL、资源和字体构建静态基线页，在同一 Chrome 渲染并归档 `assets/baseline/design-baseline.png`。MasterGo 预览 PNG 继续归档，仅作设计溯源，不作为机器 3% 基线。
- 图表层（用户 2026-11-29 决策）：3 趋势 + 6 设备 + 2 环形均由 ECharts Canvas 绘制并共用 `src/pages/self-service/charts/chart-spec.json`；图表视觉基线为 ECharts 设计规格渲染，其余组件仍为设计 DOM 基线。该层基线独立性降低已由用户确认。
- 阈值保持 3%；未删除断言、未放宽阈值、未伪造结果。
- 自检+修复轮次：B1/B2 基线构建不占业务轮次；R7–R12 为业务实现轮次；旧口径 R1–R6 仍计入，累计 12/12（R12 为最后一轮）。T15 为用户 R12 后新纠正（用户明确要求修复），按用户决策执行并如实记录，不占用自动修复轮次口径，不改 3% 阈值、不删断言。

## 基线归档

| 项 | 值 |
| --- | --- |
| 基线页 | `assets/baseline/index.html`（设计 DOM/SVG + 11 个 ECharts canvas；仅本地 ECharts 脚本，无远程 URL；H01/A01 默认 hidden） |
| 基线 PNG | `assets/baseline/design-baseline.png`（1920×1080，1,285,456 bytes，SHA-256 `d56de172dd9dba3970bb6e44de979af10fa796a45e65972fbb737ed7f727a570`；T15 标签校准后重建） |
| hover 基线 | `assets/baseline/hover-bubble-H01.png`（146×94，10,257 bytes，SHA-256 `02978b9e…4ad39836`，above box 1148.344,333.625）、`hover-bubble-A01.png`（145×94，11,890 bytes，SHA-256 `225e8100…fcd18336`，above box 525.203,270.688） |
| 生成 | `node scripts/build-design-baseline.mjs`；`node scripts/generate-design-baseline.mjs`（等待 `window.__BASELINE_CHARTS_READY__`） |
| 复现证据 | `artifacts/pam-self-service-screen/baseline/baseline-report.json`（40 组件框、101 图片、2 本地脚本、11 canvas/实例、四类字体、0 console error） |
| 与 MasterGo 预览 | `artifacts/pam-self-service-screen/baseline/vs-mastergo.json`（仅溯源记录，不作通过口径） |

## 结果汇总

- 自动化：`npm run test:acceptance:pam:pre` **16/16 passed**（约 70s；T15 全部改动后复跑，2026-11-29 17:45）。
- `PAM-VIS-001` 整页：独立 audit `baseline-audit-t15` page 0.03%（536 px / 1920×1080），`<3%`；pre 用例通过。
- `PAM-VIS-002` 逐组件：默认 22 个可见组件全部输出 ratio；`component-threshold.failures=[]`。21 个 0.00%；`terminal-scene` 529 px（0.07%，全部为移动后岛标签抗锯齿）。H01/A01 默认不渲染，逐组件 audit 跳过。
- `PAM-SC-SCENE-001` 整场景：独立 audit scene-region 0.07%（529 px，T15 标签位置校准后的抗锯齿差异），`<3%`；四岛标签 bbox 与期望（设计原型 bbox + (-11.5,+2)）一致（max 0.004px，断言 ±0.5px）。
- `PAM-SC-BUBBLE-001` hover：H01 1148.344,333.625 146×94（above/right/pointer-left）、A01 525.203,270.688 145×94（above/right/pointer-left）、H10 1253.344,380.625（above/left/pointer-right，tip+146 超出场景右缘触发翻左）；C09 1072.688,516.156（above/right）；J01 上方空间不足 → side/right 垂直居中；视觉 0.00%（0 px）；`data-mode`/`data-side`/`data-pointer-side` 与断言一致。
- `PAM-SC-GAUGE-001`：显式两层（背景层 125×111、标题层 18.5/8、89×51、value 18.5/31、89×28）；ring139 125×42.94@27,240.06、ring142 94.09×28.86、ring143 72.59×23.50，与设计原型差 ≤0.07px；同渲染器仪表全像素 diff 0。
- `PAM-SC-DONUT-001`：主环 `[76%,93%]`、刻度 `[54%,69%]`（24 个，canvas tick 615 px，四色齐全）；图例四行 `x=126.578..475`（相对卡 99.578、right=475=card right−4），数值 `text-align:right` 且四行右缘均为 475（±0.5px）。
- 特殊组件 `PAM-SC-HEADER-001`、`PAM-SC-GAUGE-001`、`PAM-SC-BUBBLE-001`、`PAM-SC-DONUT-001`：视觉/几何/computed-style/资源/字体全部通过。
- `PAM-UI-001/002`、`PAM-FLOW-001/002/003/004`、`PAM-POLL-001`、`PAM-FONT-001`、`PAM-BASE-001` 全部通过。
- 控制台/pageerror：无；Mock 模式无 `/api/` 或跨域意外请求。
- 字体：Open Sans、Chakra Petch、MiSans、Alimama ShuHeiTi 四类 `document.fonts.check=true`，标题真实使用 Alimama。
- 图表（R10/R11）：自服务页 9 张柱图 + 2 张环形图均为 ECharts Canvas，共 11 canvas、11 个 `data-chart-ready`；hover tooltip 可见且含数据；双系列两端不透明、单系列顶 #1890FF→底 transparent；环形图例数值改为**自然宽 + 右对齐**（不再固定 28px，修复长名称行溢出）。

## 修复轮次与证据

| 轮次 | 内容 | 结果 | 证据 |
| --- | --- | --- | --- |
| B1（不占业务轮） | 构建同渲染器设计基线页/PNG/生成脚本 | 基线 40 框、103 图、四类字体通过 | `assets/baseline/`、`artifacts/.../baseline/` |
| R7 | header/filter/区块标题/online/table/bubble；Alimama；page-base z2 | 目标组件 0.00–0.48%；scene 2.62% | `artifacts/.../baseline-audit-r7-*` |
| R8 | 3 趋势图 + 6 设备卡改设计 DOM/SVG；登机/航班单系列；左面板绝对定位 | 9 图表 0.00–0.06%；device-panel 0.00%；page 0.75% | `artifacts/.../baseline-audit-r8*` |
| R9 | 环形图改归档弧段 SVG + 设计图例；移除自服务 ECharts | 全部 24 组件 0.00%（left-panel 0.0016%）；page 0.03% | `artifacts/.../baseline-audit-r9*` |
| B2a（不占业务轮） | 图表基线改共享 `chart-spec.json` 的 ECharts 规格渲染；图例数值 28px 右对齐 | 基线 11 canvas、2 本地脚本、0 远程 URL；101 图片 | `assets/baseline/`、`artifacts/.../baseline/baseline-report.json` |
| R10 | 3 趋势 + 6 设备 + 2 环形改 ECharts Canvas；全柱渐变；删除 DOM 图表 | 9 图表 0.00%；donut 0.00%；left-panel 0.00%；page 0.03%；canvas 11/tooltip 通过 | `artifacts/.../baseline-audit-r10*` |
| R11 | hover 气泡（计算锚点/相邻/clamp）、仪表外圈 140×58、3D 岛名、环形 24 刻度/startAngle 113/padAngle 2、单系列渐变方向 | 默认 22 可见组件 <3%、page 0.0206%、scene 0.0544%、hover 0.00%、donut 592 tick px、pre 16/16 | `artifacts/.../baseline-audit-r11*`、`r11-*` |
| R12 | T14：仪表两层 + 环 139/142/143 回退设计、岛标签 2D 位置、环图主环 [76%,93%]/刻度 [54%,69%]、图例右对齐、气泡 `computeBubblePlacement` 自动选边 | 22 可见组件 <3%（20 个 0.00%，left-panel 7px、scene 93px）；page 0.00%（100px）；gauge/标签 bbox ≤0.07px；donut tick 615px；hover 0.00%；pre 16/16；verify EXIT 0（99 单测） | `artifacts/.../baseline-audit-r12*`、`r12-before/`、`r12-after/`、`r12-verify.log` |
| T15（用户新纠正，不占自动修复轮次） | 气泡尖端锚定（above + side 回退）与岛名按设计预览校准；基线/hover 基线重建 | H01/A01 above+right、H10 above+left、J01 side 回退；hover 0.00%；标签 bbox ≤0.004px；page 0.03%（536px）、scene 0.07%（529px）、其余 21 个可见组件 0.00%；pre 16/16；verify EXIT 0 | `artifacts/.../baseline-audit-t15*`、`t15-after/` |

- 旧口径 R1–R6 的历史记录保留在 `visual-calibration.md`，其结论（MasterGo PNG 下的 manual/非文字 2.79%）已被同渲染器基线口径替代。
- 主流程独立复跑：`baseline-audit-r7-verify2`、`r8-verify`、`r9-verify`、`r12-verify` 与完整 pre 套件，结果与 subAgent 报告一致（r12-verify：page 0.00%、scene 0.01%、24 组件全部 0.00%）。
- R12 基线口径修正：R11 曾把仪表环/岛标签的实现改动同步进基线，导致 0% 假通过（EC-PAM-017）；R12 已把实现与基线一起回退到设计原型几何，并以设计原型 computed bbox 为证据（ring139 125×42.94@27,240.06 等）。

## 证据

- `artifacts/pam-self-service-screen/pre/results.json`（16/16，含 page-ratio/component-ratios/scene-ratio/hover/donut 附件）
- `artifacts/pam-self-service-screen/pre/test-results/`（逐组件 diff）
- `artifacts/pam-self-service-screen/baseline/baseline-report.json`、`vs-mastergo.json`
- `artifacts/pam-self-service-screen/baseline-audit-r11/ratios.json`、`page-actual.png`、逐组件 diff
- `artifacts/pam-self-service-screen/baseline-audit-r12/ratios.json`、`baseline-audit-r12-verify/`（主流程独立复跑：page 0.00%、scene 0.01%、24 组件 0.00%）
- `artifacts/pam-self-service-screen/baseline-audit-t15/`、`baseline-audit-t15-verify/`（T15：page 0.03%/scene 0.07%，其余 21 个可见组件 0.00%；两次复跑一致）
- `artifacts/pam-self-service-screen/t15-after/`（`evidence.json`、`hover-H01/C09/H10-kiosk-region(-2x).png`、`label-{A,J,H,C}-{design,app}-4x.png`、`hover-ratios.json`、`app-page.png`）
- `artifacts/pam-self-service-screen/r11-before/`、`r11-after/`（before/after 截图、`evidence.json`、`bar-gradient-evidence.json`）
- `artifacts/pam-self-service-screen/r12-before/`、`r12-after/`（仪表/环图/标签/气泡 before/after；`left-panel-compare.json`、`gauge-design-prototype-vs-app-diff.png`、`region-*-diff.png`）
- `artifacts/pam-self-service-screen/r11-verify.log`、`r12-verify.log`（`npm run verify` EXIT 0）
- `docs/requirements/pam-self-service-screen/visual-calibration.md`
- `npm run verify` 组成部分：validate:docs、validate:skills、typecheck、101 单测、build 均通过（体积警告非失败；日志 `artifacts/pam-self-service-screen/t15-verify.log`）

## 限制与未执行

- 真实接口未提供，联调后（post）验收未执行；需求状态保持 `awaiting-api`，不进入 `done`。
- 基线为本地归档 MasterGo HTML/DSL 在 Chrome 中的渲染；其与 MasterGo 预览 PNG 的跨引擎差异已记录在 `baseline/README.md` 与 `vs-mastergo.json`，不作为实现缺陷。
- 图表层基线与实现共享 `chart-spec.json` 的 ECharts 配置，不是独立设计 DOM 渲染；用户 2026-11-29 已确认该取舍。其余组件仍为设计 DOM/SVG 基线。
- R12 已完成（业务轮 12/12）：仪表两层 + 设计几何回退、岛标签 2D 位置、环图环宽、图例右对齐、气泡自动选边；pre 16/16、verify EXIT 0、独立 audit 全部 0.00/0.01%。
- T15 已完成（用户新纠正，不占自动修复轮次）：气泡改 above 尖端锚定（tip = kiosk 顶面顶点、panel 底 = kiosk 顶；上方不足回退 side），岛标签按设计预览校准；pre 16/16、verify EXIT 0、独立 audit page 0.03%/scene 0.07%/其余 0.00%。基线/hover 基线已重建并更新 SHA。
- 跨渲染器差异（仅记录、不作为缺陷、不按预览改字体栈）：MasterGo 预览的仪表文字宽度（86 vs 设计原型/实现 64）与环亮部宽度（scaled 89 vs 设计原型 65）来自 MasterGo 的字体回退/SVG 滤镜栅格；同渲染器设计原型与实现一致（仪表全像素 diff 0）。T15 标签 glyph 中心复测在设计预览模糊/字体宽度差异下残余 A/J/H/C ≈ +1.0/+1.0/+1.6/+2.0px（设计预览减实现，阈值 90；阈值 110 时 C≈2.4px），属跨渲染器测量不确定度，未再逐岛移动以保持 J/H/C 设计同锚点。
- 默认 `/` demo 页保留既有 ECharts 折线图（不在本需求范围）；自服务页图表使用 ECharts Canvas。
