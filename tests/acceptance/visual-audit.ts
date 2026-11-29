import { readFileSync, writeFileSync } from 'node:fs';
import type { Page, TestInfo } from '@playwright/test';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

export const VISUAL_THRESHOLD = 0.03;

/**
 * 验收口径（用户 2026-11-29 确认）：同渲染器设计基线。
 * 基线由本地归档的 MasterGo HTML/DSL、资源和字体在同一 Chrome 渲染并归档；
 * 图表层由共享 `chart-spec.json` 的 ECharts 规格渲染（用户确认该层基线不再完全独立于实现），
 * 其余组件仍为设计 DOM 基线；整页与全部组件均以像素差异比 < VISUAL_THRESHOLD 作为通过条件。
 * PAM-SC-SCENE-001 的 totalRatio 为整场景验收值；nonLabelRatio/labelRatio 仅作诊断拆分。
 */
export const PAGE_BASELINE = 'docs/requirements/pam-self-service-screen/assets/baseline/design-baseline.png';

export const HOVER_BUBBLE_BASELINES = {
  'bubble-H01': 'docs/requirements/pam-self-service-screen/assets/baseline/hover-bubble-H01.png',
  'bubble-A01': 'docs/requirements/pam-self-service-screen/assets/baseline/hover-bubble-A01.png',
} as const;

// H01/A01 默认不渲染；缺失时跳过，由 PAM-FLOW-004 / PAM-SC-BUBBLE-001 的 hover 用例覆盖。
export const COMPONENT_IDS = [
  'header-bar', 'filter-bar', 'left-panel', 'operation-metrics',
  'donut-card-single', 'donut-card-multi',
  'chart-checkin', 'chart-boarding', 'chart-flight-control',
  'terminal-scene', 'bottom-table', 'online-users', 'device-panel',
  'device-boarding-pass', 'device-bag-tag', 'device-id-card', 'device-passport', 'device-face', 'device-barcode',
  'gauge-checkin', 'gauge-boarding', 'gauge-flight-control',
  'bubble-H01', 'bubble-A01',
];

function crop(source: PNG, x: number, y: number, width: number, height: number): PNG {
  const out = new PNG({ width, height });
  for (let row = 0; row < height; row += 1) {
    for (let col = 0; col < width; col += 1) {
      const from = ((y + row) * source.width + (x + col)) * 4;
      const to = (row * width + col) * 4;
      out.data[to] = source.data[from];
      out.data[to + 1] = source.data[from + 1];
      out.data[to + 2] = source.data[from + 2];
      out.data[to + 3] = source.data[from + 3];
    }
  }
  return out;
}

function readBaseline(): PNG {
  return PNG.sync.read(readFileSync(PAGE_BASELINE));
}

export interface VisualAuditResult {
  components: Array<{ id: string; ratio: number; diffPixels: number; width: number; height: number; diffPath: string }>;
}

export async function auditFullPage(page: Page, testInfo: TestInfo): Promise<number> {
  const actualBuffer = await page.screenshot();
  const design = readBaseline();
  const actual = PNG.sync.read(actualBuffer);
  if (actual.width !== design.width || actual.height !== design.height) {
    throw new Error(`page dimensions differ: baseline ${design.width}x${design.height}, actual ${actual.width}x${actual.height}`);
  }
  const diff = new PNG({ width: actual.width, height: actual.height });
  const diffPixels = pixelmatch(design.data, actual.data, diff.data, actual.width, actual.height, { threshold: 0.1 });
  const ratio = diffPixels / (actual.width * actual.height);
  const diffBuffer = PNG.sync.write(diff);
  writeFileSync(testInfo.outputPath('page-diff.png'), diffBuffer);
  await testInfo.attach('page-diff', { body: diffBuffer, contentType: 'image/png' });
  await testInfo.attach('page-ratio', { body: JSON.stringify({ ratio, diffPixels }), contentType: 'application/json' });
  return ratio;
}

export interface SceneVisualResult {
  totalRatio: number;
  nonLabelRatio: number;
  labelRatio: number;
  totalDiffPixels: number;
  nonLabelDiffPixels: number;
  labelDiffPixels: number;
  width: number;
  height: number;
}

/**
 * 整场景对比：以同渲染器设计基线的场景区域为基准，包含覆盖在场景之上的气泡/表格等
 * （这些组件另有逐组件 3% 断言）。文字/非文字拆分只作为诊断，不作为通过口径。
 */
