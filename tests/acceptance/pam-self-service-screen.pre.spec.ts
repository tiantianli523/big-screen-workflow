import { existsSync, readFileSync } from 'node:fs';
import type { Page, TestInfo } from '@playwright/test';
import { PNG } from 'pngjs';
import { expect, test } from './cdp';
import {
  HOVER_BUBBLE_BASELINES,
  PAGE_BASELINE,
  VISUAL_THRESHOLD,
  auditComponentRegions,
  auditFullPage,
  auditHoverBubble,
  auditScene,
} from './visual-audit';

const APP_URL = process.env.APP_URL || 'http://127.0.0.1:8080/?screen=self-service';
const FIXED_TIME = new Date(2022, 7, 23, 9, 1, 0);
const BASELINE_HTML = 'docs/requirements/pam-self-service-screen/assets/baseline/index.html';
const BASELINE_REPORT = 'artifacts/pam-self-service-screen/baseline/baseline-report.json';

function withScenario(scenario: string): string {
  const url = new URL(APP_URL);
  url.searchParams.set('mockScenario', scenario);
  return url.toString();
}

async function openPage(page: Page, url = APP_URL): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(`console: ${message.text()}`);
    }
  });
  await page.clock.setFixedTime(FIXED_TIME);
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="screen"]');
  return errors;
}

async function waitForDashboard(page: Page): Promise<void> {
  await page.waitForSelector('[data-testid="kiosk-A10"]');
  await page.waitForFunction(
    () => document.querySelectorAll('[data-chart-ready="true"]').length === 11,
    undefined,
    { timeout: 15000 },
  );
}

async function screenshot(page: Page, testInfo: TestInfo, name: string): Promise<Buffer> {
  const buffer = await page.screenshot();
  await testInfo.attach(name, { body: buffer, contentType: 'image/png' });
  return buffer;
}

async function box(page: Page, testId: string): Promise<{ x: number; y: number; width: number; height: number }> {
  const result = await page.getByTestId(testId).boundingBox();
  expect(result, `missing bounding box for ${testId}`).not.toBeNull();
  return result as { x: number; y: number; width: number; height: number };
}

const SCENE_FRAME = { x: 411, y: 165, width: 1098.14, height: 690.19 };

const KIOSK_TOP_VERTEX_RATIO = 0.641;

async function expectBubblePlacement(
  page: Page,
  bubbleId: string,
  kioskId: string,
  expectedMode: 'above' | 'side',
  expectedSide: 'left' | 'right',
) {
  const bubble = await box(page, bubbleId);
  const kiosk = await box(page, kioskId);
  const bubbleNode = page.getByTestId(bubbleId);
  const mode = await bubbleNode.getAttribute('data-mode');
  const side = await bubbleNode.getAttribute('data-side');
  const pointerSide = await bubbleNode.getAttribute('data-pointer-side');
  expect(mode, `${bubbleId} 放置模式`).toBe(expectedMode);
  expect(side, `${bubbleId} 选边`).toBe(expectedSide);
  expect(pointerSide, `${bubbleId} 指针侧应朝向 ${kioskId}`).toBe(expectedSide === 'right' ? 'left' : 'right');
  const tipX = kiosk.x + KIOSK_TOP_VERTEX_RATIO * kiosk.width;
  if (expectedMode === 'above') {
    // T15 尖端锚定：panel 底 = kiosk 顶 y；指针尖端 x = kiosk 顶面顶点（panel 在 tip 右/左侧）。
    expect(
      bubble.y + bubble.height,
      `${bubbleId} 面板底应贴 ${kioskId} 顶缘`,
    ).toBeCloseTo(kiosk.y, 1);
    if (expectedSide === 'right') {
      expect(bubble.x, `${bubbleId} 指针尖端 x 应对齐 ${kioskId} 顶面顶点`).toBeCloseTo(tipX, 1);
    } else {
      expect(
        bubble.x + bubble.width,
        `${bubbleId} 指针尖端 x 应对齐 ${kioskId} 顶面顶点`,
      ).toBeCloseTo(tipX, 1);
    }
  } else if (expectedSide === 'right') {
    expect(bubble.x, `${bubbleId} 左缘应紧贴 ${kioskId} 右缘`).toBeCloseTo(kiosk.x + kiosk.width, 1);
    expect(bubble.x, `${bubbleId} 应在 ${kioskId} 右侧`).toBeGreaterThanOrEqual(kiosk.x + kiosk.width - 0.5);
  } else {
    expect(bubble.x + bubble.width, `${bubbleId} 右缘应紧贴 ${kioskId} 左缘`).toBeCloseTo(kiosk.x, 1);
    expect(bubble.x + bubble.width, `${bubbleId} 应在 ${kioskId} 左侧`).toBeLessThanOrEqual(kiosk.x + 0.5);
  }
  if (expectedMode === 'side') {
    expect(
      bubble.y + bubble.height / 2,
      `${bubbleId} 垂直中心应与 ${kioskId} 对齐`,
    ).toBeCloseTo(kiosk.y + kiosk.height / 2, 1);
  }
  // 气泡必须完全位于场景框内。
  expect(bubble.x).toBeGreaterThanOrEqual(SCENE_FRAME.x);
  expect(bubble.y).toBeGreaterThanOrEqual(SCENE_FRAME.y);
  expect(bubble.x + bubble.width).toBeLessThanOrEqual(SCENE_FRAME.x + SCENE_FRAME.width);
  expect(bubble.y + bubble.height).toBeLessThanOrEqual(SCENE_FRAME.y + SCENE_FRAME.height);

  const frameStyle = await bubbleNode.locator('div[class*="bubbleFrame"]').evaluate((node) => {
    const style = getComputedStyle(node);
    return { flexDirection: style.flexDirection };
  });
  expect(frameStyle.flexDirection, `${bubbleId} 指针布局方向`).toBe(expectedSide === 'left' ? 'row-reverse' : 'row');
  const panelBorder = await bubbleNode.locator('div[class*="bubblePanel"]').evaluate((node) => {
    const style = getComputedStyle(node);
    return { top: style.borderTopWidth, bottom: style.borderBottomWidth };
  });
  if (expectedSide === 'left') {
    expect(panelBorder.top).toBe('0px');
    expect(panelBorder.bottom).toBe('2px');
  } else {
    expect(panelBorder.top).toBe('2px');
    expect(panelBorder.bottom).toBe('0px');
  }
  const pointer = await bubbleNode.locator('img[class*="bubblePointer"]').evaluate((node) => {
    const image = node as HTMLImageElement;
    return { src: image.src, naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight };
  });
  expect(pointer.naturalWidth).toBe(22);
  expect(pointer.naturalHeight).toBe(94);
  return { bubble, kiosk, mode, side, pointerSide, tipX, pointerSrc: pointer.src };
}

async function refreshCount(page: Page): Promise<number> {
  return Number(await page.getByTestId('screen').getAttribute('data-refresh-count'));
}

async function waitForRefresh(page: Page, previous: number): Promise<void> {
  await expect.poll(() => refreshCount(page), { timeout: 10000 }).toBeGreaterThan(previous);
}

async function choose(page: Page, testId: string, option: string): Promise<void> {
  await page.getByTestId(testId).click();
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: option }).first().click();
}

test('PAM-VIS-001 整页视觉对比（机器 3%）', async ({ cdpPage: page }, testInfo) => {
  const errors = await openPage(page);
  await waitForDashboard(page);
  const ratio = await auditFullPage(page, testInfo);
  await testInfo.attach('page-ratio-threshold', {
    body: JSON.stringify({ ratio, threshold: VISUAL_THRESHOLD, pass: ratio < VISUAL_THRESHOLD }, null, 2),
    contentType: 'application/json',
  });
  expect(errors).toEqual([]);
  expect(ratio, `整页视觉差异 ${(ratio * 100).toFixed(2)}% 必须 <${VISUAL_THRESHOLD * 100}%`).toBeLessThan(VISUAL_THRESHOLD);
});

