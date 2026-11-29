const ASSET_KINDS = [
  'page-preview',
  'component-preview',
  'special-preview',
  'icon',
  'background',
  'decoration',
  'font',
  'baseline',
] as const;

const ASSET_STATUSES = ['archived', 'unavailable', 'missing', 'damaged'] as const;
const CHECK_TYPES = ['visual', 'geometry', 'computed-style', 'resource', 'font'] as const;

type RecordValue = Record<string, unknown>;

function isRecord(value: unknown): value is RecordValue {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function records(value: unknown): RecordValue[] {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter(isText) : [];
}

function isSafeArchivePath(value: unknown): value is string {
  return isText(value)
    && value.startsWith('assets/')
    && !value.startsWith('/')
    && !value.split('/').includes('..');
}

export function validateDesignManifest(value: unknown): string[] {
  if (!isRecord(value)) return ['design manifest must be an object.'];

  const errors: string[] = [];
  if (value.schema_version !== 1) errors.push('schema_version must be 1.');
  if (!isText(value.requirement_id)) errors.push('requirement_id must be a non-empty string.');
  if (!Array.isArray(value.assets)) {
    errors.push('assets must be an array.');
    return errors;
  }

  const ids = new Set<string>();
  for (let index = 0; index < value.assets.length; index += 1) {
    const asset = value.assets[index];
    const path = `assets[${index}]`;
    if (!isRecord(asset)) {
      errors.push(`${path} must be an object.`);
      continue;
    }

    if (!isText(asset.id)) {
      errors.push(`${path}.id must be a non-empty string.`);
    } else if (ids.has(asset.id)) {
      errors.push(`${path}.id must be unique; duplicate id: ${asset.id}.`);
    } else {
      ids.add(asset.id);
    }

    if (!ASSET_KINDS.includes(asset.kind as typeof ASSET_KINDS[number])) {
      errors.push(`${path}.kind must be one of: ${ASSET_KINDS.join(', ')}.`);
    }
    if (!ASSET_STATUSES.includes(asset.status as typeof ASSET_STATUSES[number])) {
      errors.push(`${path}.status must be one of: ${ASSET_STATUSES.join(', ')}.`);
    }
    for (const field of ['source_layer_id', 'name']) {
      if (!isText(asset[field])) errors.push(`${path}.${field} must be a non-empty string or unknown.`);
    }

    if (asset.status === 'archived' && !isSafeArchivePath(asset.path)) {
      errors.push(`${path}.path must be a safe relative assets/ path for archived resources.`);
    }
    if (asset.status !== 'archived' && !isText(asset.reason)) {
      errors.push(`${path}.reason is required when status is not archived.`);
    }
    for (const field of ['component_id', 'special_component_id', 'sublayer_id']) {
      if (asset[field] !== undefined && !isText(asset[field])) {
        errors.push(`${path}.${field} must be a non-empty string when provided.`);
      }
    }
  }
  return errors;
}

export function validateSpecialComponentReferences(
  uiTokens: unknown,
  acceptance: unknown,
  manifest: unknown,
): string[] {
  if (!isRecord(uiTokens) || !isRecord(acceptance) || !isRecord(manifest)) return [];

  const errors: string[] = [];
  const assets = records(manifest.assets);
  const assetById = new Map(assets.filter((asset) => isText(asset.id)).map((asset) => [asset.id as string, asset]));
  const cases = records(acceptance.cases);
  const caseById = new Map(cases.filter((testCase) => isText(testCase.id)).map((testCase) => [testCase.id as string, testCase]));
  const components = records(uiTokens.components);
  const componentIds = new Set(components.filter((component) => isText(component.id)).map((component) => component.id as string));

  function requireAsset(reference: unknown, path: string, kinds: string[]): RecordValue | undefined {
    if (!isText(reference) || !assetById.has(reference)) {
      errors.push(`${path} must reference a known manifest asset.`);
      return undefined;
    }
    const asset = assetById.get(reference)!;
    if (!kinds.includes(asset.kind as string)) {
      errors.push(`${path} references ${reference} with unexpected kind ${String(asset.kind)}.`);
    }
    if (asset.status !== 'archived') {
      errors.push(`${path} references ${reference} that is not archived.`);
    }
    return asset;
  }

  for (const [index, component] of components.entries()) {
    const path = `components[${index}]`;
    if (!isText(component.id)) errors.push(`${path}.id must be a non-empty string.`);
    requireAsset(component.preview_asset_id, `${path}.preview_asset_id`, ['component-preview', 'special-preview']);
  }

  for (const [index, special] of records(uiTokens.special_components).entries()) {
    const path = `special_components[${index}]`;
    const specialId = isText(special.id) ? special.id : path;
    if (!isText(special.id)) errors.push(`${path}.id must be a non-empty string.`);
    if (!isText(special.component_id) || !componentIds.has(special.component_id)) {
      errors.push(`${path}.component_id must reference a known component.`);
    }
    requireAsset(special.preview_asset_id, `${path}.preview_asset_id`, ['component-preview', 'special-preview']);
    if (strings(special.triggers).length === 0) errors.push(`${path}.triggers must not be empty.`);

    const layers = records(special.layers);
    if (layers.length === 0) errors.push(`${path}.layers must not be empty.`);
    const layerIds = new Set<string>();
    let hasResources = false;
    let hasFont = false;
    for (const [layerIndex, layer] of layers.entries()) {
      const layerPath = `${path}.layers[${layerIndex}]`;
      if (!isText(layer.id)) {
        errors.push(`${layerPath}.id must be a non-empty string.`);
      } else if (layerIds.has(layer.id)) {
        errors.push(`${layerPath}.id must be unique within ${specialId}.`);
      } else {
        layerIds.add(layer.id);
      }
      if (!isText(layer.role)) errors.push(`${layerPath}.role must be a non-empty string.`);
      if (layer.preview_asset_id !== undefined) {
        requireAsset(layer.preview_asset_id, `${layerPath}.preview_asset_id`, ['special-preview']);
      }
      const resourceIds = strings(layer.resource_asset_ids);
      hasResources ||= resourceIds.length > 0;
      hasFont ||= layer.role === 'font';
      for (const resourceId of resourceIds) {
        requireAsset(resourceId, `${layerPath}.resource_asset_ids`, ['icon', 'background', 'decoration', 'font']);
      }
    }

    const relatedCases = strings(special.acceptance_case_ids).map((caseId) => {
      const testCase = caseById.get(caseId);
      if (!testCase) {
        errors.push(`${path}.acceptance_case_ids references unknown case ${caseId}.`);
        return undefined;
      }
      if (testCase.special_component_id !== specialId) {
        errors.push(`${path}.acceptance_case_ids case ${caseId} has mismatched special_component_id.`);
      }
      return testCase;
    }).filter((testCase): testCase is RecordValue => testCase !== undefined);
    if (strings(special.acceptance_case_ids).length === 0) {
      errors.push(`${path}.acceptance_case_ids must not be empty.`);
    }

    const coveredLayers = new Set(relatedCases.flatMap((testCase) => strings(testCase.layer_ids)));
    for (const layerId of layerIds) {
      if (!coveredLayers.has(layerId)) errors.push(`${path} layer ${layerId} is not covered by an acceptance case.`);
    }
    const checks = new Set(relatedCases.flatMap((testCase) => strings(testCase.check_types)));
    for (const check of ['visual', 'geometry', 'computed-style']) {
      if (!checks.has(check)) errors.push(`${path} requires a ${check} acceptance check.`);
    }
    if (hasResources && !checks.has('resource')) errors.push(`${path} requires a resource acceptance check.`);
    if (hasFont && !checks.has('font')) errors.push(`${path} requires a font acceptance check.`);

    for (const testCase of relatedCases) {
      for (const check of strings(testCase.check_types)) {
        if (!CHECK_TYPES.includes(check as typeof CHECK_TYPES[number])) {
          errors.push(`${path} case ${String(testCase.id)} has unknown check type ${check}.`);
        }
      }
      for (const assetId of strings(testCase.design_asset_ids)) {
        if (!assetById.has(assetId)) errors.push(`${path} case ${String(testCase.id)} references unknown design asset ${assetId}.`);
      }
    }
  }
  return errors;
}
