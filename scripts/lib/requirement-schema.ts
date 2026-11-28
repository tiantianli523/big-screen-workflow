export const ALLOWED_STATUSES = [
  'draft',
  'baseline-review',
  'planning',
  'plan-review',
  'in-progress',
  'pre-acceptance',
  'awaiting-api',
  'api-integration',
  'post-acceptance',
  'blocked',
  'done',
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isNonEmptyStringArray(value: unknown): value is string[] {
  if (!Array.isArray(value) || value.length === 0) {
    return false;
  }
  for (let index = 0; index < value.length; index += 1) {
    if (!isNonEmptyString(value[index])) {
      return false;
    }
  }
  return true;
}

function isAllowed(value: unknown, allowed: readonly string[]): value is string {
  return typeof value === 'string' && allowed.includes(value);
}

export function validateProgress(value: unknown): string[] {
  if (!isRecord(value)) {
    return ['progress must be an object.'];
  }

  const errors: string[] = [];
  for (const field of ['requirement_id', 'current_task', 'next_action', 'updated_at']) {
    if (!isNonEmptyString(value[field])) {
      errors.push(`${field} must be a non-empty string.`);
    }
  }

  if (!isAllowed(value.status, ALLOWED_STATUSES)) {
    errors.push(`status must be one of: ${ALLOWED_STATUSES.join(', ')}.`);
  }
  if (value.status === 'blocked' && !isNonEmptyString(value.resume_status)) {
    errors.push('resume_status must be a non-empty string when status is blocked.');
  }

  return errors;
}

export function validateUiTokens(value: unknown): string[] {
  if (!isRecord(value)) {
    return ['UI tokens must be an object.'];
  }

  const errors: string[] = [];
  if (value.schema_version !== 1) {
    errors.push('schema_version must be 1.');
  }
  if (!isNonEmptyString(value.requirement_id)) {
    errors.push('requirement_id must be a non-empty string.');
  }

  const design = value.design;
  if (!isRecord(design) || design.width !== 1920) {
    errors.push('design.width must be 1920.');
  }
  if (!isRecord(design) || design.height !== 1080) {
    errors.push('design.height must be 1080.');
  }

  const source = value.source;
  if (!isRecord(source)) {
    errors.push('source.type must be mastergo or simulated.');
  } else if (source.type === 'mastergo') {
    if (!isNonEmptyString(source.file_id)) {
      errors.push('source.file_id must be a non-empty string for mastergo sources.');
    }
    if (!isNonEmptyString(source.layer_id)) {
      errors.push('source.layer_id must be a non-empty string for mastergo sources.');
    }
  } else if (source.type === 'simulated') {
    if (!isNonEmptyString(source.reference)) {
      errors.push('source.reference must be a non-empty string for simulated sources.');
    }
  } else {
    errors.push('source.type must be mastergo or simulated.');
  }

  return errors;
}

export function validateAcceptance(value: unknown): string[] {
  if (!isRecord(value)) {
    return ['acceptance must be an object.'];
  }

  const errors: string[] = [];
  if (value.schema_version !== 1) {
    errors.push('schema_version must be 1.');
  }
  if (!isNonEmptyString(value.requirement_id)) {
    errors.push('requirement_id must be a non-empty string.');
  }
  if (!Array.isArray(value.cases) || value.cases.length === 0) {
    errors.push('cases must be a non-empty array.');
    return errors;
  }

  const ids = new Set<string>();
  for (let index = 0; index < value.cases.length; index += 1) {
    const testCase = value.cases[index];
    const path = `cases[${index}]`;
    if (!isRecord(testCase)) {
      errors.push(`${path} must be an object.`);
      continue;
    }

    if (!isNonEmptyString(testCase.id)) {
      errors.push(`${path}.id must be a non-empty string.`);
    } else if (ids.has(testCase.id)) {
      errors.push(`${path}.id must be unique; duplicate id: ${testCase.id}.`);
    } else {
      ids.add(testCase.id);
    }

    if (!isAllowed(testCase.phase, ['pre', 'post', 'both'])) {
      errors.push(`${path}.phase must be pre, post, or both.`);
    }
    for (const field of ['requirement_ref', 'title']) {
      if (!isNonEmptyString(testCase[field])) {
        errors.push(`${path}.${field} must be a non-empty string.`);
      }
    }
    if (!isAllowed(testCase.automation, ['cdp', 'manual'])) {
      errors.push(`${path}.automation must be cdp or manual.`);
    }
    for (const field of ['preconditions', 'steps', 'expected', 'evidence']) {
      const items = testCase[field];
      if (!isNonEmptyStringArray(items)) {
        errors.push(`${path}.${field} must be a non-empty array of non-empty strings.`);
      }
    }
  }

  return errors;
}
