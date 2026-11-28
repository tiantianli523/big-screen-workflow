# AI 大屏开发模板实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 建成一个可复用的 Claude Code 大屏开发模板，包含知识库、七个项目技能、React 17 + webpack 4 + TypeScript 工程、数据适配层、版本化依赖手册和两阶段 CDP 验收。

**Architecture:** 使用 `CLAUDE.md`、`.claude/rules` 和 `.claude/skills` 驱动工作流，Markdown/YAML 保存可审查资料，少量 TypeScript 脚本校验结构。页面只依赖内部数据契约，Mock 与 HTTP 适配器可切换；Playwright 连接本地 Chrome CDP，分别执行 Mock 和 HTTP 验收。

**Tech Stack:** Node 22、npm、TypeScript 5、React 17.0.2、webpack 4.47.0、Ant Design 4.12.3、ECharts 5.6.0、Day.js、Moment、Playwright 1、Node test runner、YAML。

**设计依据:** `docs/superpowers/specs/2026-11-21-ai-development-template-design.md`

**Git 约束:** 下列提交命令仅作为检查点。只有用户明确要求提交时才执行；提交信息末尾必须保留 `Co-Authored-By: Kimi`，否则跳过提交并继续报告文件变更。

**TDD 质量门:** 核心纯函数在编码前把输入、输出、边界、预设结果及依据写入当前需求 `plan.md`。每个 RED 步骤必须看到测试因功能缺失而失败；GREEN 只写最小实现；REFACTOR 保持测试绿色。任何失败先分类为预期设定错误、测试代码错误或实现错误。禁止为通过测试修改预期值、删除断言或放宽标准；确有证据证明预期错误时，先记录原值、新值、证据和理由，涉及已确认需求必须重新获得用户确认。

---

## 文件职责图

```text
.claude/
  rules/                         # 按源码路径加载的 API、适配器、验收规则
  skills/                        # 七个可独立调用的项目技能
scripts/
  lib/requirement-schema.ts      # 纯函数：需求、进度、UI、验收结构校验
  lib/requirement-files.ts       # 文件系统扫描与索引校验
  lib/markdown-links.ts          # Markdown 相对链接校验
  lib/skill-files.ts             # 技能目录与 frontmatter 校验
  validate-docs.ts               # 文档校验 CLI
  validate-skills.ts             # 技能校验 CLI
  fixtures/http-server.mjs       # 联调后流程的本地 HTTP DTO 服务
src/
  utils/scale.ts                 # 纯缩放计算
  components/ScaleStage.tsx      # 1920×1080 缩放容器
  services/contracts/dashboard.ts# 页面稳定依赖的数据契约
  services/adapters/mock/        # 本地场景 Mock 实现
  services/adapters/http/        # DTO 转换与真实 HTTP 实现
  services/dashboard.ts          # 根据构建环境选择适配器
  charts/TrendChart.tsx          # 按需注册的 ECharts 折线图
  pages/DashboardPage.tsx        # 示例页面及加载/错误状态
  config.ts                      # webpack 注入的构建配置声明
  App.tsx / index.tsx            # 应用入口
tests/
  scripts/                       # 校验器单元及临时目录集成测试
  unit/                          # 缩放与适配器测试
  acceptance/                    # CDP fixture、联调前/后 Playwright 测试
docs/
  templates/requirement/         # 新需求复制模板
  requirements/demo/             # 可运行示例需求档案
  knowledge/                     # 硬约束、依赖手册、接口、经验、踩坑
playwright.config.ts             # 按阶段选择测试并输出可复查报告
webpack.config.js                # webpack 4 构建与环境注入
```

---

### Task 1: 初始化 npm、Node 与测试工具链

**Files:**
- Modify: `package.json`
- Create: `.nvmrc`
- Create: `.gitignore`
- Create: `tsconfig.json`
- Create: `tests/unit/toolchain.test.ts`
- Create: `src/utils/toolchain.ts`

- [ ] **Step 1: 写入完整项目配置**

`.nvmrc`：

```text
22
```

`.gitignore`：

```gitignore
node_modules/
dist/
artifacts/
test-results/
playwright-report/
.env
.env.local
.claude/settings.local.json
CLAUDE.local.md
.DS_Store
*.log
```

`package.json`：

```json
{
  "name": "big-screen-workflow",
  "version": "1.0.0",
  "private": true,
  "description": "Reusable Claude Code workflow and React big-screen template",
  "license": "ISC",
  "engines": { "node": ">=22 <23" },
  "scripts": {
    "dev": "webpack serve --mode development",
    "dev:http": "cross-env APP_API_MODE=http APP_API_BASE_URL=http://127.0.0.1:3100 webpack serve --mode development",
    "build": "webpack --mode production",
    "typecheck": "tsc --noEmit",
    "test": "tsx --test tests/scripts/*.test.ts tests/unit/*.test.ts",
    "validate:docs": "tsx scripts/validate-docs.ts",
    "validate:skills": "tsx scripts/validate-skills.ts",
    "test:acceptance:pre": "cross-env ACCEPTANCE_PHASE=pre REQUIREMENT_ID=demo playwright test",
    "test:acceptance:post": "cross-env ACCEPTANCE_PHASE=post REQUIREMENT_ID=demo playwright test",
    "verify": "npm run validate:docs && npm run validate:skills && npm run typecheck && npm test && npm run build"
  },
  "dependencies": {
    "antd": "4.12.3",
    "dayjs": "1.11.13",
    "echarts": "5.6.0",
    "moment": "2.30.1",
    "react": "17.0.2",
    "react-dom": "17.0.2"
  },
  "devDependencies": {
    "@babel/core": "7.26.0",
    "@babel/preset-env": "7.26.0",
    "@babel/preset-react": "7.25.9",
    "@babel/preset-typescript": "7.26.0",
    "@playwright/test": "1.56.1",
    "@types/node": "22.10.2",
    "@types/react": "17.0.83",
    "@types/react-dom": "17.0.25",
    "babel-loader": "8.4.1",
    "cross-env": "7.0.3",
    "css-loader": "5.2.7",
    "fork-ts-checker-webpack-plugin": "6.5.3",
    "html-webpack-plugin": "4.5.2",
    "style-loader": "2.0.0",
    "tsx": "4.19.2",
    "typescript": "5.9.3",
    "webpack": "4.47.0",
    "webpack-cli": "4.10.0",
    "webpack-dev-middleware": "5.2.1",
    "webpack-dev-server": "4.5.0",
    "yaml": "2.6.1"
  }
}
```

`tsconfig.json`：

```json
{
  "compilerOptions": {
    "target": "ES2019",
    "lib": ["ES2020", "DOM"],
    "module": "ESNext",
    "moduleResolution": "Node",
    "jsx": "react",
    "strict": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "resolveJsonModule": true,
    "skipLibCheck": true,
    "noEmit": true,
    "types": ["node"]
  },
  "include": ["src", "scripts", "tests", "playwright.config.ts"]
}
```

- [ ] **Step 2: 先写预期固定、因功能缺失而失败的测试**

`tests/unit/toolchain.test.ts`：

```ts
import assert from 'node:assert/strict';
import test from 'node:test';
import { toolchainStatus } from '../../src/utils/toolchain';

test('template test runner executes TypeScript', () => {
  assert.equal(toolchainStatus(), 'ready');
});
```

- [ ] **Step 3: 安装并确认测试因实现不存在而失败**

Run:

```bash
npm install
npm test
```

Expected: 安装生成 `package-lock.json`；测试 FAIL，原因是 `toolchain.ts` 尚不存在，而不是预设结果错误。若 Node 不是 22，先切换 `.nvmrc` 指定版本；若只能使用其他 Node 版本，必须在最终报告明确记录，不能声称 Node 22 已验证。

- [ ] **Step 4: 最小实现并确认通过**

`src/utils/toolchain.ts`：

```ts
export function toolchainStatus(): 'ready' {
  return 'ready';
}
```

Run: `npm test`
Expected: 1 个测试 PASS，不修改 Step 2 的预设结果。

- [ ] **Step 5: 按需提交检查点**

```bash
git add package.json package-lock.json .nvmrc .gitignore tsconfig.json tests/unit/toolchain.test.ts src/utils/toolchain.ts
git commit -m "chore: initialize template toolchain" -m "Co-Authored-By: Kimi"
```

---

### Task 2: 用纯函数校验需求、进度、UI 与验收结构

**Files:**
- Create: `scripts/lib/requirement-schema.ts`
- Create: `tests/scripts/requirement-schema.test.ts`

- [ ] **Step 1: 写失败测试，覆盖合法资料和三类关键错误**

`tests/scripts/requirement-schema.test.ts`：

```ts
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALLOWED_STATUSES,
  validateAcceptance,
  validateProgress,
  validateUiTokens,
} from '../../scripts/lib/requirement-schema';

test('status list enforces the designed workflow', () => {
  assert.deepEqual(ALLOWED_STATUSES, [
    'draft', 'baseline-review', 'planning', 'plan-review', 'in-progress',
    'pre-acceptance', 'awaiting-api', 'api-integration', 'post-acceptance',
    'blocked', 'done',
  ]);
});

test('valid documents return no errors', () => {
  assert.deepEqual(validateProgress({
    requirement_id: 'demo', status: 'in-progress', current_task: 'TASK-1',
    next_action: 'Build', updated_at: '2026-11-21T10:00:00+08:00',
  }), []);
  assert.deepEqual(validateUiTokens({
    schema_version: 1, requirement_id: 'demo',
    design: { width: 1920, height: 1080 },
    source: { type: 'simulated', reference: 'ui-spec.md' },
  }), []);
  assert.deepEqual(validateAcceptance({
    schema_version: 1, requirement_id: 'demo', cases: [{
      id: 'UI-001', phase: 'pre', requirement_ref: 'REQ-1', title: 'Render',
      automation: 'cdp', preconditions: ['Mock running'], steps: ['Open page'],
      expected: ['KPI visible'], evidence: ['screenshot'],
    }],
  }), []);
});

test('invalid status, dimensions and acceptance phase are reported', () => {
  assert.match(validateProgress({ requirement_id: 'demo', status: 'finished' }).join('\n'), /status/);
  assert.match(validateUiTokens({
    schema_version: 1, requirement_id: 'demo',
    design: { width: 1600, height: 1080 }, source: { type: 'simulated', reference: 'x' },
  }).join('\n'), /1920/);
  assert.match(validateAcceptance({
    schema_version: 1, requirement_id: 'demo', cases: [{
      id: 'X', phase: 'after', requirement_ref: 'R', title: 'Bad', automation: 'cdp',
      preconditions: [], steps: [], expected: [], evidence: [],
    }],
  }).join('\n'), /phase/);
});
```

- [ ] **Step 2: 确认测试因模块不存在而失败**

Run: `npm test`
Expected: FAIL，找不到 `scripts/lib/requirement-schema.ts`。