export async function auditScene(page: Page, testInfo: TestInfo): Promise<SceneVisualResult> {
  const scene = page.getByTestId('terminal-scene');
  const box = await scene.boundingBox();
  if (!box) throw new Error('missing terminal-scene bounding box');
  const actualBuffer = await page.screenshot({ clip: box });
  await testInfo.attach('scene-actual', { body: actualBuffer, contentType: 'image/png' });
  const actual = PNG.sync.read(actualBuffer);
  const design = crop(readBaseline(), Math.round(box.x), Math.round(box.y), actual.width, actual.height);
  const labelBoxes = await page.evaluate(() => (
    Array.from(document.querySelectorAll('[data-testid^="island-"] span[class*="islandLabel"]')).map((node) => {
      const rect = node.getBoundingClientRect();
      return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
    })
  ));
  const diff = new PNG({ width: actual.width, height: actual.height });
  const totalDiffPixels = pixelmatch(design.data, actual.data, diff.data, actual.width, actual.height, { threshold: 0.1, diffMask: true });
  const labelMask = new Uint8Array(actual.width * actual.height);
  for (const label of labelBoxes) {
    const x0 = Math.max(0, Math.floor(label.x - box.x));
    const y0 = Math.max(0, Math.floor(label.y - box.y));
    const x1 = Math.min(actual.width, Math.ceil(label.x + label.width - box.x));
    const y1 = Math.min(actual.height, Math.ceil(label.y + label.height - box.y));
    for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) labelMask[y * actual.width + x] = 1;
  }
  let labelDiffPixels = 0;
  let nonLabelDiffPixels = 0;
  for (let y = 0; y < actual.height; y += 1) {
    for (let x = 0; x < actual.width; x += 1) {
      if (diff.data[(y * actual.width + x) * 4 + 3] > 0) {
        if (labelMask[y * actual.width + x]) labelDiffPixels += 1; else nonLabelDiffPixels += 1;
      }
    }
  }
  const area = actual.width * actual.height;
  const diffBuffer = PNG.sync.write(diff);
  writeFileSync(testInfo.outputPath('scene-diff.png'), diffBuffer);
  await testInfo.attach('scene-diff', { body: diffBuffer, contentType: 'image/png' });
  const result: SceneVisualResult = {
    totalRatio: totalDiffPixels / area,
    nonLabelRatio: nonLabelDiffPixels / area,
    labelRatio: labelDiffPixels / area,
    totalDiffPixels,
    nonLabelDiffPixels,
    labelDiffPixels,
    width: actual.width,
    height: actual.height,
  };
  await testInfo.attach('scene-ratio', { body: JSON.stringify(result, null, 2), contentType: 'application/json' });
  return result;
}

export interface HoverBubbleAuditResult {
  id: string;
  ratio: number;
  diffPixels: number;
  width: number;
  height: number;
  baseline: string;
}

/**
 * hover 气泡视觉：对当前 hover 状态的气泡元素截图，与生成基线时同坐标裁剪的
 * hover-bubble-*.png 做像素比对。默认基线中气泡为 hidden，不参与逐组件裁剪。
 */
export async function auditHoverBubble(
  page: Page,
  testInfo: TestInfo,
  testId: string,
  baselinePath: string,
): Promise<HoverBubbleAuditResult> {
  const design = PNG.sync.read(readFileSync(baselinePath));
  const bubbleBox = await page.getByTestId(testId).boundingBox();
  if (!bubbleBox) {
    throw new Error(`missing hover bubble bounding box for ${testId}`);
  }
  // 元素处于小数坐标；用页面 clip 固定到 hover 基线的整数尺寸，避免 1px 取整差。
  const actualBuffer = await page.screenshot({
    clip: {
      x: bubbleBox.x,
      y: bubbleBox.y,
      width: design.width,
      height: design.height,
    },
  });
  const actual = PNG.sync.read(actualBuffer);
  if (actual.width !== design.width || actual.height !== design.height) {
    throw new Error(
      `hover bubble dimensions differ: baseline ${design.width}x${design.height}, actual ${actual.width}x${actual.height}`,
    );
  }
  const diff = new PNG({ width: actual.width, height: actual.height });
  const diffPixels = pixelmatch(design.data, actual.data, diff.data, actual.width, actual.height, { threshold: 0.1 });
  const ratio = diffPixels / (actual.width * actual.height);
  const diffBuffer = PNG.sync.write(diff);
  writeFileSync(testInfo.outputPath(`${testId}-hover-diff.png`), diffBuffer);
  await testInfo.attach(`${testId}-hover-diff`, { body: diffBuffer, contentType: 'image/png' });
  const result = {
    id: testId,
    ratio,
    diffPixels,
    width: actual.width,
    height: actual.height,
    baseline: baselinePath,
  };
  await testInfo.attach(`${testId}-hover-ratio`, {
    body: JSON.stringify(result, null, 2),
    contentType: 'application/json',
  });
  return result;
}

export async function auditComponentRegions(page: Page, testInfo: TestInfo): Promise<VisualAuditResult> {
  const actualBuffer = await page.screenshot();
  const actual = PNG.sync.read(actualBuffer);
  const design = readBaseline();
  const components: VisualAuditResult['components'] = [];
  for (const id of COMPONENT_IDS) {
    const locator = page.getByTestId(id);
    // 默认基线不渲染 H01/A01 hover 气泡；缺失时跳过，由 hover 用例覆盖。
    if (await locator.count() === 0) {
      continue;
    }
    const box = await locator.first().boundingBox();
    if (!box) {
      continue;
    }
    const x = Math.round(box.x);
    const y = Math.round(box.y);
    const width = Math.round(box.width);
    const height = Math.round(box.height);
    const designCrop = crop(design, x, y, width, height);
    const actualCrop = crop(actual, x, y, width, height);
    const diff = new PNG({ width, height });
    const diffPixels = pixelmatch(designCrop.data, actualCrop.data, diff.data, width, height, { threshold: 0.1 });
    const ratio = diffPixels / (width * height);
    const diffPath = testInfo.outputPath(`${id}-diff.png`);
    writeFileSync(diffPath, PNG.sync.write(diff));
    components.push({ id, ratio, diffPixels, width, height, diffPath });
  }
  const result = { components };
  await testInfo.attach('component-ratios', {
    body: JSON.stringify(result, null, 2),
    contentType: 'application/json',
  });
  return result;
}