test('PAM-VIS-002 逐组件视觉截图对比（机器 3%）', async ({ cdpPage: page }, testInfo) => {
  const errors = await openPage(page);
  await waitForDashboard(page);
  const result = await auditComponentRegions(page, testInfo);
  expect(result.components.length).toBeGreaterThanOrEqual(20);
  const failures = result.components
    .filter((component) => !(component.ratio < VISUAL_THRESHOLD))
    .map((component) => `${component.id}=${(component.ratio * 100).toFixed(2)}%`);
  await testInfo.attach('component-threshold', {
    body: JSON.stringify({ threshold: VISUAL_THRESHOLD, failures }, null, 2),
    contentType: 'application/json',
  });
  expect(errors).toEqual([]);
  expect(failures, `组件视觉差异必须全部 <${VISUAL_THRESHOLD * 100}%；失败：${failures.join(', ')}`).toEqual([]);
});

test('PAM-UI-001 1920×1080 页面布局与 DOM 几何', async ({ cdpPage: page }, testInfo) => {
  const errors = await openPage(page);
  await waitForDashboard(page);
  const header = await box(page, 'header-bar');
  const filter = await box(page, 'filter-bar');
  const left = await box(page, 'left-panel');
  const scene = await box(page, 'terminal-scene');
  const table = await box(page, 'bottom-table');
  const online = await box(page, 'online-users');
  const devices = await box(page, 'device-panel');

  expect(header).toEqual({ x: 0, y: 0, width: 1920, height: 96 });
  expect(filter).toEqual({ x: 912, y: 118, width: 511, height: 40 });
  expect(left).toEqual({ x: 25, y: 114, width: 456, height: 946 });
  expect(scene.x).toBeCloseTo(411, 1);
  expect(scene.y).toBeCloseTo(165, 1);
  expect(scene.width).toBeCloseTo(1098.14, 1);
  expect(scene.height).toBeCloseTo(690.19, 1);
  expect(table).toEqual({ x: 497, y: 829, width: 926, height: 237 });
  expect(online.x).toBeCloseTo(1440, 1);
  expect(online.y).toBe(114);
  expect(online.width).toBeCloseTo(456.13, 1);
  expect(online.height).toBe(116);
  expect(devices).toEqual({ x: 1443, y: 243, width: 456, height: 828 });
  expect(errors).toEqual([]);
  await testInfo.attach('layout', {
    body: JSON.stringify({ header, filter, left, scene, table, online, devices }, null, 2),
    contentType: 'application/json',
  });
  await screenshot(page, testInfo, 'page-layout');
});

test('PAM-UI-002 Mock 成功态展示值镜像设计', async ({ cdpPage: page }, testInfo) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  const errors = await openPage(page);
  await waitForDashboard(page);

  for (const id of ['checkin', 'boarding', 'flight-control']) {
    await expect(page.getByTestId(`gauge-${id}`)).toContainText('2,120');
  }
  await expect(page.getByTestId('donut-card-single')).toContainText('2300');
  await expect(page.getByTestId('donut-card-multi')).toContainText('2700');
  await expect(page.getByTestId('online-current')).toHaveText('100');
  await expect(page.getByTestId('online-peak')).toHaveText('120');
  await expect(page.locator('[data-testid^="device-chart-"]')).toHaveCount(6);
  for (const id of ['boarding-pass', 'bag-tag', 'id-card', 'passport', 'face', 'barcode']) {
    await expect(page.getByTestId(`device-${id}`)).toContainText('13,120');
  }
  await expect(page.locator('[data-testid^="table-row-"]')).toHaveCount(5);
  await expect(page.getByTestId('table-row-0')).toContainText('单: 54');
  await expect(page.getByTestId('table-row-0')).toContainText('多: 50');
  // 默认不渲染 H01/A01 气泡（仅 hover 显示）；hover 用例见 PAM-FLOW-004 / PAM-SC-BUBBLE-001。
  await expect(page.locator('[data-testid^="bubble-"]')).toHaveCount(0);
  await expect(page.locator('[data-testid^="kiosk-"]')).toHaveCount(40);
  await expect(page.getByTestId('kiosk-A10')).toHaveAttribute('data-state', 'fault');
  await expect(page.getByTestId('kiosk-A01')).toHaveAttribute('data-state', 'normal');
  // 纯 ECharts 可见图表：3 趋势 + 6 设备 + 2 环形 = 11 个 canvas，均已完成绘制。
  await expect(page.locator('canvas')).toHaveCount(11);
  await expect(page.locator('[data-chart-ready="true"]')).toHaveCount(11);
  await expect(page.locator('[data-testid^="donut-chart-"] canvas')).toHaveCount(2);

  // 图表交互：hover 趋势柱与环形弧段后 tooltip 可见且包含数据。
  const trendBox = await box(page, 'chart-checkin-plot');
  await page.mouse.move(trendBox.x + 30, trendBox.y + 55);
  await expect(page.locator('.pam-chart-tooltip:visible')).toHaveCount(1);
  await expect(page.locator('.pam-chart-tooltip:visible')).toContainText('44');
  const trendTooltipText = await page.locator('.pam-chart-tooltip:visible').innerText();
  const donutBox = await box(page, 'donut-chart-single');
  await page.mouse.move(donutBox.x + donutBox.width / 2 + 10, donutBox.y + 8);
  await expect(page.locator('.pam-chart-tooltip:visible')).toHaveCount(1);
  await expect(page.locator('.pam-chart-tooltip:visible')).toContainText('19%');
  const donutTooltipText = await page.locator('.pam-chart-tooltip:visible').innerText();
  await testInfo.attach('chart-tooltips', {
    body: JSON.stringify({ trendTooltipText, donutTooltipText }, null, 2),
    contentType: 'application/json',
  });
  await page.mouse.move(0, 0);
  await expect(page.locator('.pam-chart-tooltip:visible')).toHaveCount(0);

  const origin = new URL(APP_URL).origin;
  const unexpected = requests.filter((url) => url.includes('/api/') || new URL(url).origin !== origin);
  expect(unexpected).toEqual([]);
  expect(errors).toEqual([]);
  await testInfo.attach('requests', { body: JSON.stringify(requests, null, 2), contentType: 'application/json' });
  await screenshot(page, testInfo, 'mock-success');
});

test('PAM-FLOW-001 筛选、搜索、收起/展开与故障态', async ({ cdpPage: page }, testInfo) => {
  const errors = await openPage(page);
  await waitForDashboard(page);

  const beforeFault = await refreshCount(page);
  await choose(page, 'filter-status', '故障');
  await waitForRefresh(page, beforeFault);
  await expect(page.locator('[data-testid^="kiosk-"]')).toHaveCount(1);
  await expect(page.getByTestId('kiosk-A10')).toBeVisible();
  await expect(page.locator('[data-testid^="bubble-"]')).toHaveCount(0);

  const beforeAll = await refreshCount(page);
  await choose(page, 'filter-status', '全部');
  await waitForRefresh(page, beforeAll);
  await expect(page.locator('[data-testid^="kiosk-"]')).toHaveCount(40);
  await expect(page.locator('[data-testid^="bubble-"]')).toHaveCount(0);
  const beforeSearch = await refreshCount(page);
  await page.getByTestId('search-input').fill('A01');
  await page.getByTestId('search-button').click();
  await waitForRefresh(page, beforeSearch);
  await expect(page.getByTestId('kiosk-A01')).toBeVisible();
  await expect(page.locator('[data-testid^="kiosk-"]')).toHaveCount(1);
  await expect(page.locator('[data-testid^="bubble-"]')).toHaveCount(0);
  await expect(page.locator('[data-testid^="table-row-"]')).toHaveCount(5);

  const beforeClear = await refreshCount(page);
  await page.getByTestId('search-input').fill('');
  await page.getByTestId('search-button').click();
  await waitForRefresh(page, beforeClear);
  await expect(page.getByTestId('device-chart-boarding-pass')).toBeVisible();
  await page.getByTestId('device-collapse').click();
  await expect(page.locator('[data-testid^="device-chart-"]')).toHaveCount(0);
  await expect(page.getByTestId('device-collapse')).toHaveText(/展\s*开/);
  await page.getByTestId('device-collapse').click();
  await expect(page.getByTestId('device-chart-boarding-pass')).toBeVisible();

  await choose(page, 'filter-time', '5分钟');
  await choose(page, 'filter-terminal', 'T2');
  expect(errors).toEqual([]);
  await screenshot(page, testInfo, 'interaction');
});

