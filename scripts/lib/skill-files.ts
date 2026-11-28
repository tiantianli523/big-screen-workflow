import { parse } from 'yaml';

export const REQUIRED_SKILLS = [
  'feature-flow', 'grill-me', 'mastergo-ui', 'acceptance-criteria',
  'cdp-acceptance', 'progress-tracker', 'experience-recorder',
] as const;

export function validateSkillDocument(directory: string, markdown: string): string[] {
  const match = markdown.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) return [`${directory}: frontmatter is required`];
  const value: unknown = parse(match[1]);
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return [`${directory}: frontmatter must be an object`];
  }
  const frontmatter = value as Record<string, unknown>;
  const errors: string[] = [];
  if (frontmatter.name !== directory) errors.push(`${directory}: name must equal directory`);
  if (typeof frontmatter.description !== 'string' || frontmatter.description.trim().length < 10) {
    errors.push(`${directory}: description must explain when to use it`);
  }
  if (!markdown.includes('## 执行步骤') && !markdown.includes('## 工作流程')) {
    errors.push(`${directory}: an execution section is required`);
  }
  return errors;
}