- [ ] **Step 3: 实现完整纯校验模块**

`scripts/lib/requirement-schema.ts`：

```ts
export const ALLOWED_STATUSES = [
  'draft', 'baseline-review', 'planning', 'plan-review', 'in-progress',
  'pre-acceptance', 'awaiting-api', 'api-integration', 'post-acceptance',
  'blocked', 'done',
] as const;

type RecordValue = Record<string, unknown>;
const isRecord = (value: unknown): value is RecordValue =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const strings = (value: unknown): boolean =>
  Array.isArray(value) && value.length > 0 && value.every((item) => typeof item === 'string' && item.length > 0);

export function validateProgress(value: unknown): string[] {
  if (!isRecord(value)) return ['progress frontmatter must be an object'];
  const errors: string[] = [];
  if (typeof value.requirement_id !== 'string' || !value.requirement_id) errors.push('requirement_id is required');
  if (!ALLOWED_STATUSES.includes(value.status as typeof ALLOWED_STATUSES[number])) errors.push(`status must be one of ${ALLOWED_STATUSES.join(', ')}`);
  for (const key of ['current_task', 'next_action', 'updated_at']) {
    if (typeof value[key] !== 'string' || !value[key]) errors.push(`${key} is required`);
  }
  if (value.status === 'blocked' && typeof value.resume_status !== 'string') errors.push('blocked status requires resume_status');
  return errors;
}

export function validateUiTokens(value: unknown): string[] {
  if (!isRecord(value)) return ['ui tokens must be an object'];
  const errors: string[] = [];
  if (value.schema_version !== 1) errors.push('schema_version must be 1');
  if (typeof value.requirement_id !== 'string' || !value.requirement_id) errors.push('requirement_id is required');
  if (!isRecord(value.design) || value.design.width !== 1920) errors.push('design.width must be 1920');
  if (!isRecord(value.design) || value.design.height !== 1080) errors.push('design.height must be 1080');
  if (!isRecord(value.source) || !['mastergo', 'simulated'].includes(String(value.source.type))) errors.push('source.type must be mastergo or simulated');
  if (isRecord(value.source) && value.source.type === 'mastergo' && (typeof value.source.file_id !== 'string' || typeof value.source.layer_id !== 'string')) errors.push('mastergo source requires file_id and layer_id');
  if (isRecord(value.source) && value.source.type === 'simulated' && typeof value.source.reference !== 'string') errors.push('simulated source requires reference');
  return errors;
}

export function validateAcceptance(value: unknown): string[] {
  if (!isRecord(value)) return ['acceptance must be an object'];
  const errors: string[] = [];
  if (value.schema_version !== 1) errors.push('schema_version must be 1');
  if (typeof value.requirement_id !== 'string' || !value.requirement_id) errors.push('requirement_id is required');
  if (!Array.isArray(value.cases) || value.cases.length === 0) return [...errors, 'cases must be a non-empty array'];
  const ids = new Set<string>();
  value.cases.forEach((item, index) => {
    if (!isRecord(item)) { errors.push(`cases[${index}] must be an object`); return; }
    const path = `cases[${index}]`;
    if (typeof item.id !== 'string' || !item.id) errors.push(`${path}.id is required`);
    if (typeof item.id === 'string' && ids.has(item.id)) errors.push(`${path}.id must be unique`);
    if (typeof item.id === 'string') ids.add(item.id);
    if (!['pre', 'post', 'both'].includes(String(item.phase))) errors.push(`${path}.phase must be pre, post or both`);
    if (typeof item.requirement_ref !== 'string' || !item.requirement_ref) errors.push(`${path}.requirement_ref is required`);
    if (typeof item.title !== 'string' || !item.title) errors.push(`${path}.title is required`);
    if (!['cdp', 'manual'].includes(String(item.automation))) errors.push(`${path}.automation must be cdp or manual`);
    for (const key of ['preconditions', 'steps', 'expected', 'evidence']) {
      if (!strings(item[key])) errors.push(`${path}.${key} must be a non-empty string array`);
    }
  });
  return errors;
}
```

- [ ] **Step 4: 确认结构测试通过**

Run: `npm test`
Expected: 全部 PASS。

- [ ] **Step 5: 按需提交检查点**

```bash
git add scripts/lib/requirement-schema.ts tests/scripts/requirement-schema.test.ts
git commit -m "feat: add requirement schema validation" -m "Co-Authored-By: Kimi"
```

---

### Task 3: 扫描需求档案并校验索引和 Markdown 链接

**Files:**
- Create: `scripts/lib/requirement-files.ts`
- Create: `scripts/lib/markdown-links.ts`
- Create: `scripts/validate-docs.ts`
- Create: `tests/scripts/markdown-links.test.ts`
- Create: `tests/scripts/requirement-files.test.ts`
- Create: `docs/requirements/README.md`

- [ ] **Step 1: 写失败测试**

`tests/scripts/markdown-links.test.ts`：

```ts
import assert from 'node:assert/strict';
import test from 'node:test';
import { findMarkdownLinks, missingRelativeLink } from '../../scripts/lib/markdown-links';

test('external links and anchors are ignored', () => {
  const text = '[a](https://example.com) [b](#local) [c](../guide.md#part)';
  assert.deepEqual(findMarkdownLinks(text), ['../guide.md#part']);
  assert.equal(missingRelativeLink('/tmp/docs/a.md', '../missing.md'), true);
});
```

`tests/scripts/requirement-files.test.ts`：

```ts
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateRequirementDirectory } from '../../scripts/lib/requirement-files';

const progress = `---\nrequirement_id: demo\nstatus: in-progress\ncurrent_task: T1\nnext_action: Build\nupdated_at: 2026-11-21T10:00:00+08:00\n---\n`;
const ui = `schema_version: 1\nrequirement_id: demo\ndesign: { width: 1920, height: 1080 }\nsource: { type: simulated, reference: ui-spec.md }\n`;
const cases = `schema_version: 1\nrequirement_id: demo\ncases:\n  - id: UI-1\n    phase: pre\n    requirement_ref: R1\n    title: Render\n    automation: cdp\n    preconditions: [Mock]\n    steps: [Open]\n    expected: [Visible]\n    evidence: [screenshot]\n`;

test('a complete requirement directory validates', async () => {
  const root = await mkdtemp(join(tmpdir(), 'requirements-'));
  const dir = join(root, 'demo');
  await mkdir(join(dir, 'acceptance'), { recursive: true });
  for (const file of ['brief.md', 'requirements.md', 'ui-spec.md', 'data-contract.md', 'api-adapter.md', 'plan.md', 'experience-candidates.md']) await writeFile(join(dir, file), '# demo\n');
  for (const file of ['criteria.md', 'pre-report.md', 'post-report.md']) await writeFile(join(dir, 'acceptance', file), '# report\n');
  await writeFile(join(dir, 'progress.md'), progress);
  await writeFile(join(dir, 'ui-tokens.yaml'), ui);
  await writeFile(join(dir, 'acceptance', 'cases.yaml'), cases);
  assert.deepEqual(await validateRequirementDirectory(dir), []);
});

test('missing files and an id mismatch are reported', async () => {
  const root = await mkdtemp(join(tmpdir(), 'requirements-'));
  const dir = join(root, 'demo');
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'progress.md'), progress.replace('requirement_id: demo', 'requirement_id: other'));
  const errors = (await validateRequirementDirectory(dir)).join('\n');
  assert.match(errors, /missing/);
  assert.match(errors, /requirement_id/);
});
```

- [ ] **Step 2: 确认失败**

Run: `npm test`
Expected: FAIL，两个被测模块不存在。

- [ ] **Step 3: 实现链接检查**

`scripts/lib/markdown-links.ts`：

```ts
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export function findMarkdownLinks(markdown: string): string[] {
  return Array.from(markdown.matchAll(/\[[^\]]*\]\(([^)]+)\)/g), (match) => match[1])
    .filter((target) => !/^(https?:|mailto:|#)/.test(target));
}

export function missingRelativeLink(sourceFile: string, target: string): boolean {
  const path = target.split('#')[0];
  if (!path) return false;
  return !existsSync(resolve(dirname(sourceFile), path));
}
```

- [ ] **Step 4: 实现需求目录扫描**

`scripts/lib/requirement-files.ts`：

```ts
import { readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { parse } from 'yaml';
import { validateAcceptance, validateProgress, validateUiTokens } from './requirement-schema';

const requiredFiles = [
  'brief.md', 'requirements.md', 'ui-spec.md', 'ui-tokens.yaml',
  'data-contract.md', 'api-adapter.md', 'plan.md', 'progress.md',
  'experience-candidates.md', 'acceptance/criteria.md',
  'acceptance/cases.yaml', 'acceptance/pre-report.md', 'acceptance/post-report.md',
];

function frontmatter(markdown: string): unknown {
  const match = markdown.match(/^---\n([\s\S]*?)\n---/);
  return match ? parse(match[1]) : undefined;
}

export async function validateRequirementDirectory(directory: string): Promise<string[]> {
  const id = basename(directory);
  const errors: string[] = [];
  for (const file of requiredFiles) {
    try { await readFile(join(directory, file), 'utf8'); }
    catch { errors.push(`${id}: missing ${file}`); }
  }
  try {
    const value = frontmatter(await readFile(join(directory, 'progress.md'), 'utf8'));
    errors.push(...validateProgress(value).map((error) => `${id}/progress.md: ${error}`));
    if (typeof value === 'object' && value !== null && 'requirement_id' in value && value.requirement_id !== id) errors.push(`${id}/progress.md: requirement_id must equal directory name`);
  } catch (error) { errors.push(`${id}/progress.md: ${String(error)}`); }
  try {
    const value = parse(await readFile(join(directory, 'ui-tokens.yaml'), 'utf8'));
    errors.push(...validateUiTokens(value).map((error) => `${id}/ui-tokens.yaml: ${error}`));
    if (value?.requirement_id !== id) errors.push(`${id}/ui-tokens.yaml: requirement_id must equal directory name`);
  } catch (error) { errors.push(`${id}/ui-tokens.yaml: ${String(error)}`); }
  try {
    const value = parse(await readFile(join(directory, 'acceptance', 'cases.yaml'), 'utf8'));
    errors.push(...validateAcceptance(value).map((error) => `${id}/acceptance/cases.yaml: ${error}`));
    if (value?.requirement_id !== id) errors.push(`${id}/acceptance/cases.yaml: requirement_id must equal directory name`);
  } catch (error) { errors.push(`${id}/acceptance/cases.yaml: ${String(error)}`); }
  return errors;
}
```

`scripts/validate-docs.ts`：

