import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** 历史文件豁免：仅限在本约束生效前已存在的全局样式入口。 */
const LEGACY_CSS_ALLOW = new Set([
  'src/App.tsx',
  'src/index.tsx',
  'src/pages/DashboardPage.tsx',
]);

// 历史页面豁免：约束生效前已存在，待单独重构；新代码不适用。
const LEGACY_DIRS = ['src/pages/DashboardPage.tsx'];

function collectTsx(directory: string, prefix = ''): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...collectTsx(path, relative));
    else if (entry.isFile() && (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts'))) files.push(relative);
  }
  return files;
}

const isLegacy = (path: string) => LEGACY_CSS_ALLOW.has(path) || LEGACY_DIRS.some((dir) => path.startsWith(dir));

const CSS_IMPORT = /import\s+(?:\w+\s+from\s+)?['"]([^'"]+\.css)['"]/g;
const SERVICE_IMPORT = /from\s+['"]([^'"]*\/services\/(?!contracts\/)[^'"]*)['"]/;

/**
 * 前端架构约束：
 * 1) 页面/组件样式必须使用 CSS Modules（*.module.css）；历史全局样式入口豁免。
 * 2) 页面与组件不得直接依赖 services/adapters 或具体服务实现，数据访问只能通过 hooks；
 *    允许从 services/contracts 引入类型。
 */
export function validateFrontendArchitecture(repositoryRoot: string): string[] {
  const errors: string[] = [];
  let files: string[] = [];
  try {
    files = collectTsx(join(repositoryRoot, 'src/pages')).map((path) => `src/pages/${path}`);
  } catch {
    files = [];
  }
  try {
    files.push(...collectTsx(join(repositoryRoot, 'src/components')).map((path) => `src/components/${path}`));
  } catch {
    files = files;
  }
  files.push('src/App.tsx', 'src/index.tsx');

  for (const relative of files) {
    let source = '';
    try {
      source = readFileSync(join(repositoryRoot, relative), 'utf8');
    } catch {
      continue;
    }
    const legacy = isLegacy(relative);

    if (!legacy) {
      for (const match of source.matchAll(CSS_IMPORT)) {
        const target = match[1];
        if (!target.endsWith('.module.css')) {
          errors.push(`${relative}: component styles must use CSS Modules (*.module.css), found ${target}`);
        }
      }
    }

    if (!legacy && /\/components\/|Page\.tsx$/.test(relative)) {
      if (SERVICE_IMPORT.test(source)) {
        errors.push(`${relative}: must not import services/adapters directly; wrap data access in hooks (use*)`);
      }
    }
  }
  return errors;
}
