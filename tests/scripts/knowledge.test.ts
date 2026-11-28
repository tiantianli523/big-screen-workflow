import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateKnowledgeBase } from '../../scripts/lib/knowledge';

function makeBase(entries: Array<{ path: string; content: string }>, index: string): string {
  const root = mkdtempSync(join(tmpdir(), 'knowledge-'));
  mkdirSync(join(root, 'docs/knowledge'), { recursive: true });
  writeFileSync(join(root, 'docs/knowledge/README.md'), index);
  for (const entry of entries) {
    const file = join(root, 'docs/knowledge', entry.path);
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, entry.content);
  }
  return root;
}

const validEntry = `---
name: font-loading-boundary
description: 设计字体缺失时的视觉验收边界与处理方式
type: pitfall
tags: [font, visual-acceptance]
verified_on: 2026-11-25
---
# 字体边界
`;

test('valid knowledge base returns no errors', () => {
  const root = makeBase([{ path: 'pitfalls/font-loading-boundary.md', content: validEntry }], '# 知识库\n\n- [字体边界](pitfalls/font-loading-boundary.md)\n');
  try {
    assert.deepEqual(validateKnowledgeBase(root), []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('entry without frontmatter is rejected', () => {
  const root = makeBase([{ path: 'pitfalls/no-meta.md', content: '# 无元数据\n' }], '# 知识库\n\n- [无](pitfalls/no-meta.md)\n');
  try {
    const errors = validateKnowledgeBase(root).join('\n');
    assert.match(errors, /no-meta\.md.*frontmatter/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('entry missing index link is rejected', () => {
  const root = makeBase([{ path: 'pitfalls/font-loading-boundary.md', content: validEntry }], '# 知识库\n');
  try {
    const errors = validateKnowledgeBase(root).join('\n');
    assert.match(errors, /font-loading-boundary\.md.*index/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('invalid type, tags and date are rejected', () => {
  const entry = `---
name: bad-entry
description: 描述太短
type: random
tags: []
verified_on: yesterday
---
# bad
`;
  const root = makeBase([{ path: 'practices/bad-entry.md', content: entry }], '# 知识库\n\n- [bad](practices/bad-entry.md)\n');
  try {
    const errors = validateKnowledgeBase(root).join('\n');
    assert.match(errors, /bad-entry\.md.*description/);
    assert.match(errors, /bad-entry\.md.*type/);
    assert.match(errors, /bad-entry\.md.*tags/);
    assert.match(errors, /bad-entry\.md.*verified_on/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('duplicate names are rejected', () => {
  const second = validEntry.replace('name: font-loading-boundary', 'name: font-loading-boundary');
  const root = makeBase(
    [
      { path: 'pitfalls/font-loading-boundary.md', content: validEntry },
      { path: 'practices/font-loading-boundary.md', content: second },
    ],
    '# 知识库\n\n- [a](pitfalls/font-loading-boundary.md)\n- [b](practices/font-loading-boundary.md)\n',
  );
  try {
    assert.match(validateKnowledgeBase(root).join('\n'), /duplicate name/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