```ts
import { readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { validateRequirementDirectory } from './lib/requirement-files';
import { findMarkdownLinks, missingRelativeLink } from './lib/markdown-links';

const root = resolve('docs/requirements');
const entries = await readdir(root, { withFileTypes: true });
const ids = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
const errors: string[] = [];
for (const id of ids) errors.push(...await validateRequirementDirectory(join(root, id)));
const index = await readFile(join(root, 'README.md'), 'utf8');
for (const id of ids) if (!index.includes(`](${id}/)`)) errors.push(`requirements index missing ${id}`);

async function checkMarkdown(directory: string): Promise<void> {
  const entries = await readdir(directory, { withFileTypes: true }).catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await checkMarkdown(path);
    else if (entry.name.endsWith('.md')) {
      for (const target of findMarkdownLinks(await readFile(path, 'utf8'))) {
        if (missingRelativeLink(path, target)) errors.push(`${path}: broken link ${target}`);
      }
    }
  }
}
await checkMarkdown(resolve('docs'));
await checkMarkdown(resolve('.claude'));
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log(`Validated ${ids.length} requirement(s) and Markdown links`);
```

`docs/requirements/README.md`：

```markdown
# 需求索引

每个需求使用独立目录。新增需求后，在此添加链接，格式为 `[需求名](requirement-id/)`。
```

- [ ] **Step 5: 确认通过**

Run: `npm test && npm run validate:docs`
Expected: 单元测试 PASS；文档命令输出 `Validated 0 requirement(s) and Markdown links`。

- [ ] **Step 6: 按需提交检查点**

```bash
git add scripts tests/scripts docs/requirements/README.md
git commit -m "feat: validate requirement archives and links" -m "Co-Authored-By: Kimi"
```

---

### Task 4: 建立技能文件校验器

**Files:**
- Create: `scripts/lib/skill-files.ts`
- Create: `scripts/validate-skills.ts`
- Create: `tests/scripts/skill-files.test.ts`

- [ ] **Step 1: 写失败测试**

`tests/scripts/skill-files.test.ts`：

```ts
import assert from 'node:assert/strict';
import test from 'node:test';
import { REQUIRED_SKILLS, validateSkillDocument } from '../../scripts/lib/skill-files';

test('all seven skills are required', () => {
  assert.deepEqual(REQUIRED_SKILLS, [
    'feature-flow', 'grill-me', 'mastergo-ui', 'acceptance-criteria',
    'cdp-acceptance', 'progress-tracker', 'experience-recorder',
  ]);
});

test('skill frontmatter must identify the directory and describe usage', () => {
  const valid = `---\nname: grill-me\ndescription: 中文需求拷问与交互接口澄清\n---\n# Grill\n## 执行步骤\n使用 AskUserQuestion。\n`;
  assert.deepEqual(validateSkillDocument('grill-me', valid), []);
  assert.match(validateSkillDocument('grill-me', valid.replace('name: grill-me', 'name: other')).join('\n'), /name/);
  assert.match(validateSkillDocument('grill-me', '# no frontmatter').join('\n'), /frontmatter/);
});
```

- [ ] **Step 2: 确认失败**

Run: `npm test`
Expected: FAIL，找不到 `skill-files.ts`。

- [ ] **Step 3: 实现技能校验**

`scripts/lib/skill-files.ts`：

```ts
import { parse } from 'yaml';

export const REQUIRED_SKILLS = [
  'feature-flow', 'grill-me', 'mastergo-ui', 'acceptance-criteria',
  'cdp-acceptance', 'progress-tracker', 'experience-recorder',
] as const;

export function validateSkillDocument(directory: string, markdown: string): string[] {
  const match = markdown.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) return [`${directory}: frontmatter is required`];
  const value = parse(match[1]) as Record<string, unknown>;
  const errors: string[] = [];
  if (value.name !== directory) errors.push(`${directory}: name must equal directory`);
  if (typeof value.description !== 'string' || value.description.length < 10) errors.push(`${directory}: description must explain when to use it`);
  if (!markdown.includes('## 执行步骤') && !markdown.includes('## 工作流程')) errors.push(`${directory}: an execution section is required`);
  return errors;
}
```

`scripts/validate-skills.ts`：

```ts
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { REQUIRED_SKILLS, validateSkillDocument } from './lib/skill-files';

const errors: string[] = [];
for (const skill of REQUIRED_SKILLS) {
  const path = resolve('.claude/skills', skill, 'SKILL.md');
  try { errors.push(...validateSkillDocument(skill, await readFile(path, 'utf8'))); }
  catch { errors.push(`${skill}: SKILL.md is missing`); }
}
const grill = await readFile(resolve('.claude/skills/grill-me/SKILL.md'), 'utf8').catch(() => '');
if (grill.includes('mattpocock-skills:grilling')) errors.push('grill-me must not depend on the global grilling plugin');
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log(`Validated ${REQUIRED_SKILLS.length} skills`);
```

- [ ] **Step 4: 确认校验器测试通过，项目技能检查暂时失败**

Run: `npm test && npm run validate:skills`
Expected: 单元测试 PASS；技能检查 FAIL 并列出七个缺失文件，证明检查有效。

- [ ] **Step 5: 按需提交检查点**

```bash
git add scripts/lib/skill-files.ts scripts/validate-skills.ts tests/scripts/skill-files.test.ts
git commit -m "feat: add project skill validation" -m "Co-Authored-By: Kimi"
```

---

### Task 5: 建立总规则、知识库和需求模板

**Files:**
- Create: `CLAUDE.md`
- Create: `.claude/rules/dependency-api.md`
- Create: `.claude/rules/data-adapter.md`
- Create: `.claude/rules/tdd.md`
- Create: `.claude/rules/acceptance.md`
- Create: `docs/knowledge/constraints/project.md`
- Create: `docs/knowledge/practices/README.md`
- Create: `docs/knowledge/pitfalls/README.md`
- Create: `docs/knowledge/interfaces/README.md`
- Create: `docs/templates/requirement/` 下 Task 3 校验的全部文件

- [ ] **Step 1: 写总入口和路径规则**

`CLAUDE.md`：

```markdown
# AI 大屏开发规则

## 必走路径

1. 新需求必须提供 MasterGo 链接和业务目标，使用 `/feature-flow`。
2. 需求/UI/数据契约/验收标准未获用户确认，不得制定实施计划。
3. 实施计划未获用户确认，不得修改业务源码。
4. 核心纯函数必须先在 `plan.md` 定义输入、输出、边界、预设结果及依据，再执行 RED-GREEN-REFACTOR。测试失败先审查预期设定、测试代码和实现，禁止改预期迎合实现。
5. 开发前后更新当前需求 `progress.md`，证据不足不得声称通过。
6. 不自动提交或推送 Git；只有用户明确要求时才提交。

## 资料优先级

已确认需求与项目硬约束 > 当前需求档案 > 版本化依赖手册 > 已晋升经验 > 模型记忆。
事实、假设、建议、未决项必须分开书写。完整设计见 [模板设计](docs/superpowers/specs/2026-11-21-ai-development-template-design.md)。

## 验收

联调前使用 Mock，联调后使用真实 HTTP 适配器。两阶段均使用项目 `cdp-acceptance` 技能；环境不可用记为未执行或阻塞，不得记为通过。
```

`.claude/rules/dependency-api.md`：

```markdown
---
paths:
  - "src/**/*.{ts,tsx}"
---

使用第三方 API 前，先读 `docs/knowledge/dependencies` 对应版本手册。未收录 API 必须查官方版本资料或安装包类型定义，补入手册后才能使用；无法核实就向用户说明。禁止混用 React 18 API、ECharts 4 写法、Ant Design 5 写法或把 Day.js 对象传给默认 Moment 日期组件。
```

`.claude/rules/data-adapter.md`：

```markdown
---
paths:
  - "src/**/*.{ts,tsx}"
---

页面只依赖 `src/services/contracts`。后端 DTO、URL、鉴权和字段转换只能存在于 HTTP 适配器；本地假设只能存在于 Mock 适配器和需求档案。真实接口缺失时保留内部契约，不编造接口事实。
```

`.claude/rules/tdd.md`：

```markdown
---
paths:
  - "src/**/*.{ts,tsx}"
  - "tests/unit/**/*.ts"
---

核心纯函数必须先写测试，看到它因功能缺失而失败，再写最小实现并在绿色后重构。预设结果只能来自已确认需求、UI/数据契约或可推导规则，并记录在需求 plan.md。
测试失败先分类：预期设定错误、测试代码错误或实现错误。实现错误只改实现；测试代码错误修正执行方式，不改变业务预期。
禁止为通过测试修改预期值、删除断言或放宽标准。确有证据证明预期错误时，先记录原预期、新预期、证据和理由；涉及已确认需求必须重新获得用户确认。
```

`.claude/rules/acceptance.md`：

```markdown
---
paths:
  - "tests/acceptance/**/*.ts"
  - "docs/requirements/**/acceptance/*"
---

验收必须关联需求 ID，保存实际结果和证据。不得通过删除断言、放宽已确认阈值或隐藏网络/控制台错误制造通过。Chrome/CDP 不可用记为未执行；敏感头、Cookie、令牌和业务数据必须脱敏。
```

- [ ] **Step 2: 写硬约束和知识库入口**

`docs/knowledge/constraints/project.md`：

```markdown
# 项目硬性约束

- 1920×1080 设计坐标，等比缩放居中，不引入第二套适配策略。
- React 17.0.2、webpack 4.47.0、Ant Design 4.12.x、ECharts 5.x、TypeScript、npm。
- 页面依赖内部数据契约，Mock/HTTP 适配器可切换。
- 新代码优先 Day.js；Ant Design 4.12 默认日期组件保留 Moment。
- 两道人工确认门不可跳过；经验先记录候选，用户确认后晋升。
- 真实 MasterGo、真实接口和 CDP 未执行时必须明确标记，禁止伪报。
```

三个知识库 README 分别使用以下完整内容：

```markdown
# 开发最佳实践

只收录用户确认晋升的经验。每条记录包含问题、建议、适用范围、验证证据和来源需求链接。
```

```markdown
# 踩坑记录

只收录已复现或已验证的问题。每条记录包含环境、现象、根因、解决办法、预防措施和来源需求链接。
```

```markdown
# 接口知识库

