import { existsSync, readFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { parse } from 'yaml';
import { validateAcceptance, validateProgress, validateUiTokens } from './requirement-schema';
import { validateDesignManifest, validateSpecialComponentReferences } from './special-component-schema';
import { validateUiComponentMetrics } from './ui-constraints';

export const requiredFiles = [
  'brief.md',
  'requirements.md',
  'ui-spec.md',
  'ui-tokens.yaml',
  'data-contract.md',
  'api-adapter.md',
  'plan.md',
  'progress.md',
  'experience-candidates.md',
  'acceptance/criteria.md',
  'acceptance/cases.yaml',
  'acceptance/pre-report.md',
  'acceptance/post-report.md',
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseProgress(source: string): unknown {
  const match = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(source);
  if (!match) {
    throw new Error('progress.md must start with a YAML frontmatter block.');
  }
  return parse(match[1]);
}

export function validateRequirementDirectory(directory: string): string[] {
  const id = basename(resolve(directory));
  const errors: string[] = [];

  for (const file of requiredFiles) {
    if (!existsSync(join(directory, file))) {
      errors.push(`${id}: missing ${file}`);
    }
  }

  const documents = [
    { file: 'progress.md', parse: parseProgress, validate: validateProgress },
    { file: 'ui-tokens.yaml', parse, validate: validateUiTokens },
    { file: 'assets/manifest.yaml', parse, validate: validateDesignManifest },
    { file: 'acceptance/cases.yaml', parse, validate: validateAcceptance },
  ];
  const values = new Map<string, unknown>();

  for (const document of documents) {
    const filePath = join(directory, document.file);
    if (!existsSync(filePath)) {
      continue;
    }

    try {
      const value: unknown = document.parse(readFileSync(filePath, 'utf8'));
      values.set(document.file, value);
      for (const error of document.validate(value)) {
        errors.push(`${id}/${document.file}: ${error}`);
      }
      if (isRecord(value) && value.requirement_id !== id) {
        errors.push(`${id}/${document.file}: requirement_id mismatch; expected ${id}.`);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      errors.push(`${id}/${document.file}: ${message}`);
    }
  }

  const uiTokens = values.get('ui-tokens.yaml');
  for (const error of validateUiComponentMetrics(uiTokens)) {
    errors.push(`${id}/ui-tokens.yaml: ${error}`);
  }
  const acceptance = values.get('acceptance/cases.yaml');
  const manifest = values.get('assets/manifest.yaml');
  for (const error of validateSpecialComponentReferences(uiTokens, acceptance, manifest)) {
    errors.push(`${id}: ${error}`);
  }

  if (isRecord(manifest) && Array.isArray(manifest.assets)) {
    for (const asset of manifest.assets) {
      if (!isRecord(asset) || asset.status !== 'archived' || typeof asset.path !== 'string') continue;
      if (asset.path.startsWith('assets/') && !asset.path.split('/').includes('..') && !existsSync(join(directory, asset.path))) {
        errors.push(`${id}/assets/manifest.yaml: missing archived asset ${asset.path}`);
      }
    }
  }

  return errors;
}