test('PAM-FLOW-002 加载、空数据与错误态', async ({ cdpPage: page }, testInfo) => {
  const loadingErrors = await openPage(page, withScenario('loading'));
  await expect(page.getByTestId('loading')).toBeVisible();
  await expect(page.getByTestId('screen')).toBeVisible();
  expect(loadingErrors).toEqual([]);
  await screenshot(page, testInfo, 'state-loading');

  const emptyErrors = await openPage(page, withScenario('empty'));
  await expect(page.getByTestId('table-empty')).toHaveText('暂无数据');
  await expect(page.getByTestId('online-current')).toHaveText('0');
  await expect(page.locator('[data-testid^="kiosk-"]')).toHaveCount(0);
  await expect(page.locator('[data-testid^="bubble-"]')).toHaveCount(0);
  expect(emptyErrors).toEqual([]);
  await screenshot(page, testInfo, 'state-empty');

  const errorErrors = await openPage(page, withScenario('error'));
  await expect(page.getByRole('alert')).toContainText('Mock 服务异常');
  await expect(page.getByTestId('retry')).toBeVisible();
  await page.getByTestId('retry').click();
  await expect(page.getByRole('alert')).toContainText('Mock 服务异常');
  expect(errorErrors).toEqual([]);
  await screenshot(page, testInfo, 'state-error');
});

test('PAM-FLOW-003 中间岛数量与 ID 由数据驱动', async ({ cdpPage: page }, testInfo) => {
  const errors = await openPage(page, withScenario('islands'));
  await expect(page.locator('[data-testid^="island-"]')).toHaveCount(3);
  await expect(page.getByTestId('island-N1')).toContainText('N1岛');
  await expect(page.getByTestId('island-N2')).toContainText('N2岛');
  await expect(page.getByTestId('island-N3')).toContainText('N3岛');
  await expect(page.locator('[data-testid^="kiosk-"]')).toHaveCount(6);
  await expect(page.locator('[data-testid="island-A"]')).toHaveCount(0);
  await expect(page.locator('[data-testid="kiosk-A01"]')).toHaveCount(0);
  await expect(page.getByTestId('kiosk-N102')).toHaveAttribute('data-state', 'fault');
  await expect(page.locator('[data-testid^="bubble-"]')).toHaveCount(0);
  expect(errors).toEqual([]);
  await screenshot(page, testInfo, 'islands-dynamic');
});

