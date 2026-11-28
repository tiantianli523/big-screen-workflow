# Big Screen Workflow

可复用的 Claude Code 大屏开发模板，包含七个项目技能、需求知识库、React 17 + webpack 4 + TypeScript 工程、Mock/HTTP 数据适配层和两阶段 CDP 验收。

先读 `CLAUDE.md`、`docs/knowledge/constraints/project.md` 和 `docs/superpowers/specs/2026-11-21-ai-development-template-design.md`。

## 环境与启动

要求 Node 22、npm。验收另需本地 Chrome CDP；真实需求还需可用的 MasterGo MCP。

```bash
npm install
npm run dev
```

打开 `http://127.0.0.1:8080`。默认使用 Mock；`?mockScenario=empty` 和 `?mockScenario=error` 分别验证空态与错误态。

## 新需求与独立技能

在 Claude Code 输入 `/feature-flow <MasterGo链接> <业务目标>`。流程在需求基线和实施计划两处等待确认，不自动提交 Git。

可独立使用 `/grill-me`、`/mastergo-ui`、`/acceptance-criteria`、`/progress-tracker`、`/experience-recorder`、`/cdp-acceptance`。

核心纯函数必须先记录输入、输出、边界和预设结果依据，再执行 RED-GREEN-REFACTOR。测试失败先审查预期设定、测试代码和实现，禁止修改预期迎合实现。

## 非浏览器验证

```bash
npm run verify
```

依次执行需求文档、七技能、TypeScript、单元测试和生产构建校验。

## CDP 验收

使用独立用户目录启动 Chrome，并开启 9222 调试端口。macOS 示例：

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --remote-debugging-address=127.0.0.1 \
  --remote-debugging-port=9222 \
  --user-data-dir="$PWD/artifacts/chrome-profile" about:blank
```

联调前：终端 1 运行 `npm run dev`，终端 2 运行 `npm run test:acceptance:pre`。

联调后流程分别在三个终端运行：

```bash
# 终端 1：HTTP 模式应用
npm run dev:http
```

```bash
# 终端 2：本地 DTO fixture
node scripts/fixtures/http-server.mjs
```

```bash
# 终端 3：CDP 联调后测试
npm run test:acceptance:post
```

脚本默认 `CDP_ENDPOINT=http://127.0.0.1:9222`，并为 localhost 设置代理绕过。截图基线位于 `tests/acceptance/*-snapshots`；运行证据输出到 `artifacts/demo/`。

本地 HTTP fixture 不是用户真实后端。真实 MasterGo 与真实后端只有实际执行并留存证据后才能标记通过。
