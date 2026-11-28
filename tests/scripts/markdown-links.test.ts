import assert from 'node:assert/strict';
import test from 'node:test';
import { findMarkdownLinks, missingRelativeLink, shouldSkipMarkdownDirectory } from '../../scripts/lib/markdown-links';

test('findMarkdownLinks returns only relative file links', () => {
  const markdown = '[a](https://example.com) [b](#local) [c](../guide.md#part)';
  assert.deepEqual(findMarkdownLinks(markdown), ['../guide.md#part']);
});

test('missingRelativeLink resolves targets from the source file directory', () => {
  assert.equal(missingRelativeLink('/tmp/docs/a.md', '../missing.md'), true);
});

test('findMarkdownLinks ignores link examples in inline code', () => {
  assert.deepEqual(findMarkdownLinks('Use `[需求名](requirement-id/)` in the index.'), []);
});

test('findMarkdownLinks ignores link examples in fenced code blocks', () => {
  const markdown = '```ts\nconst example = "[a](../guide.md#part)";\n```\n[real](../real.md)';
  assert.deepEqual(findMarkdownLinks(markdown), ['../real.md']);
});

test('Markdown traversal skips generated dependencies and nested worktrees', () => {
  assert.equal(shouldSkipMarkdownDirectory('node_modules'), true);
  assert.equal(shouldSkipMarkdownDirectory('worktrees'), true);
  assert.equal(shouldSkipMarkdownDirectory('skills'), false);
  assert.equal(shouldSkipMarkdownDirectory('rules'), false);
});