test('PAM-FLOW-004 场景 kiosk hover 显示/隐藏气泡', async ({ cdpPage: page }, testInfo) => {
  const errors = await openPage(page);
  await waitForDashboard(page);
  await expect(page.locator('[data-testid^="bubble-"]')).toHaveCount(0);

  await page.getByTestId('kiosk-H01').hover();
  await expect(page.getByTestId('bubble-H01')).toBeVisible();
  await expect(page.getByTestId('bubble-H01')).toContainText('H01');
  await expect(page.getByTestId('bubble-H01')).toContainText('在用');
  const h01Colors = await page.getByTestId('bubble-H01').locator('span').evaluateAll((nodes) => (
    nodes.map((node) => getComputedStyle(node).color)
  ));
  expect(h01Colors).toContain('rgb(19, 169, 115)');
  const h01 = await expectBubblePlacement(page, 'bubble-H01', 'kiosk-H01', 'above', 'right');
  expect(h01.bubble.width).toBe(146);
  expect(h01.bubble.height).toBe(94);

  await page.mouse.move(20, 20);
  await expect(page.locator('[data-testid^="bubble-"]')).toHaveCount(0);

  await page.getByTestId('kiosk-A01').hover();
  await expect(page.getByTestId('bubble-A01')).toBeVisible();
  await expect(page.getByTestId('bubble-A01')).toContainText('A01');
  await expect(page.getByTestId('bubble-A01')).toContainText('未在用');
  const a01Colors = await page.getByTestId('bubble-A01').locator('span').evaluateAll((nodes) => (
    nodes.map((node) => getComputedStyle(node).color)
  ));
  expect(a01Colors).toContain('rgb(255, 0, 0)');
  // A01 位于场景左侧但上方和右侧空间充足，按规则 above + panel 在 tip 右侧、指针在左。
  const a01 = await expectBubblePlacement(page, 'bubble-A01', 'kiosk-A01', 'above', 'right');
  expect(a01.bubble.width).toBe(145);
  expect(a01.bubble.height).toBe(94);

  await page.mouse.move(20, 20);
  await page.getByTestId('kiosk-J05').hover();
  await expect(page.getByTestId('bubble-J05')).toBeVisible();
  await expect(page.getByTestId('bubble-J05')).toContainText('J05');
  await expect(page.getByTestId('bubble-J05')).toContainText('在用');
  const j05 = await expectBubblePlacement(page, 'bubble-J05', 'kiosk-J05', 'above', 'right');
  expect(j05.bubble.width).toBe(146);
  expect(j05.bubble.height).toBe(94);

  await page.mouse.move(20, 20);
  await page.getByTestId('kiosk-J01').hover();
  await expect(page.getByTestId('bubble-J01')).toBeVisible();
  // J01 顶部距场景顶不足 94px，above 放不下 -> side 回退、气泡贴 kiosk 右缘、垂直居中。
  const j01 = await expectBubblePlacement(page, 'bubble-J01', 'kiosk-J01', 'side', 'right');
  expect(j01.bubble.width).toBe(146);
  expect(j01.bubble.height).toBe(94);

  await page.mouse.move(20, 20);
  await page.getByTestId('kiosk-A10').hover();
  await expect(page.getByTestId('bubble-A10')).toBeVisible();
  await expect(page.getByTestId('bubble-A10')).toContainText('未在用');
  const a10Colors = await page.getByTestId('bubble-A10').locator('span').evaluateAll((nodes) => (
    nodes.map((node) => getComputedStyle(node).color)
  ));
  expect(a10Colors).toContain('rgb(255, 0, 0)');
  const a10 = await expectBubblePlacement(page, 'bubble-A10', 'kiosk-A10', 'above', 'right');

  await page.mouse.move(20, 20);
  await page.getByTestId('kiosk-C09').hover();
  await expect(page.getByTestId('bubble-C09')).toBeVisible();
  // C09 上方与右侧空间充足，按规则 above + panel 在 tip 右侧。
  const c09 = await expectBubblePlacement(page, 'bubble-C09', 'kiosk-C09', 'above', 'right');

  await page.mouse.move(20, 20);
  await page.getByTestId('kiosk-H10').hover();
  await expect(page.getByTestId('bubble-H10')).toBeVisible();
  // H10 右上空间不足（tip + 146 > 场景右缘），panel 翻到 tip 左侧、指针在右。
  const h10 = await expectBubblePlacement(page, 'bubble-H10', 'kiosk-H10', 'above', 'left');
  // 右侧气泡使用同一指针资产（H01），左侧气泡使用镜像资产（A01）。
  expect(a01.pointerSrc).toBe(h01.pointerSrc);
  expect(h10.pointerSrc).not.toBe(h01.pointerSrc);

  const hoverEvidence = {
    h01: { bubble: h01.bubble, kiosk: h01.kiosk, mode: h01.mode, side: h01.side, pointerSide: h01.pointerSide },
    a01: { bubble: a01.bubble, kiosk: a01.kiosk, mode: a01.mode, side: a01.side, pointerSide: a01.pointerSide },
    j05: { bubble: j05.bubble, kiosk: j05.kiosk, mode: j05.mode, side: j05.side, pointerSide: j05.pointerSide },
    j01: { bubble: j01.bubble, kiosk: j01.kiosk, mode: j01.mode, side: j01.side, pointerSide: j01.pointerSide },
    c09: { bubble: c09.bubble, kiosk: c09.kiosk, mode: c09.mode, side: c09.side, pointerSide: c09.pointerSide },
    a10: { bubble: a10.bubble, kiosk: a10.kiosk, mode: a10.mode, side: a10.side, pointerSide: a10.pointerSide },
    h10: { bubble: h10.bubble, kiosk: h10.kiosk, mode: h10.mode, side: h10.side, pointerSide: h10.pointerSide },
  };
  await testInfo.attach('hover-bubbles', {
    body: JSON.stringify(hoverEvidence, null, 2),
    contentType: 'application/json',
  });
  await screenshot(page, testInfo, 'hover-bubble');

  await page.mouse.move(20, 20);
  await expect(page.locator('[data-testid^="bubble-"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('PAM-POLL-001 60s 轮询（测试参数 2s）', async ({ cdpPage: page }) => {
  const url = new URL(APP_URL);
  url.searchParams.set('pamPollMs', '2000');
  const errors = await openPage(page, url.toString());
  await waitForDashboard(page);
  await expect(page.getByTestId('screen')).toHaveAttribute('data-refresh-count', '1');
  await expect.poll(
    async () => Number(await page.getByTestId('screen').getAttribute('data-refresh-count')),
    { timeout: 10000 },
  ).toBeGreaterThanOrEqual(2);
  expect(errors).toEqual([]);
});

test('PAM-SC-HEADER-001 标题栏特殊组件整体与子层检查', async ({ cdpPage: page }, testInfo) => {
  const errors = await openPage(page);
  await waitForDashboard(page);
  const header = await box(page, 'header-bar');
  expect(header).toEqual({ x: 0, y: 0, width: 1920, height: 96 });
  const title = page.getByTestId('page-title');
  const titleStyle = await title.evaluate((node) => {
    const style = getComputedStyle(node);
    return { fontSize: style.fontSize, lineHeight: style.lineHeight, letterSpacing: style.letterSpacing, fontFamily: style.fontFamily };
  });
  const clockStyle = await page.getByTestId('clock').evaluate((node) => getComputedStyle(node).fontFamily);
  expect(titleStyle.fontSize).toBe('42px');
  expect(titleStyle.lineHeight).toBe('59px');
  expect(titleStyle.letterSpacing).toBe('8.4px');
  expect(titleStyle.fontFamily).toContain('Alimama ShuHeiTi');
  expect(titleStyle.fontFamily).toContain('MiSans');
  expect(titleStyle.fontFamily).toContain('Microsoft YaHei');
  expect(clockStyle).toContain('Chakra Petch');
  const wings = page.locator('[data-testid="header-bar"] img');
  expect(await wings.count()).toBeGreaterThanOrEqual(5);
  const natural = await wings.evaluateAll((nodes) => nodes.map((node) => ({ src: (node as HTMLImageElement).src, width: (node as HTMLImageElement).naturalWidth })));
  expect(natural.every((item) => item.width > 0 && !item.src.startsWith('data:') && !item.src.startsWith('blob:'))).toBe(true);
  expect(errors).toEqual([]);
  await testInfo.attach('header-metrics', { body: JSON.stringify({ titleStyle, natural }, null, 2), contentType: 'application/json' });
  await page.getByTestId('header-bar').screenshot({ path: testInfo.outputPath('header.png') });
  await page.getByTestId('header-bar').screenshot().then((buffer) => testInfo.attach('header', { body: buffer, contentType: 'image/png' }));
});

test('PAM-SC-SCENE-001 航站楼场景特殊组件整体与子层检查（机器 3%）', async ({ cdpPage: page }, testInfo) => {
  const errors = await openPage(page);
  await waitForDashboard(page);
  const sceneBox = await box(page, 'terminal-scene');
  expect(sceneBox.width).toBeCloseTo(1098.14, 1);
  expect(sceneBox.height).toBeCloseTo(690.19, 1);
  await expect(page.locator('[data-testid^="island-"]')).toHaveCount(4);
  await expect(page.locator('[data-testid^="kiosk-"]')).toHaveCount(40);
  await expect(page.getByTestId('kiosk-A10')).toHaveAttribute('data-state', 'fault');
  await expect(page.getByTestId('island-A')).toContainText('A岛');
  await expect(page.getByTestId('island-J')).toContainText('J岛');
  await expect(page.getByTestId('island-C')).toContainText('C岛');
  await expect(page.getByTestId('island-H')).toContainText('H岛');
  const imageCheck = await page.locator('[data-testid="terminal-scene"] img').evaluateAll((nodes) => nodes.map((node) => ({
    src: (node as HTMLImageElement).src,
    width: (node as HTMLImageElement).naturalWidth,
  })));
  expect(imageCheck.length).toBeGreaterThanOrEqual(43);
  expect(imageCheck.every((item) => item.width > 0 && !item.src.startsWith('data:') && !item.src.startsWith('blob:'))).toBe(true);

  const labelStyle = await page.getByTestId('island-A').locator('span').evaluate((node) => {
    const style = getComputedStyle(node);
    return {
      fontFamily: style.fontFamily,
      fontSize: style.fontSize,
      fontWeight: style.fontWeight,
      transform: style.transform,
      transformOrigin: style.transformOrigin,
      inlineTransform: (node as HTMLElement).style.transform,
      height: (node as HTMLElement).offsetHeight,
    };
  });
  expect(labelStyle.fontFamily).toContain('Open Sans');
  expect(labelStyle.fontSize).toBe('24px');
  // R12 回退设计原型：2D rotate(-32.25deg)、origin 0 0（设计 computed matrix(0.845728,-0.533615,0.533615,0.845728,0,0)）。
  expect(labelStyle.inlineTransform).toContain('rotate(-32.25deg)');
  expect(labelStyle.inlineTransform).not.toContain('perspective');
  expect(labelStyle.inlineTransform).not.toContain('rotateX');
  expect(labelStyle.transform).toMatch(/^matrix\(0\.845728, -0\.533615, 0\.533615, 0\.845728, -16\.86, 5\.91\)$/);
  expect(labelStyle.transformOrigin).toBe('0px 0px');
  // T15：标签位置按设计预览 glyph 中心校准，统一在设计原型 bbox 基础上减 (11.5, 2)。
  const LABEL_CALIBRATION_X = -11.5;
  const LABEL_CALIBRATION_Y = 2;
  const designPrototypeLabelBoxes: Record<string, [number, number, number, number]> = {
    A: [760.59375, 527.948974609375, 51.91412353515625, 49.5538330078125],
    C: [1104.921875, 746.1868896484375, 50.84375, 48.87841796875],
    H: [1388.578125, 586.0130615234375, 53.447021484375, 50.52099609375],
    J: [1041.21875, 376.9493408203125, 44.6329345703125, 44.959686279296875],
  };
  const designLabelBoxes: Record<string, [number, number, number, number]> = Object.fromEntries(
    Object.entries(designPrototypeLabelBoxes).map(([island, [x, y, width, height]]) => [
      island,
      [x + LABEL_CALIBRATION_X, y + LABEL_CALIBRATION_Y, width, height],
    ]),
  );
  const labelBoxes = await page.evaluate(() => {
    const result: Record<string, { x: number; y: number; width: number; height: number }> = {};
    for (const island of ['A', 'C', 'H', 'J']) {
      const node = document.querySelector(`[data-testid="island-${island}"] span`);
      if (!node) continue;
      const rect = node.getBoundingClientRect();
      result[island] = { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
    }
    return result;
  });
  for (const [island, expected] of Object.entries(designLabelBoxes)) {
    const actual = labelBoxes[island];
    if (!actual) {
      throw new Error(`island-${island} 标签 bbox 缺失`);
    }
    expect(Math.abs(actual.x - expected[0]), `${island} 标签设计 x`).toBeLessThanOrEqual(0.5);
    expect(Math.abs(actual.y - expected[1]), `${island} 标签设计 y`).toBeLessThanOrEqual(0.5);
    expect(Math.abs(actual.width - expected[2]), `${island} 标签设计宽`).toBeLessThanOrEqual(0.5);
    expect(Math.abs(actual.height - expected[3]), `${island} 标签设计高`).toBeLessThanOrEqual(0.5);
  }
  await testInfo.attach('island-label-design-boxes', {
    body: JSON.stringify({ expected: designLabelBoxes, actual: labelBoxes }, null, 2),
    contentType: 'application/json',
  });

  const visual = await auditScene(page, testInfo);
  // totalRatio 为整场景验收口径；nonLabel/label 仅作诊断证据。
  expect(
    visual.totalRatio,
    `场景总差 ${(visual.totalRatio * 100).toFixed(2)}% 必须 <${VISUAL_THRESHOLD * 100}%（诊断：非文字 ${(visual.nonLabelRatio * 100).toFixed(2)}%，标签 ${(visual.labelRatio * 100).toFixed(2)}%）`,
  ).toBeLessThan(VISUAL_THRESHOLD);
  expect(errors).toEqual([]);
});

test('PAM-SC-GAUGE-001 3D 仪表特殊组件整体与子层检查', async ({ cdpPage: page }, testInfo) => {
  const errors = await openPage(page);
  await waitForDashboard(page);
  for (const id of ['checkin', 'boarding', 'flight-control']) {
    const gauge = page.getByTestId(`gauge-${id}`);
    await expect(gauge).toContainText('2,120');
    const gaugeBox = await gauge.boundingBox();
    expect(gaugeBox?.width).toBe(125);
    expect(gaugeBox?.height).toBe(111);
    if (!gaugeBox) {
      throw new Error(`missing gauge box for ${id}`);
    }
    await expect(gauge.locator('img')).toHaveCount(6);
    const images = await gauge.locator('img').evaluateAll((nodes) => nodes.map((node) => ({
      src: (node as HTMLImageElement).src,
      width: (node as HTMLImageElement).naturalWidth,
    })));
    expect(images.every((item) => item.width > 0 && !item.src.startsWith('data:') && !item.src.startsWith('blob:'))).toBe(true);
    // R12 用户纠正：仪表显式两层（标题层 / 背景层），背景几何不影响标题布局。
    const backgroundLayer = gauge.locator('div[class*="gaugeBackgroundLayer"]');
    const titleLayer = gauge.locator('div[class*="gaugeTitleLayer"]');
    await expect(backgroundLayer).toHaveCount(1);
    await expect(titleLayer).toHaveCount(1);
    const backgroundBox = await backgroundLayer.boundingBox();
    const titleBox = await titleLayer.boundingBox();
    if (!backgroundBox || !titleBox) {
      throw new Error(`missing gauge layers for ${id}`);
    }
    expect(backgroundBox.width).toBeCloseTo(gaugeBox.width, 1);
    expect(backgroundBox.height).toBeCloseTo(gaugeBox.height, 1);
    expect(backgroundBox.x).toBeCloseTo(gaugeBox.x, 1);
    expect(backgroundBox.y).toBeCloseTo(gaugeBox.y, 1);
    // 设计原型 tittle：18.5/8/89×51；value p：18.5/31/89×28。
    expect(titleBox.x - gaugeBox.x).toBeCloseTo(18.5, 1);
    expect(titleBox.y - gaugeBox.y).toBeCloseTo(8, 1);
    expect(titleBox.width).toBeCloseTo(89, 1);
    expect(titleBox.height).toBeCloseTo(51, 1);
    const valueBox = await gauge.locator('strong').boundingBox();
    const nameBox = await gauge.locator('span').first().boundingBox();
    if (!valueBox || !nameBox) {
      throw new Error(`missing gauge title text for ${id}`);
    }
    expect(valueBox.x - gaugeBox.x).toBeCloseTo(18.5, 1);
    expect(valueBox.y - gaugeBox.y).toBeCloseTo(31, 1);
    expect(valueBox.width).toBeCloseTo(89, 1);
    expect(valueBox.height).toBeCloseTo(28, 1);
    expect(nameBox.y - gaugeBox.y).toBeCloseTo(8, 1);
    expect(nameBox.height).toBeCloseTo(19, 1);
    expect(nameBox.x + nameBox.width / 2).toBeCloseTo(gaugeBox.x + 63, 1);
    const layerPositions = await Promise.all([
      backgroundLayer.evaluate((node) => getComputedStyle(node).position),
      titleLayer.evaluate((node) => getComputedStyle(node).position),
    ]);
    expect(layerPositions).toEqual(['absolute', 'absolute']);
    await testInfo.attach(`gauge-${id}-layers`, {
      body: JSON.stringify({ backgroundBox, titleBox, valueBox, nameBox, layerPositions }, null, 2),
      contentType: 'application/json',
    });
    // R12 回退设计原型几何；期望值为设计原型 computed bbox（相对仪表 125×111），容差 ±0.5px。
    const ringBoxes: Record<string, { x: number; y: number; width: number; height: number; design: number[] }> = {};
    for (const [name, left, top, width, height] of [
      ['gaugeRing139', 0, 68.0625, 124.96875, 42.921875],
      ['gaugeRing142', 15.453125, 45.921875, 94.046875, 28.828125],
      ['gaugeRing143', 26.203125, 76.109375, 72.53125, 23.46875],
    ] as const) {
      const ring = gauge.locator(`div[class*="${name}"]`);
      await expect(ring).toHaveCount(1);
      const ringBox = await ring.boundingBox();
      if (!ringBox) {
        throw new Error(`missing ring box for ${name}`);
      }
      expect(Math.abs(ringBox.width - width), `${name} 宽度应与设计原型一致`).toBeLessThanOrEqual(0.5);
      expect(Math.abs(ringBox.height - height), `${name} 高度应与设计原型一致`).toBeLessThanOrEqual(0.5);
      expect(Math.abs(ringBox.x - (gaugeBox.x + left)), `${name} 左缘应与设计原型一致`).toBeLessThanOrEqual(0.5);
      expect(Math.abs(ringBox.y - (gaugeBox.y + top)), `${name} 顶缘应与设计原型一致`).toBeLessThanOrEqual(0.5);
      ringBoxes[name] = { ...ringBox, design: [left, top, width, height] };
    }
    const gaugeOverflow = await gauge.evaluate((node) => getComputedStyle(node).overflow);
    expect(gaugeOverflow).toBe('visible');
    await testInfo.attach(`gauge-${id}-rings`, { body: JSON.stringify(ringBoxes, null, 2), contentType: 'application/json' });
    const valueStyle = await gauge.locator('strong').evaluate((node) => {
      const style = getComputedStyle(node);
      return { fontSize: style.fontSize, fontWeight: style.fontWeight, color: style.color, fontFamily: style.fontFamily };
    });
    expect(valueStyle.fontSize).toBe('28px');
    expect(valueStyle.fontWeight).toBe('700');
    expect(valueStyle.color).toBe('rgb(10, 240, 255)');
    expect(valueStyle.fontFamily).toContain('Chakra Petch');
    await gauge.screenshot().then((buffer) => testInfo.attach(`gauge-${id}`, { body: buffer, contentType: 'image/png' }));
  }
  expect(errors).toEqual([]);
});

test('PAM-SC-BUBBLE-001 设备气泡 hover 特殊组件整体与子层检查（机器 3%）', async ({ cdpPage: page }, testInfo) => {
  const errors = await openPage(page);
  await waitForDashboard(page);
  await expect(page.locator('[data-testid^="bubble-"]')).toHaveCount(0);

  await page.getByTestId('kiosk-H01').hover();
  await expect(page.getByTestId('bubble-H01')).toBeVisible();
  const h01Placement = await expectBubblePlacement(page, 'bubble-H01', 'kiosk-H01', 'above', 'right');
  const h01 = h01Placement.bubble;
  expect(h01.width).toBe(146);
  expect(h01.height).toBe(94);
  await expect(page.getByTestId('bubble-H01')).toContainText('H01');
  await expect(page.getByTestId('bubble-H01')).toContainText('在用');
  const h01Root = await page.getByTestId('bubble-H01').evaluate((node) => getComputedStyle(node).transform);
  expect(h01Root).toBe('none');
  const h01Colors = await page.getByTestId('bubble-H01').locator('span').evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).color));
  expect(h01Colors).toContain('rgb(19, 169, 115)');
  const h01Fonts = await page.getByTestId('bubble-H01').locator('span').evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).fontFamily));
  expect(h01Fonts.some((font) => font.includes('Chakra Petch'))).toBe(true);
  expect(h01Fonts.some((font) => font.includes('Open Sans'))).toBe(true);
  const h01Visual = await auditHoverBubble(page, testInfo, 'bubble-H01', HOVER_BUBBLE_BASELINES['bubble-H01']);
  expect(
    h01Visual.ratio,
    `H01 hover 气泡视觉差异 ${(h01Visual.ratio * 100).toFixed(2)}% 必须 <${VISUAL_THRESHOLD * 100}%`,
  ).toBeLessThan(VISUAL_THRESHOLD);
  await page.getByTestId('bubble-H01').screenshot().then((buffer) => testInfo.attach('bubble-H01', { body: buffer, contentType: 'image/png' }));

  await page.mouse.move(20, 20);
  await expect(page.getByTestId('bubble-H01')).toHaveCount(0);
  await page.getByTestId('kiosk-A01').hover();
  await expect(page.getByTestId('bubble-A01')).toBeVisible();
  const a01Placement = await expectBubblePlacement(page, 'bubble-A01', 'kiosk-A01', 'above', 'right');
  const a01 = a01Placement.bubble;
  expect(a01.width).toBe(145);
  expect(a01.height).toBe(94);
  await expect(page.getByTestId('bubble-A01')).toContainText('A01');
  await expect(page.getByTestId('bubble-A01')).toContainText('未在用');
  const a01Root = await page.getByTestId('bubble-A01').evaluate((node) => getComputedStyle(node).transform);
  expect(a01Root).toBe('none');
  const a01Colors = await page.getByTestId('bubble-A01').locator('span').evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).color));
  expect(a01Colors).toContain('rgb(255, 0, 0)');
  const a01Fonts = await page.getByTestId('bubble-A01').locator('span').evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).fontFamily));
  expect(a01Fonts.some((font) => font.includes('Chakra Petch'))).toBe(true);
  expect(a01Fonts.some((font) => font.includes('Open Sans'))).toBe(true);
  const a01Visual = await auditHoverBubble(page, testInfo, 'bubble-A01', HOVER_BUBBLE_BASELINES['bubble-A01']);
  expect(
    a01Visual.ratio,
    `A01 hover 气泡视觉差异 ${(a01Visual.ratio * 100).toFixed(2)}% 必须 <${VISUAL_THRESHOLD * 100}%`,
  ).toBeLessThan(VISUAL_THRESHOLD);
  await page.getByTestId('bubble-A01').screenshot().then((buffer) => testInfo.attach('bubble-A01', { body: buffer, contentType: 'image/png' }));
  // 右侧气泡（H01/A01）共用 H01 指针资产。
  expect(a01Placement.pointerSrc).toBe(h01Placement.pointerSrc);

  // 左侧形态：H10 右上空间不足，panel 翻到 tip 左侧、指针在右、底部边框、镜像指针资产。
  await page.mouse.move(20, 20);
  await page.getByTestId('kiosk-H10').hover();
  await expect(page.getByTestId('bubble-H10')).toBeVisible();
  const h10Placement = await expectBubblePlacement(page, 'bubble-H10', 'kiosk-H10', 'above', 'left');
  expect(h10Placement.pointerSrc).not.toBe(h01Placement.pointerSrc);
  await page.getByTestId('bubble-H10').screenshot().then((buffer) => testInfo.attach('bubble-H10-left', { body: buffer, contentType: 'image/png' }));

  await testInfo.attach('bubble-hover-ratios', {
    body: JSON.stringify({
      h01: h01Visual,
      a01: a01Visual,
      placements: {
        h01: { bubble: h01Placement.bubble, kiosk: h01Placement.kiosk, mode: h01Placement.mode, side: h01Placement.side, pointerSide: h01Placement.pointerSide },
        a01: { bubble: a01Placement.bubble, kiosk: a01Placement.kiosk, mode: a01Placement.mode, side: a01Placement.side, pointerSide: a01Placement.pointerSide },
        h10: { bubble: h10Placement.bubble, kiosk: h10Placement.kiosk, mode: h10Placement.mode, side: h10Placement.side, pointerSide: h10Placement.pointerSide },
      },
    }, null, 2),
    contentType: 'application/json',
  });
  await page.mouse.move(20, 20);
  await expect(page.locator('[data-testid^="bubble-"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('PAM-SC-DONUT-001 环形图卡特组件整体与子层检查', async ({ cdpPage: page }, testInfo) => {
  const errors = await openPage(page);
  await waitForDashboard(page);
  for (const id of ['single', 'multi']) {
    const card = page.getByTestId(`donut-card-${id}`);
    const cardBox = await card.boundingBox();
    expect(cardBox?.width).toBe(224);
    expect(cardBox?.height).toBe(206);
    if (!cardBox) {
      throw new Error(`missing donut card box for ${id}`);
    }
    const donut = card.locator('[data-testid^="donut-chart-"]');
    await expect(donut.locator('canvas')).toHaveCount(1);
    const donutBox = await donut.boundingBox();
    expect(donutBox?.width).toBeCloseTo(95.59, 1);
    expect(donutBox?.height).toBeCloseTo(89.26, 1);
    if (!donutBox) {
      throw new Error(`missing donut chart box for ${id}`);
    }
    // 设计原型：卡片仅上下 padding 16，内容行 padding 0 4；chart 左缘 = card 左缘 + 4。
    expect(donutBox.x - cardBox.x, `donut-card-${id} chart 左缘`).toBeCloseTo(4, 1);
    const cardRight = cardBox.x + cardBox.width;
    const legendRows = card.locator('[class*="donutLegendRow"]');
    await expect(legendRows).toHaveCount(4);
    const legendRowBoxes = [];
    for (let index = 0; index < 4; index += 1) {
      const rowBox = await legendRows.nth(index).boundingBox();
      if (!rowBox) {
        throw new Error(`missing donut legend row ${index} for ${id}`);
      }
      legendRowBoxes.push(rowBox);
      // 设计原型 legend row：card 左 99.578、右 4、宽 120.4219。
      expect(rowBox.x - cardBox.x, `donut-card-${id} row${index} 左缘`).toBeCloseTo(99.578, 1);
      expect(cardRight - (rowBox.x + rowBox.width), `donut-card-${id} row${index} 右缘`).toBeCloseTo(4, 1);
      expect(rowBox.width, `donut-card-${id} row${index} 宽度`).toBeCloseTo(120.422, 1);
    }
    const legendValues = card.locator('[class*="donutLegendValue"]');
    await expect(legendValues).toHaveCount(4);
    const legendValueBoxes = [];
    for (let index = 0; index < 4; index += 1) {
      const valueBox = await legendValues.nth(index).boundingBox();
      if (!valueBox) {
        throw new Error(`missing donut legend value ${index} for ${id}`);
      }
      legendValueBoxes.push(valueBox);
      expect(valueBox.x + valueBox.width, `donut-card-${id} 数值 ${index} 右缘`).toBeCloseTo(cardRight - 4, 1);
      expect(valueBox.x + valueBox.width, `donut-card-${id} 数值 ${index} 不得溢出 row`).toBeLessThanOrEqual(
        legendRowBoxes[index].x + legendRowBoxes[index].width + 0.5,
      );
      expect(valueBox.x, `donut-card-${id} 数值 ${index} 不得左溢出 row`).toBeGreaterThanOrEqual(legendRowBoxes[index].x);
    }
    const valueRights = legendValueBoxes.map((valueBox) => Number((valueBox.x + valueBox.width).toFixed(1)));
    expect(new Set(valueRights).size, `donut-card-${id} 四个数值右缘应一致`).toBe(1);
    await testInfo.attach(`donut-${id}-legend-align`, {
      body: JSON.stringify({ cardBox, donutBox, legendRowBoxes, legendValueBoxes, valueRights }, null, 2),
      contentType: 'application/json',
    });
    const canvasEvidence = await donut.locator('canvas').evaluate((node) => {
      const canvas = node as HTMLCanvasElement;
      const context = canvas.getContext('2d');
      if (!context) return { width: 0, height: 0, tickPixels: 0, arcColors: [] as string[] };
      const image = context.getImageData(0, 0, canvas.width, canvas.height).data;
      let tickPixels = 0;
      for (let offset = 0; offset < image.length; offset += 4) {
        const r = image[offset];
        const g = image[offset + 1];
        const b = image[offset + 2];
        const a = image[offset + 3];
        if (a >= 25 && a <= 60 && Math.abs(r - 114) <= 8 && Math.abs(g - 242) <= 10 && b >= 245) {
          tickPixels += 1;
        }
      }
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const radius = Math.min(canvas.width, canvas.height) * 0.39;
      const colors = new Set<string>();
      for (let degree = 0; degree < 360; degree += 2) {
        const radian = (degree * Math.PI) / 180;
        const x = Math.round(centerX + radius * Math.cos(radian));
        const y = Math.round(centerY + radius * Math.sin(radian));
        const offset = (y * canvas.width + x) * 4;
        const r = image[offset];
        const g = image[offset + 1];
        const b = image[offset + 2];
        const a = image[offset + 3];
        if (a < 150) continue;
        if (r > 235 && g > 235 && b > 235) colors.add('white');
        else if (r > 220 && g > 150 && b < 80) colors.add('yellow');
        else if (r < 170 && g > 160 && b > 180) colors.add('cyan');
        else if (r < 120 && g > 80 && b > 140) colors.add('blue');
      }
      return { width: canvas.width, height: canvas.height, tickPixels, arcColors: Array.from(colors).sort() };
    });
    // 环内刻度节点由 ECharts graphic/pie 系列绘制，而非 CSS 叠加。
    expect(canvasEvidence.tickPixels, 'donut inner tick pixels').toBeGreaterThan(200);
    expect(canvasEvidence.arcColors).toEqual(['blue', 'cyan', 'white', 'yellow']);
    await testInfo.attach(`donut-${id}-canvas-evidence`, {
      body: JSON.stringify(canvasEvidence, null, 2),
      contentType: 'application/json',
    });
    expect(await card.locator('[class*="donutLegendRow"]').count()).toBe(4);
    const legendFonts = await card.locator('[class*="donutLegendName"]').evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).fontFamily));
    const valueStyles = await card.locator('[class*="donutLegendValue"]').evaluateAll((nodes) => nodes.map((node) => {
      const style = getComputedStyle(node);
      return { fontFamily: style.fontFamily, width: style.width, textAlign: style.textAlign };
    }));
    expect(legendFonts.every((font) => font.includes('MiSans'))).toBe(true);
    expect(valueStyles.every((style) => style.fontFamily.includes('Chakra Petch'))).toBe(true);
    // R12 用户纠正：数值不再固定 28px，改自然宽 + text-align:right；右缘由上面的 bbox 断言保证。
    expect(valueStyles.every((style) => style.textAlign === 'right')).toBe(true);
    expect(valueStyles.every((style) => Number.parseFloat(style.width) <= 30)).toBe(true);
    await card.screenshot().then((buffer) => testInfo.attach(`donut-${id}`, { body: buffer, contentType: 'image/png' }));
  }
  expect(errors).toEqual([]);
});