记录跨需求复用的真实接口。必须注明来源、环境、认证方式、DTO、错误码、工作模式和最后验证时间；假设数据放在需求档案，不放入本目录。
```

- [ ] **Step 3: 创建需求模板**

在 `docs/templates/requirement/` 创建与 Task 3 `requiredFiles` 相同的 13 个文件。模板使用字面占位值 `<requirement-id>`、`<status>` 和 `<question>`，但不得把模板目录当成真实需求运行校验。各文件结构如下，执行时原样写入：

```text
brief.md: # 原始输入；MasterGo 链接；业务目标；已有 PRD/接口资料；资料来源。
requirements.md: # 需求基线；事实；交互与状态；假设；未决项；验收口径。
ui-spec.md: # UI 约束；设计来源；区块；字体；颜色；间距；人工确认项。
ui-tokens.yaml: schema_version、requirement_id、design、source 和 tokens。
data-contract.md: # 内部数据契约；TypeScript 类型；操作；加载/空/错语义。
api-adapter.md: # 适配记录；本地假设；真实接口来源；DTO 映射；联调结果。
plan.md: # 实施计划；任务；文件；核心纯函数输入/输出/边界；预设结果及依据；RED-GREEN-REFACTOR 记录；确认记录。
progress.md: YAML frontmatter（五个必填字段）和任务/阻塞/验收记录。
experience-candidates.md: # 经验候选；现象；根因；方案；范围；证据；晋升状态。
acceptance/criteria.md: # 验收标准；联调前；联调后；人工验收；阈值。
acceptance/cases.yaml: schema_version、requirement_id、cases。
acceptance/pre-report.md: # 联调前报告；环境；结果；证据；失败与修复轮次。
acceptance/post-report.md: # 联调后报告；环境；结果；证据；失败与修复轮次。
```

- [ ] **Step 4: 验证链接和现有规则**

Run: `npm run validate:docs && npm run typecheck`
Expected: 两条命令均 PASS；技能校验此阶段仍允许因技能未写完而失败。

- [ ] **Step 5: 按需提交检查点**

```bash
git add CLAUDE.md .claude/rules docs/knowledge docs/templates
git commit -m "docs: add project governance and knowledge templates" -m "Co-Authored-By: Kimi"
```

---

### Task 6: 编写需求主流程与中文 grill-me 技能

**Files:**
- Create: `.claude/skills/feature-flow/SKILL.md`
- Create: `.claude/skills/grill-me/SKILL.md`

- [ ] **Step 1: 写 grill-me 完整技能**

```markdown
---
name: grill-me
description: 中文拷问需求、方案或决策；需要澄清交互、接口、异常和验收时使用，支持批量提出互不依赖的问题。
---

# Grill Me

## 工作流程

1. 先读取仓库和现有资料，能查到的事实不询问用户。
2. 按依赖顺序建立问题树；互不依赖的问题可用 AskUserQuestion 每批提出 1～4 个，有依赖的问题一次只问一个。
3. 每题提供推荐答案，推荐项排第一并标注“推荐”；提供 2～4 个清晰选项，多选场景启用 multiSelect，用户可自定义回答。
4. 把回答区分为已确认事实、假设、建议和未决项。答案产生新分支时继续追问。
5. 未达成共同理解前不得实施。最后输出确认摘要，获得明确确认后才冻结需求基线。
6. 不调用 `mattpocock-skills:grilling` 或其他全局拷问插件。

## 需求覆盖

目标、用户、内容来源、页面区块、交互、加载/空/错状态、权限、异常、接口工作模式、轮询/WebSocket、验收标准和人工验收项。MasterGo 不能证明的行为必须询问。
```

- [ ] **Step 2: 写 feature-flow 完整技能**

```markdown
---
name: feature-flow
description: 从 MasterGo 链接和业务目标启动或恢复完整需求流程，编排需求、UI、计划、开发、两阶段验收与经验记录。
---

# Feature Flow

## 执行步骤

1. 读取设计文档、硬约束和已有需求目录。新需求从 `docs/templates/requirement` 复制档案并登记索引。
2. 调用 `grill-me` 和 `mastergo-ui`，完成需求、UI、内部数据契约和适配器假设。
3. 调用 `acceptance-criteria` 生成联调前、联调后及人工验收项。
4. 在确认门 1 展示需求、UI、数据契约和验收标准；未获明确确认则停止。
5. 制定文件级实施计划并进入确认门 2；未获明确确认则停止。
6. 对每个核心纯函数，在 plan.md 记录输入、输出、边界、预设结果及依据；先写并运行失败单测，再最小实现，绿色后重构。测试失败先审查预期设定、测试代码和实现，不得改预期迎合实现。
7. 开发前读取依赖手册，遵守数据适配层规则；每个任务后调用 `progress-tracker`，出现经验时调用 `experience-recorder`。
8. 调用 `cdp-acceptance` 执行联调前验收。真实接口不可用则进入 `awaiting-api` 并停止完整完成声明。
9. 真实接口适配后执行联调后验收，再运行 `npm run verify`。
10. 最终报告区分通过、失败、未执行和不适用。经验晋升和 Git 提交另行获得用户确认。

## 禁止事项

不得跳过确认门、伪造 MasterGo/接口/CDP 结果、为通过测试或验收修改已确认预期和标准，或把本地 HTTP fixture 称为真实后端。
```

- [ ] **Step 3: 验证技能结构**

Run: `npm run validate:skills`
Expected: FAIL 只剩另外五个技能缺失；已写两个技能没有 frontmatter 错误。

- [ ] **Step 4: 按需提交检查点**

```bash
git add .claude/skills/feature-flow .claude/skills/grill-me
git commit -m "feat: add requirement orchestration and grilling skills" -m "Co-Authored-By: Kimi"
```

---

### Task 7: 编写 MasterGo、进度与经验技能

**Files:**
- Create: `.claude/skills/mastergo-ui/SKILL.md`
- Create: `.claude/skills/progress-tracker/SKILL.md`
- Create: `.claude/skills/experience-recorder/SKILL.md`

- [ ] **Step 1: 写 MasterGo 技能**

```markdown
---
name: mastergo-ui
description: 从 MasterGo MCP 的页面和图层数据生成可追溯的 ui-spec.md 与 ui-tokens.yaml，适用于设计约束提取和更新。
---

# MasterGo UI

## 执行步骤

1. 从用户链接解析文件、页面或图层信息，使用已配置 MasterGo MCP 读取结构和 DSL；无权限或节点无效时列出问题并停止。
2. 记录 file_id、page_id/layer_id、图层名称和提取来源。读取失败不得用想象值补齐。
3. 提取尺寸、位置、字号、字重、行高、字体、颜色、背景、圆角、边框、间距、内边距、对齐、层级与资源。
4. Markdown 按页面区块组织，YAML 使用 schema_version: 1、requirement_id、1920×1080 design、mastergo source 和 tokens。
5. 保留原始设计 px 与色值，不擅自取整或改色。无法证明的交互交给 grill-me。
6. 校验 `npm run validate:docs`，展示变更供用户确认。
```

- [ ] **Step 2: 写进度技能**

```markdown
---
name: progress-tracker
description: 在需求任务开始、完成、阻塞、验收和恢复时更新 progress.md，维护合法状态、下一步与证据。
---

# Progress Tracker

## 工作流程

1. 读取当前档案，状态只能使用 draft、baseline-review、planning、plan-review、in-progress、pre-acceptance、awaiting-api、api-integration、post-acceptance、blocked、done。
2. frontmatter 始终包含 requirement_id、status、current_task、next_action、updated_at；blocked 另存 resume_status。
3. 任务记录写任务 ID、状态、实际变更和验证命令；验收记录写阶段、轮次、结果与证据路径。
4. 测试未执行写“未执行”，环境不可用写“阻塞”，不得写“通过”。真实接口未验收不得进入 done。
5. 更新需求索引和 `npm run validate:docs`；不伪造时间、命令输出或用户确认。
```

- [ ] **Step 3: 写经验技能**

```markdown
---
name: experience-recorder
description: 开发排错、用户纠偏、API 误用、兼容性或验收失败后记录经验候选，并在用户确认后晋升全局知识。
---

# Experience Recorder

## 工作流程

1. 只在事件有实际证据时记录，写入当前需求 experience-candidates.md，不直接污染全局知识。
2. 每条包含现象、环境、根因、解决办法、适用范围、验证命令/证据、来源需求和“待确认”状态。
3. 用户确认后才把通用结论提炼到 practices、pitfalls 或对应依赖手册，并把候选改为“已晋升”加双向链接。
4. 一次性业务偏好不晋升为通用规则；重复候选更新证据而非复制。
```

- [ ] **Step 4: 验证**

Run: `npm run validate:skills`
Expected: FAIL 只剩 `acceptance-criteria` 和 `cdp-acceptance` 缺失。

- [ ] **Step 5: 按需提交检查点**

```bash
git add .claude/skills/mastergo-ui .claude/skills/progress-tracker .claude/skills/experience-recorder
git commit -m "feat: add design progress and experience skills" -m "Co-Authored-By: Kimi"
```

---

### Task 8: 编写验收标准与 CDP 验收技能

**Files:**
- Create: `.claude/skills/acceptance-criteria/SKILL.md`
- Create: `.claude/skills/cdp-acceptance/SKILL.md`

- [ ] **Step 1: 写验收标准技能**

```markdown
---
name: acceptance-criteria
description: 把需求、UI 和数据契约转成可执行的联调前/后 CDP 验收项、阈值和证据要求。
---

# Acceptance Criteria

## 执行步骤

1. 每个验收项关联需求 ID，写入 criteria.md 和 cases.yaml；phase 只能是 pre、post、both，automation 只能是 cdp 或 manual。
2. 每项包含前置条件、稳定定位方式、操作、预期结果、实际可采集证据和阈值；必要时要求源码添加 data-testid。
3. UI 同时使用截图和 DOM bounding box/computed style。固定 1920×1080 视口、数据、时间、动画；ECharts 关闭动画。
4. pre 覆盖 Mock 下核心交互、加载/空/错、控制台和意外请求；post 覆盖真实请求、状态、DTO 映射、接口失败及适用的轮询/WebSocket。
5. 无法可靠自动化的项目标 manual。标准在确认门 1 审阅，之后只能随确认过的需求变更修改。
```

- [ ] **Step 2: 写 CDP 技能**

```markdown
---
name: cdp-acceptance
description: 使用 Playwright over CDP 对本地大屏执行联调前 Mock 与联调后 HTTP 验收，保存证据并进行有限修复复验。
---

# CDP Acceptance

## 执行步骤

1. 确认应用、适配器模式和独立 Chrome 调试端口；只连接用户提供的本地 CDP_ENDPOINT，默认 http://127.0.0.1:9222。
2. 读取当前需求 cases.yaml 和对应 Playwright 测试。环境不可用把报告记为未执行/阻塞，不伪造结果。
3. pre 使用 Mock，post 使用 HTTP。执行 npm run test:acceptance:pre 或 post，保存 JSON、HTML、截图、差异和控制台/网络证据到 artifacts/<requirement-id>/<phase>。
4. 报告逐项实际结果、阈值和证据；敏感请求头、Cookie、令牌及业务数据脱敏。
5. 明确实现缺陷最多修复复验 3 轮，每轮记录。需求或接口假设变化立即暂停询问；仍失败则 blocked。
6. 不删除断言、不隐藏错误、不擅自放宽阈值。本地 HTTP fixture 只能证明切换流程，不能宣称真实后端已联调。
```

- [ ] **Step 3: 验证七个技能全部通过**

Run: `npm run validate:skills`
Expected: `Validated 7 skills`。

- [ ] **Step 4: 按需提交检查点**

```bash
git add .claude/skills/acceptance-criteria .claude/skills/cdp-acceptance
git commit -m "feat: add acceptance planning and CDP skills" -m "Co-Authored-By: Kimi"
```

---

### Task 9: 配置 webpack 并用 TDD 实现大屏缩放

**Files:**
- Create: `webpack.config.js`
- Create: `babel.config.js`
- Create: `public/index.html`
- Create: `src/utils/scale.ts`
- Create: `src/components/ScaleStage.tsx`
- Create: `tests/unit/scale.test.ts`

- [ ] **Step 1: 写缩放失败测试**

`tests/unit/scale.test.ts`：

```ts
import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateScale } from '../../src/utils/scale';

