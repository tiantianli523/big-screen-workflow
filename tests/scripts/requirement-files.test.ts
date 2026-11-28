import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateRequirementDirectory } from '../../scripts/lib/requirement-files';

function makeRequirementDirectory(): string {
  const root = mkdtempSync(join(tmpdir(), 'requirement-files-'));
  const directory = join(root, 'demo');
  mkdirSync(join(directory, 'acceptance'), { recursive: true });
  mkdirSync(join(directory, 'assets'), { recursive: true });
  writeFileSync(join(directory, 'assets/manifest.yaml'), `schema_version: 1
requirement_id: demo
assets: []
`);

  for (const file of [
    'brief.md',
    'requirements.md',
    'ui-spec.md',
    'data-contract.md',
    'api-adapter.md',
    'plan.md',
    'experience-candidates.md',
    'acceptance/criteria.md',
    'acceptance/pre-report.md',
    'acceptance/post-report.md',
  ]) {
    writeFileSync(join(directory, file), `# ${file}\n`);
  }

  writeFileSync(join(directory, 'progress.md'), `---
requirement_id: demo
status: in-progress
current_task: T1
next_action: Build
updated_at: 2026-11-21T10:00:00+08:00
---
`);
  writeFileSync(join(directory, 'ui-tokens.yaml'), `schema_version: 1
requirement_id: demo
design:
  width: 1920
  height: 1080
source:
  type: simulated
  reference: ui-spec.md
`);
  writeFileSync(join(directory, 'acceptance/cases.yaml'), `schema_version: 1
requirement_id: demo
cases:
  - id: UI-1
    phase: pre
    requirement_ref: R1
    title: Render
    automation: cdp
    preconditions:
      - Ready
    steps:
      - Open page
    expected:
      - KPI visible
    evidence:
      - Screenshot
`);

  return directory;
}

test('validateRequirementDirectory accepts a complete requirement archive', (context) => {
  const directory = makeRequirementDirectory();
  context.after(() => rmSync(join(directory, '..'), { recursive: true, force: true }));

  assert.deepEqual(validateRequirementDirectory(directory), []);
});

test('validateRequirementDirectory validates a design asset manifest when provided without requiring legacy migration', (context) => {
  const directory = makeRequirementDirectory();
  context.after(() => rmSync(join(directory, '..'), { recursive: true, force: true }));

  writeFileSync(join(directory, 'assets/manifest.yaml'), `schema_version: 1
requirement_id: demo
assets:
  - id: PREVIEW-COMP-MAP
    kind: component-preview
    path: assets/previews/components/map.png
    status: archived
    source_layer_id: "0:1"
    name: 地图
`);
  const errors = validateRequirementDirectory(directory).join('\n');
  assert.match(errors, /missing archived asset.*map\.png/);

  rmSync(join(directory, 'assets/manifest.yaml'));
  assert.doesNotMatch(validateRequirementDirectory(directory).join('\n'), /missing assets\/manifest\.yaml/);
});

test('validateRequirementDirectory reports special component cross-reference errors', (context) => {
  const directory = makeRequirementDirectory();
  context.after(() => rmSync(join(directory, '..'), { recursive: true, force: true }));

  writeFileSync(join(directory, 'ui-tokens.yaml'), `schema_version: 1
requirement_id: demo
design: { width: 1920, height: 1080 }
source: { type: simulated, reference: ui-spec.md }
components:
  - id: COMP-MAP
    source_layer_id: "0:1"
    preview_asset_id: UNKNOWN
`);
  const errors = validateRequirementDirectory(directory).join('\n');
  assert.match(errors, /preview_asset_id.*known manifest asset/);
});

test('validateRequirementDirectory reports missing files and requirement_id mismatches together', (context) => {
  const root = mkdtempSync(join(tmpdir(), 'requirement-files-'));
  const directory = join(root, 'demo');
  mkdirSync(directory);
  context.after(() => rmSync(root, { recursive: true, force: true }));
  writeFileSync(join(directory, 'progress.md'), `---
requirement_id: other
status: in-progress
current_task: T1
next_action: Build
updated_at: 2026-11-21T10:00:00+08:00
---
`);

  const errors = validateRequirementDirectory(directory);
  assert.ok(errors.includes('demo: missing brief.md'));
  assert.ok(errors.some((error) => error.includes('progress.md') && error.includes('requirement_id mismatch')));
  assert.ok(errors.length > 2, 'missing-file checks must not stop after the first error');
});
