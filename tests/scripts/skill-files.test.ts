import assert from 'node:assert/strict';
import test from 'node:test';
import { REQUIRED_SKILLS, validateSkillDocument } from '../../scripts/lib/skill-files';

test('all seven skills are required', () => {
  assert.deepEqual(REQUIRED_SKILLS, [
    'feature-flow', 'grill-me', 'mastergo-ui', 'acceptance-criteria',
    'cdp-acceptance', 'progress-tracker', 'experience-recorder',
  ]);
});

test('skill frontmatter identifies the directory and explains usage', () => {
  const valid = `---\nname: grill-me\ndescription: 中文需求拷问与交互接口澄清\n---\n# Grill\n## 执行步骤\n使用 AskUserQuestion。\n`;
  assert.deepEqual(validateSkillDocument('grill-me', valid), []);
  assert.match(validateSkillDocument('grill-me', valid.replace('name: grill-me', 'name: other')).join('\n'), /name/);
  assert.match(validateSkillDocument('grill-me', '# no frontmatter').join('\n'), /frontmatter/);
});
