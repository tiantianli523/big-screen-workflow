import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { findMarkdownLinks, missingRelativeLink, shouldSkipMarkdownDirectory } from './lib/markdown-links';
import { validateRequirementDirectory } from './lib/requirement-files';
import { validateKnowledgeBase } from './lib/knowledge';
import { validateFrontendArchitecture } from './lib/frontend-architecture';

function collectMarkdownFiles(directory: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory() && !shouldSkipMarkdownDirectory(entry.name)) {
      files.push(...collectMarkdownFiles(path));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      files.push(path);
    }
  }
  return files;
}

const root = process.cwd();
const requirementsDirectory = join(root, 'docs/requirements');
const readmePath = join(requirementsDirectory, 'README.md');
const readme = readFileSync(readmePath, 'utf8');
const requirementIds = readdirSync(requirementsDirectory, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();
const errors: string[] = [];
errors.push(...validateKnowledgeBase(root));
errors.push(...validateFrontendArchitecture(root));

for (const id of requirementIds) {
  if (!readme.includes(`](${id}/)`)) {
    errors.push(`${id}: missing README index link ](${id}/)`);
  }
  errors.push(...validateRequirementDirectory(join(requirementsDirectory, id)));
}

const markdownFiles = collectMarkdownFiles(join(root, 'docs'));
try {
  markdownFiles.push(...collectMarkdownFiles(join(root, '.claude')));
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
    throw error;
  }
}

for (const file of markdownFiles) {
  const markdown = readFileSync(file, 'utf8');
  for (const target of findMarkdownLinks(markdown)) {
    if (missingRelativeLink(file, target)) {
      errors.push(`${relative(root, file)}: missing ${target}`);
    }
  }
}

if (errors.length > 0) {
  for (const error of errors) {
    console.error(error);
  }
  process.exitCode = 1;
} else {
  console.log(`Validated ${requirementIds.length} requirement(s) and Markdown links`);
}
