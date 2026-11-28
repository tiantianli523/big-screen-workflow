import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

const TYPES = ['constraint', 'practice', 'pitfall', 'dependency', 'interface'] as const;

function collectMarkdown(directory: string, prefix = ''): Array<{ file: string; relative: string }> {
  const files: Array<{ file: string; relative: string }> = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectMarkdown(path, relative));
    } else if (entry.isFile() && entry.name.endsWith('.md') && entry.name !== 'README.md') {
      files.push({ file: path, relative });
    }
  }
  return files;
}

function frontmatter(markdown: string): Record<string, unknown> | undefined {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(markdown);
  if (!match) return undefined;
  try {
    const value: unknown = parse(match[1]);
    return typeof value === 'object' && value !== null && !Array.isArray(value)
      ? value as Record<string, unknown>
      : undefined;
  } catch {
    return undefined;
  }
}

const isText = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;

/**
 * 知识库可复用性校验：每条知识必须有元数据、被索引，且名称唯一。
 * 目标不是限制写作，而是保证后续开发能被检索到。
 */
export function validateKnowledgeBase(repositoryRoot: string): string[] {
  const directory = join(repositoryRoot, 'docs/knowledge');
  const errors: string[] = [];
  let index = '';
  try {
    index = readFileSync(join(directory, 'README.md'), 'utf8');
  } catch {
    return ['docs/knowledge/README.md: index is required'];
  }

  const names = new Map<string, string>();
  for (const { file, relative } of collectMarkdown(directory)) {
    const markdown = readFileSync(file, 'utf8');
    const meta = frontmatter(markdown);
    const label = `docs/knowledge/${relative}`;
    if (!meta) {
      errors.push(`${label}: frontmatter is required`);
      continue;
    }
    const name = meta.name;
    if (!isText(name) || !/^[a-z0-9-]+$/.test(name)) {
      errors.push(`${label}: name must be kebab-case`);
    } else if (names.has(name)) {
      errors.push(`${label}: duplicate name ${name} (also in ${names.get(name)})`);
    } else {
      names.set(name, relative);
    }
    if (!isText(meta.description) || meta.description.trim().length < 10) {
      errors.push(`${label}: description must be at least 10 characters`);
    }
    if (!TYPES.includes(meta.type as typeof TYPES[number])) {
      errors.push(`${label}: type must be one of ${TYPES.join(', ')}`);
    }
    const tags = meta.tags;
    if (!Array.isArray(tags) || tags.length === 0 || !tags.every(isText)) {
      errors.push(`${label}: tags must be a non-empty array of strings`);
    }
    if (!isText(meta.verified_on) || !/^\d{4}-\d{2}-\d{2}$/.test(meta.verified_on)) {
      errors.push(`${label}: verified_on must be YYYY-MM-DD`);
    }
    if (!index.includes(`](${relative})`)) {
      errors.push(`${label}: must be linked from the knowledge index (docs/knowledge/README.md)`);
    }
  }
  return errors;
}