test('uses the smaller ratio to contain the design', () => {
  assert.equal(calculateScale(1920, 1080), 1);
  assert.equal(calculateScale(3840, 1080), 1);
  assert.equal(calculateScale(1920, 2160), 1);
  assert.equal(calculateScale(960, 540), 0.5);
  assert.equal(calculateScale(1280, 1080), 2 / 3);
});

test('rejects invalid viewport sizes', () => {
  assert.throws(() => calculateScale(0, 1080), /positive/);
  assert.throws(() => calculateScale(Number.NaN, 1080), /positive/);
});
```

- [ ] **Step 2: 确认失败**

Run: `npm test`
Expected: FAIL，找不到 `scale.ts`。

- [ ] **Step 3: 实现缩放工具和容器**

`src/utils/scale.ts`：

```ts
export const DESIGN_WIDTH = 1920;
export const DESIGN_HEIGHT = 1080;

export function calculateScale(viewportWidth: number, viewportHeight: number): number {
  if (!Number.isFinite(viewportWidth) || !Number.isFinite(viewportHeight) || viewportWidth <= 0 || viewportHeight <= 0) {
    throw new RangeError('Viewport dimensions must be positive finite numbers');
  }
  return Math.min(viewportWidth / DESIGN_WIDTH, viewportHeight / DESIGN_HEIGHT);
}
```

`src/components/ScaleStage.tsx`：

```tsx
import { CSSProperties, PropsWithChildren, useEffect, useState } from 'react';
import { calculateScale, DESIGN_HEIGHT, DESIGN_WIDTH } from '../utils/scale';

export function ScaleStage({ children }: PropsWithChildren<{}>) {
  const [scale, setScale] = useState(() => calculateScale(window.innerWidth, window.innerHeight));
  useEffect(() => {
    const resize = () => setScale(calculateScale(window.innerWidth, window.innerHeight));
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  const stage: CSSProperties = {
    position: 'absolute', left: '50%', top: '50%', width: DESIGN_WIDTH, height: DESIGN_HEIGHT,
    transform: `translate(-50%, -50%) scale(${scale})`, transformOrigin: 'center center',
  };
  return <div className="viewport"><div className="design-stage" style={stage}>{children}</div></div>;
}
```

- [ ] **Step 4: 写构建配置**

`babel.config.js`：

```js
module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { chrome: '90' } }],
    ['@babel/preset-react', { runtime: 'classic' }],
    '@babel/preset-typescript',
  ],
};
```

`webpack.config.js`：

```js
const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const ForkTsCheckerWebpackPlugin = require('fork-ts-checker-webpack-plugin');
const { DefinePlugin } = require('webpack');

