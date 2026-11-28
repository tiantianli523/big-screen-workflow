type RecordValue = Record<string, unknown>;

const isRecord = (value: unknown): value is RecordValue =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const isPositive = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0;

/**
 * 组件级关键 UI 信息校验：每个组件必须固化尺寸、背景、颜色、间距与字体排版。
 * 旧档案没有 components 字段时保持兼容。
 */
export function validateUiComponentMetrics(value: unknown): string[] {
  if (!isRecord(value) || value.components === undefined) return [];
  if (!Array.isArray(value.components)) return ['components must be an array.'];

  const errors: string[] = [];
  for (let index = 0; index < value.components.length; index += 1) {
    const component = value.components[index];
    const path = `components[${index}]`;
    if (!isRecord(component)) {
      errors.push(`${path} must be an object.`);
      continue;
    }
    if (!isText(component.id)) {
      errors.push(`${path}.id must be a non-empty string.`);
      continue;
    }
    const id = component.id as string;
    const metrics = component.metrics;
    if (!isRecord(metrics)) {
      errors.push(`${id}: metrics is required (size/background/colors/spacing/typography).`);
      continue;
    }

    const size = metrics.size;
    if (!isRecord(size) || !isPositive(size.width) || !isPositive(size.height)) {
      errors.push(`${id}: metrics.size.width/height must be positive numbers.`);
    }
    if (!isText(metrics.background)) {
      errors.push(`${id}: metrics.background must be a non-empty string.`);
    }
    const colors = metrics.colors;
    if (!Array.isArray(colors) || colors.filter(isText).length !== colors.length || colors.length === 0) {
      errors.push(`${id}: metrics.colors must be a non-empty array of color strings.`);
    }

    const spacing = metrics.spacing;
    if (!isRecord(spacing) || Object.keys(spacing).length === 0) {
      errors.push(`${id}: metrics.spacing must record padding/gap/margin.`);
    }

    const typography = metrics.typography;
    if (!Array.isArray(typography) || typography.length === 0) {
      errors.push(`${id}: metrics.typography must record at least one text style.`);
    } else {
      for (const [index2, entry] of typography.entries()) {
        const entryPath = `${id}: metrics.typography[${index2}]`;
        if (!isRecord(entry)) {
          errors.push(`${entryPath} must be an object.`);
          continue;
        }
        if (!isPositive(entry.fontSize)) errors.push(`${entryPath}.fontSize must be a positive number.`);
        if (!isPositive(entry.lineHeight)) errors.push(`${entryPath}.lineHeight must be a positive number.`);
        if (!isText(entry.fontFamily)) errors.push(`${entryPath}.fontFamily must be a non-empty string.`);
        if (!isText(entry.color)) errors.push(`${entryPath}.color must be a non-empty string.`);
        if (entry.fontWeight !== undefined && !isPositive(entry.fontWeight)) {
          errors.push(`${entryPath}.fontWeight must be a positive number when provided.`);
        }
      }
    }
  }
  return errors;
}
