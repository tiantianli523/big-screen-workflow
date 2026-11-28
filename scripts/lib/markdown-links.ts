import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export function shouldSkipMarkdownDirectory(name: string): boolean {
  return name === 'node_modules' || name === 'worktrees';
}

export function findMarkdownLinks(markdown: string): string[] {
  const links: string[] = [];
  const withoutInlineCode = markdown
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`\r\n]*`/g, '');
  const pattern = /\[[^\]]*\]\(\s*<?([^)>\s]+)>?(?:\s+[^)]*)?\)/g;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(withoutInlineCode)) !== null) {
    const target = match[1];
    if (/^(?:https?:|mailto:|#)/i.test(target) || target.split('#', 1)[0] === '') {
      continue;
    }
    links.push(target);
  }

  return links;
}

export function missingRelativeLink(sourceFile: string, target: string): boolean {
  const path = target.split('#', 1)[0];
  if (path === '') {
    return false;
  }
  return !existsSync(resolve(dirname(sourceFile), path));
}
