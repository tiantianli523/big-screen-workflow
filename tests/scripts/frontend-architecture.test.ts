import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateFrontendArchitecture } from '../../scripts/lib/frontend-architecture';

function makeRepo(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'frontend-arch-'));
  for (const [path, content] of Object.entries(files)) {
    const file = join(root, path);
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, content);
  }
  return root;
}

const pageOk = `import React from 'react';
import styles from './workOrder.module.css';
import { useWorkOrderDashboard } from './hooks/useWorkOrderDashboard';
export function WorkOrderPage() {
  const { dashboard } = useWorkOrderDashboard();
  return <div className={styles.page} data-testid="wo-page">{dashboard.total}</div>;
}
`;

test('module css + hooks data access is accepted', () => {
  const root = makeRepo({ 'src/pages/workOrder/WorkOrderPage.tsx': pageOk });
  try {
    assert.deepEqual(validateFrontendArchitecture(root), []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('global css import in page code is rejected', () => {
  const root = makeRepo({
    'src/pages/workOrder/WorkOrderPage.tsx': pageOk.replace("import styles from './workOrder.module.css';", "import './workOrder.css';"),
  });
  try {
    assert.match(validateFrontendArchitecture(root).join('\n'), /module\.css/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('component importing adapters or services directly is rejected', () => {
  const root = makeRepo({
    'src/pages/workOrder/WorkOrderPage.tsx': pageOk,
    'src/pages/workOrder/components/AlarmList.tsx': `import React from 'react';
import { workOrderService } from '../../../services/workOrder';
export function AlarmList() { return <div>{workOrderService ? 1 : 0}</div>; }
`,
  });
  try {
    const errors = validateFrontendArchitecture(root).join('\n');
    assert.match(errors, /AlarmList\.tsx.*hooks/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('components may import contract types only', () => {
  const root = makeRepo({
    'src/pages/workOrder/WorkOrderPage.tsx': pageOk,
    'src/pages/workOrder/components/AlarmList.tsx': `import React from 'react';
import type { AlarmItem } from '../../../services/contracts/workOrder';
export function AlarmList({ items }: { items: AlarmItem[] }) { return <div>{items.length}</div>; }
`,
  });
  try {
    assert.deepEqual(validateFrontendArchitecture(root), []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('legacy allowlisted files stay compatible', () => {
  const root = makeRepo({
    'src/App.tsx': "import './pages/selfService/selfService.css';\nexport default function App() { return null; }\n",
    'src/index.tsx': "import './styles.css';\nexport {};\n",
  });
  try {
    assert.deepEqual(validateFrontendArchitecture(root), []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