test('PAM-FONT-001 字体归档、加载与回退机器检查', async ({ cdpPage: page }, testInfo) => {
  const errors = await openPage(page);
  await waitForDashboard(page);
  // 气泡默认不渲染，检查气泡字体栈前先 hover H01。
  await page.getByTestId('kiosk-H01').hover();
  await expect(page.getByTestId('bubble-H01')).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const fonts = await page.evaluate(() => {
    const get = (selector: string) => {
      const node = document.querySelector(selector);
      return node ? getComputedStyle(node).fontFamily : '';
    };
    const fontFaces: Array<{ family: string; status: string }> = [];
    document.fonts.forEach((face) => {
      fontFaces.push({ family: face.family.replace(/["']/g, ''), status: face.status });
    });
    return {
      stacks: {
        title: get('[data-testid="page-title"]'),
        clock: get('[data-testid="clock"]'),
        gauge: get('[data-testid="gauge-checkin"] strong'),
        island: get('[data-testid="island-A"] span'),
        bubble: get('[data-testid="bubble-H01"] span'),
        donutLegend: get('[data-testid="donut-card-single"] span[class*="donutLegendName"]'),
      },
      loaded: {
        openSans: document.fonts.check('400 16px "Open Sans"'),
        chakraPetch: document.fonts.check('700 32px "Chakra Petch"'),
        miSans: document.fonts.check('600 18px "MiSans"'),
        alimama: document.fonts.check('700 42px "Alimama ShuHeiTi"'),
      },
      status: document.fonts.status,
      fontFaces,
    };
  });
  const alimamaFaces = fonts.fontFaces.filter((face) => face.family === 'Alimama ShuHeiTi');
  expect(fonts.stacks.title).toContain('Alimama ShuHeiTi');
  expect(fonts.stacks.title).toContain('MiSans');
  expect(fonts.stacks.clock).toContain('Chakra Petch');
  expect(fonts.stacks.gauge).toContain('Chakra Petch');
  expect(fonts.stacks.island).toContain('Open Sans');
  expect(fonts.stacks.bubble).toContain('Chakra Petch');
  expect(fonts.stacks.donutLegend).toContain('MiSans');
  expect(fonts.loaded.openSans).toBe(true);
  expect(fonts.loaded.chakraPetch).toBe(true);
  expect(fonts.loaded.miSans).toBe(true);
  expect(fonts.loaded.alimama).toBe(true);
  expect(fonts.status).toBe('loaded');
  // Alimama ShuHeiTi 已从 npm 归档并接入；字体必须真实加载。
  expect(alimamaFaces.length).toBeGreaterThanOrEqual(1);
  expect(alimamaFaces.every((face) => face.status === 'loaded')).toBe(true);
  expect(errors).toEqual([]);
  await testInfo.attach('font-stacks', { body: JSON.stringify({ ...fonts, alimamaFaces }, null, 2), contentType: 'application/json' });
});

test('PAM-BASE-001 同渲染器设计基线归档与可复现性检查', async ({}, testInfo) => {
  expect(existsSync(PAGE_BASELINE), `missing baseline PNG ${PAGE_BASELINE}`).toBe(true);
  expect(existsSync(BASELINE_HTML), `missing baseline HTML ${BASELINE_HTML}`).toBe(true);
  expect(existsSync(BASELINE_REPORT), `missing baseline report ${BASELINE_REPORT}`).toBe(true);

  const png = PNG.sync.read(readFileSync(PAGE_BASELINE));
  expect({ width: png.width, height: png.height }).toEqual({ width: 1920, height: 1080 });
  // 自动定位算法（computeBubblePlacement）在默认场景下的结果：H01/A01 使用 above 尖端锚定，
  // panel 底 = kiosk 顶 y，tip x = kiosk.x + 0.641w（T15）。
  const hoverExpected: Record<string, { x: number; y: number; width: number; height: number }> = {
    'bubble-H01': { x: 1148.356, y: 333.64, width: 146, height: 94 },
    'bubble-A01': { x: 525.216, y: 270.69, width: 145, height: 94 },
  };
  for (const [id, hoverPath] of Object.entries(HOVER_BUBBLE_BASELINES)) {
    expect(existsSync(hoverPath), `missing hover baseline ${hoverPath}`).toBe(true);
    const hoverPng = PNG.sync.read(readFileSync(hoverPath));
    expect({ width: hoverPng.width, height: hoverPng.height }).toEqual({
      width: hoverExpected[id].width,
      height: hoverExpected[id].height,
    });
  }

  const html = readFileSync(BASELINE_HTML, 'utf8');
  // 图表基线为 ECharts 规格渲染（用户 2026-11-29 决策）：允许本地 ECharts 脚本，禁止远程 URL。
  expect(html).toContain('<script');
  expect(html).not.toContain('<canvas');
  expect(html).not.toMatch(/https?:\/\//);
  expect(html).toContain('data-baseline');
  expect(html).toContain('src="/node_modules/echarts/dist/echarts.min.js"');
  // R12：基线几何来自设计原型证据，不得复制实现新值。
  expect(html).toContain('.gauge-ring139{left:0;right:0;top:61.32%;bottom:0}');
  expect(html).toContain('.gauge-ring142{left:12.37%;right:12.37%;top:41.38%;bottom:32.63%}');
  expect(html).toContain('.gauge-ring143{left:20.97%;right:20.97%;top:68.58%;bottom:10.27%}');
  expect(html).toContain('.island-label{position:absolute;z-index:12;transform-origin:0 0;');
  expect(html).toContain('rotate(-32.25deg)');
  expect(html).not.toContain('perspective(500px)');
  expect(html).not.toContain('rotateX(55deg)');
  const sideMatches = html.match(/data-side="(left|right)"/g) ?? [];
  expect(sideMatches.length).toBeGreaterThanOrEqual(2);
  const scriptTags = html.match(/<script\b[^>]*>/g) ?? [];
  expect(scriptTags).toHaveLength(2);
  expect(scriptTags.filter((tag) => /src\s*=\s*["']https?:\/\//i.test(tag))).toEqual([]);

  const report = JSON.parse(readFileSync(BASELINE_REPORT, 'utf8')) as {
    assertions: {
      passed: boolean;
      fontsOk: boolean;
      imagesOk: boolean;
      componentsOk: boolean;
      consoleOk: boolean;
      chartsOk: boolean;
      staticConstraintsOk: boolean;
      bubblesDefaultHidden: boolean;
      hoverBubblesOk: boolean;
    };
    screenshot: { width: number; height: number };
    fonts: { ok: boolean };
    images: { failures: string[] };
    components: { ok: boolean; items: Array<{ ok: boolean }> };
    charts: { ok: boolean; ready: boolean; count: number; instances: number; canvasCount: number };
    staticConstraints: {
      scriptCount: number;
      scriptSrcs: string[];
      remoteScriptUrls: string[];
      canvasCount: number;
      chartCount: number;
      chartInstances: number;
      chartsReady: boolean;
      titleImageBackgrounds: string[];
    };
    hoverBubbles: {
      ok: boolean;
      defaultHidden: boolean;
      defaultVisibility: Array<{ id: string; visibility: string }>;
      items: Array<{
        id: string;
        path: string;
        box: { x: number; y: number; width: number; height: number };
        width: number;
        height: number;
        dimensionsOk: boolean;
      }>;
    };
  };
  expect(report.assertions.passed).toBe(true);
  expect(report.screenshot.width).toBe(1920);
  expect(report.screenshot.height).toBe(1080);
  expect(report.fonts.ok).toBe(true);
  expect(report.images.failures).toEqual([]);
  expect(report.components.ok).toBe(true);
  expect(report.components.items.every((item) => item.ok)).toBe(true);
  expect(report.assertions.consoleOk).toBe(true);
  expect(report.assertions.chartsOk).toBe(true);
  expect(report.charts.ok).toBe(true);
  expect(report.charts.ready).toBe(true);
  expect(report.charts.count).toBe(11);
  expect(report.charts.instances).toBe(11);
  expect(report.charts.canvasCount).toBe(11);
  expect(report.staticConstraints.scriptCount).toBe(2);
  expect(report.staticConstraints.scriptSrcs).toEqual(['/node_modules/echarts/dist/echarts.min.js']);
  expect(report.staticConstraints.remoteScriptUrls).toEqual([]);
  expect(report.staticConstraints.canvasCount).toBe(11);
  expect(report.staticConstraints.chartCount).toBe(11);
  expect(report.staticConstraints.chartInstances).toBe(11);
  expect(report.staticConstraints.chartsReady).toBe(true);
  expect(report.staticConstraints.titleImageBackgrounds.every((value) => value === 'none')).toBe(true);
  // R11：默认基线隐藏 H01/A01；hover 基线单独归档。
  expect(report.hoverBubbles.ok).toBe(true);
  expect(report.hoverBubbles.defaultHidden).toBe(true);
  expect(report.hoverBubbles.defaultVisibility).toHaveLength(2);
  expect(report.hoverBubbles.defaultVisibility.every((item) => item.visibility === 'hidden')).toBe(true);
  expect(report.hoverBubbles.items).toHaveLength(2);
  expect(report.hoverBubbles.items.every((item) => item.dimensionsOk && item.width > 0 && item.height > 0)).toBe(true);
  for (const item of report.hoverBubbles.items) {
    const expected = hoverExpected[item.id];
    expect(item.box.x).toBeCloseTo(expected.x, 1);
    expect(item.box.y).toBeCloseTo(expected.y, 1);
  }
  expect(report.assertions.bubblesDefaultHidden).toBe(true);
  expect(report.assertions.hoverBubblesOk).toBe(true);

  await testInfo.attach('baseline-report', { body: JSON.stringify(report, null, 2), contentType: 'application/json' });
});