module.exports = {
  entry: path.resolve(__dirname, 'src/index.tsx'),
  output: { path: path.resolve(__dirname, 'dist'), filename: 'assets/[name].[contenthash].js' },
  resolve: { extensions: ['.tsx', '.ts', '.js'] },
  module: {
    rules: [
      { test: /\.[jt]sx?$/, exclude: /node_modules/, use: 'babel-loader' },
      { test: /\.css$/, use: ['style-loader', 'css-loader'] },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({ template: path.resolve(__dirname, 'public/index.html') }),
    new ForkTsCheckerWebpackPlugin({ typescript: { configFile: path.resolve(__dirname, 'tsconfig.json') } }),
    new DefinePlugin({
      __API_MODE__: JSON.stringify(process.env.APP_API_MODE || 'mock'),
      __API_BASE_URL__: JSON.stringify(process.env.APP_API_BASE_URL || 'http://127.0.0.1:3100'),
    }),
  ],
  devServer: { host: '127.0.0.1', port: 8080, hot: false, liveReload: false, historyApiFallback: true },
};
```

`public/index.html`：

```html
<!doctype html>
<html lang="zh-CN">
  <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AI 大屏模板</title></head>
  <body><div id="root"></div></body>
</html>
```

- [ ] **Step 5: 验证缩放测试**

Run: `npm test`
Expected: 全部 PASS。构建需等 Task 12 应用入口完成后再执行。

- [ ] **Step 6: 按需提交检查点**

```bash
git add webpack.config.js babel.config.js public src/utils src/components tests/unit/scale.test.ts
git commit -m "feat: add webpack and fixed-stage scaling" -m "Co-Authored-By: Kimi"
```

---

### Task 10: 用 TDD 实现内部契约和 Mock 适配器

**Files:**
- Create: `src/services/contracts/dashboard.ts`
- Create: `src/services/adapters/mock/dashboard.ts`
- Create: `tests/unit/mock-dashboard.test.ts`

- [ ] **Step 1: 写失败测试**

`tests/unit/mock-dashboard.test.ts`：

```ts
import assert from 'node:assert/strict';
import test from 'node:test';
import { createMockDashboardService } from '../../src/services/adapters/mock/dashboard';

test('success mock returns the internal contract', async () => {
  const service = createMockDashboardService('success', 0);
  assert.deepEqual(await service.getSummary(), { totalSales: 128600, orderCount: 326, updatedAt: '2026-11-21T10:00:00+08:00' });
  assert.equal((await service.getTrend()).length, 7);
});

test('empty and error scenarios are deterministic', async () => {
  const empty = createMockDashboardService('empty', 0);
  assert.deepEqual(await empty.getTrend(), []);
  await assert.rejects(() => createMockDashboardService('error', 0).getSummary(), /Mock 服务异常/);
});
```

- [ ] **Step 2: 确认失败**

Run: `npm test`
Expected: FAIL，Mock 模块不存在。

- [ ] **Step 3: 实现契约和 Mock**

`src/services/contracts/dashboard.ts`：

```ts
export interface DashboardSummary {
  totalSales: number;
  orderCount: number;
  updatedAt: string;
}

export interface TrendPoint {
  date: string;
  value: number;
}

export interface DashboardService {
  getSummary(): Promise<DashboardSummary>;
  getTrend(): Promise<TrendPoint[]>;
}
```

`src/services/adapters/mock/dashboard.ts`：

```ts
import { DashboardService, TrendPoint } from '../../contracts/dashboard';

export type MockScenario = 'success' | 'empty' | 'error';
const trend: TrendPoint[] = [
  { date: '11-15', value: 120 }, { date: '11-16', value: 160 },
  { date: '11-17', value: 140 }, { date: '11-18', value: 220 },
  { date: '11-19', value: 190 }, { date: '11-20', value: 260 },
  { date: '11-21', value: 310 },
];
const wait = (milliseconds: number) => new Promise<void>((resolve) => setTimeout(resolve, milliseconds));

export function createMockDashboardService(scenario: MockScenario = 'success', delay = 40): DashboardService {
  return {
    async getSummary() {
      await wait(delay);
      if (scenario === 'error') throw new Error('Mock 服务异常');
      return { totalSales: scenario === 'empty' ? 0 : 128600, orderCount: scenario === 'empty' ? 0 : 326, updatedAt: '2026-11-21T10:00:00+08:00' };
    },
    async getTrend() {
      await wait(delay);
      if (scenario === 'error') throw new Error('Mock 服务异常');
      return scenario === 'empty' ? [] : trend.map((point) => ({ ...point }));
    },
  };
}
```

- [ ] **Step 4: 确认通过**

Run: `npm test`
Expected: 全部 PASS。

- [ ] **Step 5: 按需提交检查点**

```bash
git add src/services/contracts src/services/adapters/mock tests/unit/mock-dashboard.test.ts
git commit -m "feat: add dashboard contract and mock adapter" -m "Co-Authored-By: Kimi"
```

---

### Task 11: 用真实本地 HTTP 测试驱动 DTO 适配器

**Files:**
- Create: `src/services/adapters/http/dashboard.ts`
- Create: `scripts/fixtures/http-server.mjs`
- Create: `scripts/fixtures/http-server.d.mts`
- Create: `tests/unit/http-dashboard.test.ts`

- [ ] **Step 1: 写通过临时 HTTP 服务验证的失败测试**

`tests/unit/http-dashboard.test.ts`：

```ts
import assert from 'node:assert/strict';
import { createServer, Server } from 'node:http';
import { AddressInfo } from 'node:net';
import test from 'node:test';
import { createFixtureServer } from '../../scripts/fixtures/http-server.mjs';
import { createHttpDashboardService } from '../../src/services/adapters/http/dashboard';

async function listen(server: Server): Promise<string> {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

async function close(server: Server): Promise<void> {
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
}

test('HTTP adapter converts backend DTOs into the internal contract', async () => {
  const server = createFixtureServer();
  const baseUrl = await listen(server);
  try {
    const service = createHttpDashboardService(baseUrl);
    assert.deepEqual(await service.getSummary(), { totalSales: 256800, orderCount: 652, updatedAt: '2026-11-21T12:00:00+08:00' });
    assert.equal((await service.getTrend()).length, 7);
  } finally { await close(server); }
});

test('HTTP adapter exposes non-2xx responses', async () => {
  const server = createServer((_request, response) => { response.statusCode = 500; response.end(); });
  const baseUrl = await listen(server);
  try {
    await assert.rejects(() => createHttpDashboardService(baseUrl).getSummary(), /HTTP 500/);
  } finally { await close(server); }
});
```

- [ ] **Step 2: 确认失败**

Run: `npm test`
Expected: FAIL，HTTP 适配器和 fixture 尚不存在。

- [ ] **Step 3: 实现 HTTP 适配器和可复用 fixture**

`src/services/adapters/http/dashboard.ts`：

```ts
import { DashboardService } from '../../contracts/dashboard';

interface SummaryDto { total_sales: number; order_count: number; updated_at: string; }
interface TrendDto { points: Array<{ day: string; sales: number }>; }

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`);
  return response.json() as Promise<T>;
}

export function createHttpDashboardService(baseUrl: string): DashboardService {
  const root = baseUrl.replace(/\/$/, '');
  return {
    async getSummary() {
      const dto = await getJson<SummaryDto>(`${root}/api/summary`);
      return { totalSales: dto.total_sales, orderCount: dto.order_count, updatedAt: dto.updated_at };
    },
    async getTrend() {
      const dto = await getJson<TrendDto>(`${root}/api/trend`);
      return dto.points.map((point) => ({ date: point.day, value: point.sales }));
    },
  };
}
```

`scripts/fixtures/http-server.mjs`：

```js
import { createServer } from 'node:http';

export function createFixtureServer() {
  return createServer((request, response) => {
    response.setHeader('Access-Control-Allow-Origin', 'http://127.0.0.1:8080');
    response.setHeader('content-type', 'application/json');
    const url = new URL(request.url || '/', 'http://127.0.0.1');
    if (url.pathname === '/api/summary') response.end(JSON.stringify({ total_sales: 256800, order_count: 652, updated_at: '2026-11-21T12:00:00+08:00' }));
    else if (url.pathname === '/api/trend') response.end(JSON.stringify({ points: [{ day: '11-15', value: 240 }, { day: '11-16', value: 320 }, { day: '11-17', value: 280 }, { day: '11-18', value: 440 }, { day: '11-19', value: 380 }, { day: '11-20', value: 520 }, { day: '11-21', value: 620 }] }));
    else { response.statusCode = 404; response.end(JSON.stringify({ message: 'not found' })); }
  });
}

if (import.meta.url === `file://${process.argv[1]}`) createFixtureServer().listen(3100, '127.0.0.1', () => console.log('HTTP fixture listening on 127.0.0.1:3100'));
```

`scripts/fixtures/http-server.d.mts`：

```ts
import { Server } from 'node:http';
export declare function createFixtureServer(): Server;
```

- [ ] **Step 4: 确认适配器测试通过**

Run: `npm test`
Expected: DTO 映射、HTTP 500、Mock 和其余测试全部 PASS。

- [ ] **Step 5: 按需提交检查点**

```bash
git add src/services/adapters/http scripts/fixtures tests/unit/http-dashboard.test.ts
git commit -m "feat: add HTTP DTO adapter" -m "Co-Authored-By: Kimi"
```

---

### Task 12: 完成示例页面、ECharts 和适配器选择

**Files:**
- Create: `src/config.ts`
- Create: `src/services/dashboard.ts`
- Create: `src/charts/TrendChart.tsx`
- Create: `src/pages/DashboardPage.tsx`
- Create: `src/App.tsx`
- Create: `src/index.tsx`
- Create: `src/styles.css`

- [ ] **Step 1: 写配置与服务选择**

`src/config.ts`：

```ts
declare const __API_MODE__: 'mock' | 'http';
declare const __API_BASE_URL__: string;
export const apiMode = __API_MODE__;
export const apiBaseUrl = __API_BASE_URL__;
```

`src/services/dashboard.ts`：

```ts
import { createHttpDashboardService } from './adapters/http/dashboard';
import { createMockDashboardService, MockScenario } from './adapters/mock/dashboard';
import { apiBaseUrl, apiMode } from '../config';

const query = new URLSearchParams(window.location.search).get('mockScenario');
const scenario: MockScenario = query === 'empty' || query === 'error' ? query : 'success';
export const dashboardService = apiMode === 'http'
  ? createHttpDashboardService(apiBaseUrl)
  : createMockDashboardService(scenario);
```

- [ ] **Step 2: 写 ECharts 组件**

`src/charts/TrendChart.tsx`：

```tsx
import { useEffect, useRef } from 'react';
import * as echarts from 'echarts/core';
import { LineChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { TrendPoint } from '../services/contracts/dashboard';

echarts.use([LineChart, GridComponent, TooltipComponent, CanvasRenderer]);

export function TrendChart({ points }: { points: TrendPoint[] }) {
  const element = useRef<HTMLDivElement>(null);
  const chart = useRef<echarts.EChartsType>();
  useEffect(() => {
    if (!element.current) return;
    chart.current = echarts.init(element.current);
    const observer = new ResizeObserver(() => chart.current?.resize());
    observer.observe(element.current);
    return () => { observer.disconnect(); chart.current?.dispose(); chart.current = undefined; };
  }, []);
  useEffect(() => {
    chart.current?.setOption({
      animation: false, backgroundColor: 'transparent',
      grid: { left: 48, right: 24, top: 24, bottom: 36 },
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: points.map((point) => point.date), axisLine: { lineStyle: { color: '#456080' } } },
      yAxis: { type: 'value', splitLine: { lineStyle: { color: '#173252' } } },
      series: [{ type: 'line', smooth: true, data: points.map((point) => point.value), lineStyle: { color: '#37D5FF', width: 3 }, itemStyle: { color: '#37D5FF' }, areaStyle: { color: 'rgba(55,213,255,0.16)' } }],
    });
  }, [points]);
  return <div data-testid="trend-chart" ref={element} style={{ width: 1120, height: 360 }} />;
}
```

- [ ] **Step 3: 写页面和应用入口**

`src/pages/DashboardPage.tsx`：

```tsx
import { Button } from 'antd';
import dayjs from 'dayjs';
import { useCallback, useEffect, useState } from 'react';
import { TrendChart } from '../charts/TrendChart';
import { DashboardSummary, TrendPoint } from '../services/contracts/dashboard';
import { dashboardService } from '../services/dashboard';

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary>();
  const [points, setPoints] = useState<TrendPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [nextSummary, nextPoints] = await Promise.all([dashboardService.getSummary(), dashboardService.getTrend()]);
      setSummary(nextSummary); setPoints(nextPoints);
    } catch (cause) { setError(cause instanceof Error ? cause.message : '未知错误'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  return <main className="dashboard">
    <header className="header"><h1>经营数据总览</h1><Button data-testid="refresh" onClick={() => void load()} loading={loading}>刷新</Button></header>
    {error && <div role="alert" className="error">{error}<Button onClick={() => void load()}>重试</Button></div>}
    <section className="metrics">
      <div className="metric"><span>销售额</span><strong data-testid="total-sales">{summary ? `¥${summary.totalSales.toLocaleString('en-US')}` : '--'}</strong></div>
      <div className="metric"><span>订单数</span><strong data-testid="order-count">{summary?.orderCount ?? '--'}</strong></div>
    </section>
    <section className="chart-panel"><h2>近七日趋势</h2>{points.length ? <TrendChart points={points} /> : <div data-testid="empty-trend" className="empty">暂无趋势数据</div>}</section>
    <footer data-testid="updated-at">{summary ? `更新时间：${dayjs(summary.updatedAt).format('YYYY-MM-DD HH:mm')}` : '等待数据'}</footer>
  </main>;
}
```

`src/App.tsx`：

```tsx
import { ScaleStage } from './components/ScaleStage';
import { DashboardPage } from './pages/DashboardPage';

export default function App() {
  return <ScaleStage><DashboardPage /></ScaleStage>;
}
```

`src/index.tsx`：

```tsx
import React from 'react';
import ReactDOM from 'react-dom';
import 'antd/dist/antd.css';
import './styles.css';
import App from './App';

ReactDOM.render(<App />, document.getElementById('root'));
```

`src/styles.css`：

```css
* { box-sizing: border-box; }
html, body, #root { width: 100%; height: 100%; margin: 0; }
body { overflow: hidden; background: #020713; color: #fff; font-family: "Microsoft YaHei", Arial, sans-serif; }
.viewport { position: fixed; inset: 0; overflow: hidden; background: #020713; }
.design-stage { overflow: hidden; background: #071426; }
.dashboard { width: 1920px; height: 1080px; padding: 40px; background: radial-gradient(circle at 50% 0, #12355b 0, #071426 55%); }
.header { height: 88px; display: flex; align-items: center; justify-content: space-between; }
.header h1 { margin: 0; color: #fff; font-size: 40px; font-weight: 600; letter-spacing: 4px; }
.metrics { display: flex; gap: 24px; height: 180px; margin-top: 24px; }
.metric { width: 420px; padding: 24px; border: 1px solid #1d5077; background: rgba(10, 38, 67, .88); }
.metric span { display: block; color: #9ab6d3; font-size: 20px; }
.metric strong { display: block; margin-top: 20px; color: #37d5ff; font-size: 42px; font-weight: 600; line-height: 56px; }
.chart-panel { width: 1168px; height: 480px; margin-top: 32px; padding: 24px; border: 1px solid #1d5077; background: rgba(10, 38, 67, .88); }
.chart-panel h2 { height: 40px; margin: 0; color: #d8edff; font-size: 24px; font-weight: 500; }
.empty { width: 1120px; height: 360px; display: flex; align-items: center; justify-content: center; color: #9ab6d3; }
.error { position: absolute; top: 150px; right: 40px; padding: 20px; color: #ff7875; background: #3a1520; }
footer { margin-top: 20px; color: #9ab6d3; font-size: 16px; }
```

- [ ] **Step 4: 验证类型和生产构建**

Run: `npm run typecheck && npm run build`
Expected: 两条命令 PASS，`dist` 生成 HTML 和 hash JS。若类型定义揭示 React 17 的 ref 初始化问题，将 `useRef<echarts.EChartsType>()` 改为 `useRef<echarts.EChartsType | null>(null)`，并同步所有访问，不跳过类型检查。

- [ ] **Step 5: 按需提交检查点**

```bash
git add src public webpack.config.js babel.config.js
git commit -m "feat: add demo dashboard and chart" -m "Co-Authored-By: Kimi"
```

---

### Task 13: 建立示例需求档案和验收标准

**Files:**
- Create: `docs/requirements/demo/` 下全部 13 个需求文件
- Modify: `docs/requirements/README.md`

- [ ] **Step 1: 写进度和 UI tokens**

`progress.md`：

```markdown
---
requirement_id: demo
status: in-progress
current_task: TASK-CDP
next_action: 执行联调前与本地 HTTP 联调后验收
updated_at: 2026-11-21T10:00:00+08:00
---

# 进度

- 示例工程已实现；MasterGo 实机提取未执行，UI 来源为本地模拟约束。
```

`ui-tokens.yaml`：

```yaml
schema_version: 1
requirement_id: demo
design:
  width: 1920
  height: 1080
source:
  type: simulated
  reference: ui-spec.md
colors:
  page_background: "#071426"
  primary: "#37D5FF"
typography:
  page_title: { font_size: 40, font_weight: 600, line_height: 56, color: "#FFFFFF" }
  kpi_value: { font_size: 42, font_weight: 600, line_height: 56, color: "#37D5FF" }
spacing:
  page_padding: 40
  panel_gap: 24
layout:
  chart_panel: { width: 1168, height: 480, margin_top: 32, padding: 24 }
```

- [ ] **Step 2: 写 cases.yaml**

```yaml
schema_version: 1
requirement_id: demo
cases:
  - id: DEMO-UI-001
    phase: both
    requirement_ref: DEMO-REQ-UI
    title: 1920×1080 下核心 UI 与模拟约束一致
    automation: cdp
    preconditions: [应用运行于 127.0.0.1:8080, CDP 视口为 1920×1080]
    steps: [打开首页, 等待销售额与趋势图, 固定动画后截图并读取 DOM]
    expected: [标题 40px/600, KPI 42px/600/#37D5FF, 图表面板 1168×480, 无控制台错误]
    evidence: [screenshot, dom-metrics, console]
  - id: DEMO-FLOW-001
    phase: pre
    requirement_ref: DEMO-REQ-MOCK
    title: Mock 成功、空数据与错误状态可用
    automation: cdp
    preconditions: [APP_API_MODE=mock]
    steps: [验证成功数据, 打开 ?mockScenario=empty, 打开 ?mockScenario=error]
    expected: [成功 KPI 为 ¥128,600, 空态可见, 错误 role=alert 可见]
    evidence: [dom-text, screenshot]
  - id: DEMO-API-001
    phase: post
    requirement_ref: DEMO-REQ-HTTP
    title: HTTP DTO 经适配器显示内部模型
    automation: cdp
    preconditions: [APP_API_MODE=http, 本地 fixture 运行于 3100]
    steps: [打开首页, 采集 /api/summary 与 /api/trend 响应]
    expected: [两个请求 HTTP 200, KPI 为 ¥256,800, 订单数 652, 无控制台错误]
    evidence: [network, dom-text, screenshot]
  - id: DEMO-MANUAL-001
    phase: both
    requirement_ref: DEMO-REQ-MASTERGO
    title: 真实 MasterGo 还原度复核
    automation: manual
    preconditions: [用户提供真实 MasterGo 设计稿]
    steps: [对照真实设计稿复核]
    expected: [用户确认真实设计约束已替换模拟约束]
    evidence: [manual-confirmation]
```

- [ ] **Step 3: 写其余档案**

- `brief.md` 明确这是模板自验示例，业务目标为展示销售 KPI 和七日趋势，无真实 MasterGo 输入。
- `requirements.md` 定义 `DEMO-REQ-UI`、`DEMO-REQ-MOCK`、`DEMO-REQ-HTTP`、`DEMO-REQ-MASTERGO`，前三项为已确认模板自验需求，最后一项未执行。
- `ui-spec.md` 原样记录 `ui-tokens.yaml` 数值，并醒目标记“模拟约束，不是 MasterGo 提取结果”。
- `data-contract.md` 记录 Task 10 的三个 TypeScript 类型和加载/空/错语义。
- `api-adapter.md` 记录 snake_case DTO 到 camelCase 内部模型的映射及“本地 fixture，不是用户真实后端”。
- `plan.md` 链接本实施计划并列出自验命令。
- `experience-candidates.md` 初始写“暂无候选；只有实际排错事件才添加”。
- `acceptance/criteria.md` 解释四个 cases、1% 截图差异上限及 DOM 指标必须精确匹配。
- `acceptance/pre-report.md` 和 `post-report.md` 初始写“未执行”，每次运行后只能按真实输出更新。
- `docs/requirements/README.md` 添加 `[模板自验示例](demo/)`。

- [ ] **Step 4: 验证示例档案**

Run: `npm run validate:docs`
Expected: `Validated 1 requirement(s) and Markdown links`。

- [ ] **Step 5: 按需提交检查点**

```bash
git add docs/requirements
git commit -m "docs: add demo requirement and acceptance contract" -m "Co-Authored-By: Kimi"
```

---

### Task 14: 实现 CDP fixture 与联调前验收

**Files:**
- Create: `playwright.config.ts`
- Create: `tests/acceptance/cdp.ts`
- Create: `tests/acceptance/demo.pre.spec.ts`
- Create: `tests/acceptance/demo.pre.spec.ts-snapshots/demo-pre-chromium-darwin.png`（由首次基线命令生成）

- [ ] **Step 1: 写 CDP fixture 和配置**

`tests/acceptance/cdp.ts`：

```ts
import { test as base, chromium, expect, Page } from '@playwright/test';

export const test = base.extend<{ cdpPage: Page }>({
  cdpPage: async ({}, use) => {
    const endpoint = process.env.CDP_ENDPOINT || 'http://127.0.0.1:9222';
    const browser = await chromium.connectOverCDP(endpoint);
    const context = browser.contexts()[0];
    if (!context) throw new Error('CDP Chrome has no default context');
    const page = await context.newPage();
    await page.setViewportSize({ width: 1920, height: 1080 });
    await use(page);
    await page.close();
    await browser.close();
  },
});
export { expect };
```

`playwright.config.ts`：

```ts
import { defineConfig } from '@playwright/test';

const phase = process.env.ACCEPTANCE_PHASE === 'post' ? 'post' : 'pre';
const requirement = process.env.REQUIREMENT_ID || 'demo';
const output = `artifacts/${requirement}/${phase}`;

export default defineConfig({
  testDir: './tests/acceptance',
  testMatch: `**/*.${phase}.spec.ts`,
  timeout: 30000,
  workers: 1,
  outputDir: `${output}/test-results`,
  reporter: [['list'], ['json', { outputFile: `${output}/results.json` }], ['html', { outputFolder: `${output}/html`, open: 'never' }]],
  use: { viewport: { width: 1920, height: 1080 }, actionTimeout: 10000, screenshot: 'only-on-failure', trace: 'retain-on-failure' },
});
```

- [ ] **Step 2: 写联调前测试**

`tests/acceptance/demo.pre.spec.ts`：

```ts
import { expect, test } from './cdp';

const url = process.env.APP_URL || 'http://127.0.0.1:8080';

test('DEMO-UI-001 and DEMO-FLOW-001 success', async ({ cdpPage: page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto(url);
  await expect(page.getByTestId('total-sales')).toHaveText('¥128,600');
  await expect(page.getByTestId('order-count')).toHaveText('326');
  await expect(page.getByTestId('trend-chart')).toBeVisible();
  const title = await page.locator('h1').evaluate((node) => ({ fontSize: getComputedStyle(node).fontSize, fontWeight: getComputedStyle(node).fontWeight }));
  expect(title).toEqual({ fontSize: '40px', fontWeight: '600' });
  const panel = await page.locator('.chart-panel').boundingBox();
  expect(panel?.width).toBe(1168);
  expect(panel?.height).toBe(480);
  const metrics = await page.locator('.metric strong').first().evaluate((node) => ({ fontSize: getComputedStyle(node).fontSize, color: getComputedStyle(node).color }));
  expect(metrics).toEqual({ fontSize: '42px', color: 'rgb(55, 213, 255)' });
  await testInfo.attach('dom-metrics', { body: JSON.stringify({ title, panel, metrics }, null, 2), contentType: 'application/json' });
  await expect(page).toHaveScreenshot('demo-pre.png', { animations: 'disabled', maxDiffPixelRatio: 0.01 });
  expect(errors).toEqual([]);
});

test('DEMO-FLOW-001 empty and error states', async ({ cdpPage: page }) => {
  await page.goto(`${url}/?mockScenario=empty`);
  await expect(page.getByTestId('empty-trend')).toHaveText('暂无趋势数据');
  await expect(page.getByTestId('total-sales')).toHaveText('¥0');
  await page.goto(`${url}/?mockScenario=error`);
  await expect(page.getByRole('alert')).toContainText('Mock 服务异常');
  await expect(page.getByRole('button', { name: '重试' })).toBeVisible();
});
```

- [ ] **Step 3: 启动独立 Chrome 与应用，先确认无基线时失败**

使用独立用户目录启动 Chrome，开启 `--remote-debugging-port=9222`；另一个终端运行 `npm run dev`。

Run: `npm run test:acceptance:pre`
Expected: 功能和 DOM 断言执行；截图因基线不存在而 FAIL。CDP 不可连接时应 FAIL/未执行，不能跳过。

- [ ] **Step 4: 人工检查首图后生成基线并复验**

Run:

```bash
npm run test:acceptance:pre -- --update-snapshots
npm run test:acceptance:pre
```

Expected: 第一次生成基线，第二次 2 个测试 PASS。人工核对首图是否符合 `ui-spec.md`；这只是模拟约束回归基线，不是 MasterGo 还原证明。

- [ ] **Step 5: 按真实结果更新 pre-report.md**

报告包含 Node/Chrome 版本、APP_URL、CDP_ENDPOINT、两个 case 结果、截图阈值、实际 DOM 值、JSON/HTML 路径和“MasterGo 未验收”。若失败，不写成通过。

- [ ] **Step 6: 按需提交检查点**

```bash
git add playwright.config.ts tests/acceptance docs/requirements/demo/acceptance/pre-report.md
git commit -m "test: add pre-integration CDP acceptance" -m "Co-Authored-By: Kimi"
```

---

### Task 15: 实现联调后 HTTP 验收

**Files:**
- Create: `tests/acceptance/demo.post.spec.ts`
- Create: `tests/acceptance/demo.post.spec.ts-snapshots/demo-post-chromium-darwin.png`（由首次基线命令生成）
- Modify: `docs/requirements/demo/acceptance/post-report.md`
- Modify: `docs/requirements/demo/progress.md`

- [ ] **Step 1: 写真实 HTTP 网络与 DOM 断言**

`tests/acceptance/demo.post.spec.ts`：

```ts
import { expect, test } from './cdp';

const appUrl = process.env.APP_URL || 'http://127.0.0.1:8080';
const apiUrl = process.env.API_URL || 'http://127.0.0.1:3100';

test('DEMO-API-001 HTTP DTO integration', async ({ cdpPage: page }, testInfo) => {
  const errors: string[] = [];
  const responses: Array<{ url: string; status: number }> = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', (response) => { if (response.url().startsWith(apiUrl)) responses.push({ url: response.url(), status: response.status() }); });
  await page.goto(appUrl);
  await expect(page.getByTestId('total-sales')).toHaveText('¥256,800');
  await expect(page.getByTestId('order-count')).toHaveText('652');
  await expect(page.getByTestId('trend-chart')).toBeVisible();
  await expect.poll(() => responses.length).toBe(2);
  expect(responses.every((response) => response.status === 200)).toBe(true);
  expect(responses.some((response) => response.url.endsWith('/api/summary'))).toBe(true);
  expect(responses.some((response) => response.url.endsWith('/api/trend'))).toBe(true);
  await testInfo.attach('network', { body: JSON.stringify(responses, null, 2), contentType: 'application/json' });
  await expect(page).toHaveScreenshot('demo-post.png', { animations: 'disabled', maxDiffPixelRatio: 0.01 });
  expect(errors).toEqual([]);
});
```

- [ ] **Step 2: 启动 HTTP 模式和 fixture，生成并复核基线**

Run in separate terminals:

```bash
node scripts/fixtures/http-server.mjs
npm run dev:http
```

保持独立 CDP Chrome 运行，然后执行：

```bash
npm run test:acceptance:post -- --update-snapshots
npm run test:acceptance:post
```

Expected: 第二次 1 个测试 PASS，网络证据只有 `/api/summary` 和 `/api/trend` 且均为 200。不得把该结果描述成用户真实后端已联调。

- [ ] **Step 3: 更新报告与进度**

`post-report.md` 写明“本地 HTTP fixture 流程通过/失败/未执行”的真实结果、证据路径和真实后端未执行。若 pre 与 post 均通过，`progress.md` 状态改为 `done`；否则按实际阶段使用 `pre-acceptance`、`api-integration`、`post-acceptance` 或 `blocked`。即使示例进入 done，也保留 `DEMO-MANUAL-001` 为真实 MasterGo 未执行，不能写成 MasterGo 已验收。

- [ ] **Step 4: 运行文档校验**

Run: `npm run validate:docs`
Expected: PASS，进度 frontmatter 和索引合法。

- [ ] **Step 5: 按需提交检查点**

```bash
git add tests/acceptance docs/requirements/demo/acceptance/post-report.md docs/requirements/demo/progress.md
git commit -m "test: add post-integration CDP acceptance" -m "Co-Authored-By: Kimi"
```

---

### Task 16: 编写版本化依赖手册和已核实 API 清单

**Files:**
- Create: `docs/knowledge/dependencies/react-17.md`
- Create: `docs/knowledge/dependencies/antd-4.12.md`
- Create: `docs/knowledge/dependencies/echarts-5.md`
- Create: `docs/knowledge/dependencies/dayjs.md`
- Create: `docs/knowledge/dependencies/moment.md`
- Create: `docs/knowledge/dependencies/typescript.md`
- Create: `docs/knowledge/dependencies/webpack-4.md`
- Create: `docs/knowledge/dependencies/api-registry.yaml`
- Create: `docs/knowledge/dependencies/README.md`

- [ ] **Step 1: 先核对版本资料再写手册**

每个手册先查对应版本官方文档、安装包 `package.json` 和类型定义。至少核对本模板实际使用的 API：

```text
React 17: ReactDOM.render、useState/useEffect/useRef/useCallback、PropsWithChildren；明确没有 React 18 createRoot。
Ant Design 4.12: Button、DatePicker 默认 Moment、antd/dist/antd.css；明确不使用 Ant Design 5 token/CSS-in-JS 文档。
ECharts 5: echarts/core、echarts.use、init、setOption、resize、dispose、CanvasRenderer；按需导入路径必须与 5.6.0 包一致。
Day.js: dayjs(string).format、插件需 dayjs.extend；明确对象与 Moment 不互通。
Moment: moment(string).format、仅兼容用途；不得在新业务工具中替代 Day.js。
TypeScript: strict、interface、unknown 收窄、项目类型检查命令。
webpack 4: DefinePlugin、babel-loader、HtmlWebpackPlugin 4、devServer；不得复制 webpack 5 的 asset modules 配置。
```

每个文件按“版本与来源 / 导入与签名 / 本项目配方 / 错误写法 / 最佳实践”组织。示例代码必须与 `src` 和 `webpack.config.js` 完全一致；不得加入未核实的“推荐 API”。官方来源使用对应版本文档或源码 tag 链接，不能只写库首页。

- [ ] **Step 2: 写机器可读 API 清单**

`api-registry.yaml` 每条记录采用以下结构，至少覆盖 Step 1 列出的 API：

```yaml
schema_version: 1
packages:
  - package: react
    version: 17.0.2
    apis:
      - name: hooks
        import: "import { useCallback, useEffect, useRef, useState } from 'react'"
        signature: "useState(initial); useEffect(effect, deps); useRef(initial); useCallback(fn, deps)"
        source: "https://github.com/facebook/react/blob/v17.0.2/packages/react/src/ReactHooks.js"
      - name: PropsWithChildren
        import: "import { PropsWithChildren } from 'react'"
        signature: "PropsWithChildren<P> = P & { children?: ReactNode }"
        source: "https://github.com/DefinitelyTyped/DefinitelyTyped/blob/master/types/react/v17/index.d.ts"
  - package: react-dom
    version: 17.0.2
    apis:
      - name: render
        import: "import ReactDOM from 'react-dom'"
        signature: "ReactDOM.render(element, container)"
        source: "https://github.com/facebook/react/blob/v17.0.2/packages/react-dom/src/client/ReactDOM.js"
  - package: antd
    version: 4.12.3
    apis:
      - name: Button
        import: "import { Button } from 'antd'"
        signature: "<Button onClick={handler} loading={boolean}>text</Button>"
        source: "https://github.com/ant-design/ant-design/blob/4.12.3/components/button/button.tsx"
      - name: DatePicker-Moment-default
        import: "import { DatePicker } from 'antd'"
        signature: "DatePicker value uses moment.Moment by default"
        source: "https://github.com/ant-design/ant-design/blob/4.12.3/components/date-picker/index.en-US.md"
      - name: global-css
        import: "import 'antd/dist/antd.css'"
        signature: "side-effect CSS import"
        source: "https://github.com/ant-design/ant-design/blob/4.12.3/package.json"
  - package: echarts
    version: 5.6.0
    apis:
      - name: modular-imports
        import: "import * as echarts from 'echarts/core'; echarts.use([...])"
        signature: "register charts, components and CanvasRenderer before init"
        source: "https://echarts.apache.org/handbook/en/basics/import/"
      - name: lifecycle
        import: "import * as echarts from 'echarts/core'"
        signature: "echarts.init(element); chart.setOption(option); chart.resize(); chart.dispose()"
        source: "https://echarts.apache.org/en/api.html#echarts.init"
  - package: dayjs
    version: 1.11.13
    apis:
      - name: parse-format
        import: "import dayjs from 'dayjs'"
        signature: "dayjs(value).format('YYYY-MM-DD HH:mm')"
        source: "https://day.js.org/docs/en/displaying/format"
      - name: plugins
        import: "import plugin from 'dayjs/plugin/pluginName'; dayjs.extend(plugin)"
        signature: "dayjs.extend(plugin)"
        source: "https://day.js.org/docs/en/plugin/loading-into-browser"
  - package: moment
    version: 2.30.1
    apis:
      - name: parse-format
        import: "import moment from 'moment'"
        signature: "moment(value).format('YYYY-MM-DD HH:mm')"
        source: "https://momentjs.com/docs/#/displaying/format/"
  - package: typescript
    version: 5.9.3
    apis:
      - name: strict-checking
        import: "tsconfig.json compilerOptions.strict = true"
        signature: "tsc --noEmit"
        source: "https://www.typescriptlang.org/tsconfig/strict.html"
  - package: webpack
    version: 4.47.0
    apis:
      - name: DefinePlugin
        import: "const { DefinePlugin } = require('webpack')"
        signature: "new DefinePlugin({ CONSTANT: JSON.stringify(value) })"
        source: "https://v4.webpack.js.org/plugins/define-plugin/"
```

执行时必须打开并核对每个来源；若链接失效，使用对应版本安装包类型定义或源码 tag 替换，不得保留未核实链接。`docs/knowledge/dependencies/README.md` 解释“先查手册和 registry；未收录先核实补充；清单是防幻觉约束而非绝对保证”。

- [ ] **Step 3: 验证文档链接和项目 API 用法**

Run: `npm run validate:docs && npm run typecheck && npm test`
Expected: 全部 PASS。人工抽查 registry 中每条 import/signature 能在手册或对应版本类型定义中找到；发现不一致先改文档，不改源码迎合错误文档。

- [ ] **Step 4: 按需提交检查点**

```bash
git add docs/knowledge/dependencies
git commit -m "docs: add version-pinned dependency references" -m "Co-Authored-By: Kimi"
```

---

### Task 17: 编写使用说明并执行最终验证

**Files:**
- Create: `README.md`
- Modify: `docs/requirements/demo/progress.md`
- Modify: `docs/requirements/demo/acceptance/pre-report.md`
- Modify: `docs/requirements/demo/acceptance/post-report.md`

- [ ] **Step 1: 写完整 README**

包含以下可直接执行内容：

````markdown
# Big Screen Workflow

可复用 Claude Code 大屏开发模板。先读 `CLAUDE.md` 和设计文档。

## 环境

Node 22、npm、可访问的 MasterGo MCP、独立 Chrome CDP（仅验收需要）。

```bash
npm install
npm run dev
```

打开 `http://127.0.0.1:8080`。默认 Mock；`?mockScenario=empty` 和 `?mockScenario=error` 验证状态。

## 新需求

在 Claude Code 输入 `/feature-flow <MasterGo链接> <业务目标>`。流程在需求基线和实施计划两处等待确认，不自动提交 Git。

可独立使用 `/grill-me`、`/mastergo-ui`、`/acceptance-criteria`、`/progress-tracker`、`/experience-recorder`、`/cdp-acceptance`。

## 验证

```bash
npm run verify
```

CDP 验收需先以 `--remote-debugging-port=9222` 和独立用户目录启动 Chrome。联调前在终端 1 运行 `npm run dev`，在终端 2 运行 `npm run test:acceptance:pre`。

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

HTTP fixture 不是用户真实后端。真实 MasterGo 与真实后端只有实际执行并留存证据后才能标记通过。
````

- [ ] **Step 2: 执行完整非浏览器验证**

Run: `npm run verify`
Expected: 文档校验、七技能校验、类型检查、全部单元测试和生产构建全部 PASS。任何命令失败都必须修复或如实报告，不得跳过。

- [ ] **Step 3: 再执行两阶段 CDP 验证**

在独立 Chrome、应用和 fixture 按前述模式运行后执行：

```bash
npm run test:acceptance:pre
npm run test:acceptance:post
```

Expected: pre 2 个测试 PASS，post 1 个测试 PASS。若环境未提供，报告“未执行”，不能用 `npm run verify` 代替。

- [ ] **Step 4: 更新最终报告与状态**

报告列出实际 Node/npm/Chrome 版本、命令结果、证据路径、真实 MasterGo 未执行、真实用户后端未执行和人工验收项。只有当前示例要求且实际通过的检查才可支撑 `done`；任何必需检查失败则改为 `blocked` 并保存 `resume_status`。

- [ ] **Step 5: 最终按需提交检查点**

```bash
git add README.md docs/requirements/demo
git commit -m "docs: add template usage and verification results" -m "Co-Authored-By: Kimi"
```

---

## 完成定义

- 七个技能通过结构校验，主流程包含两道确认门和两阶段验收。
- 需求模板、demo 档案、硬约束、知识库和依赖手册齐全，链接与 YAML 校验通过。
- React 17 + webpack 4 + TypeScript 工程可构建，1920×1080 缩放与两类适配器有测试。
- 联调前 CDP 覆盖成功/空/错和 UI 指标，联调后 CDP 覆盖本地 HTTP 网络与 DTO 映射。
- 所有报告如实区分通过、失败、未执行；真实 MasterGo 和用户真实后端没有输入时保持未验收。
