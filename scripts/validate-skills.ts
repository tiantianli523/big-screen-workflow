import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { REQUIRED_SKILLS, validateSkillDocument } from './lib/skill-files';

const errors: string[] = [];
for (const skill of REQUIRED_SKILLS) {
  const path = resolve('.claude/skills', skill, 'SKILL.md');
  try {
    errors.push(...validateSkillDocument(skill, readFileSync(path, 'utf8')));
  } catch {
    errors.push(`${skill}: SKILL.md is missing`);
  }
}
let grill = '';
try {
  grill = readFileSync(resolve('.claude/skills/grill-me/SKILL.md'), 'utf8');
} catch {
  // The missing-file error is already reported by the loop above.
}
if (grill.includes('mattpocock-skills:grilling')) {
  errors.push('grill-me must not depend on the global grilling plugin');
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Validated ${REQUIRED_SKILLS.length} skills`);
}
