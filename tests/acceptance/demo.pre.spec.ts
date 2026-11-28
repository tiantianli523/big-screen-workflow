import { expect, test } from './cdp';

const url = process.env.APP_URL || 'http://127.0.0.1:8080';

test('DEMO-UI-001 and DEMO-FLOW-001 success', async ({ cdpPage: page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto(url);
  await expect(page.getByTestId('total-sales')).toHaveText('¥128,600');
  await expect(page.getByTestId('order-count')).toHaveText('326');
  await expect(page.getByTestId('trend-chart')).toBeVisible();
  const title = await page.locator('h1').evaluate((node) => ({ fontSize: getComputedStyle(node).fontSize, fontWeight: getComputedStyle(node).fontWeight }));
  expect(title).toEqual({ fontSize: '40px', fontWeight: '600' });
  const panel = await page.locator('.chart-panel').boundingBox();
  expect(panel?.width).toBe(1168);
  expect(panel?.height).toBe(480);
  const metrics = await page.locator('.metric strong').first().evaluate((node) => ({ fontSize: getComputedStyle(node).fontSize, color: getComputedStyle(node).color }));
  expect(metrics).toEqual({ fontSize: '42px', color: 'rgb(55, 213, 255)' });
  await testInfo.attach('dom-metrics', { body: JSON.stringify({ title, panel, metrics }, null, 2), contentType: 'application/json' });
  await expect(page).toHaveScreenshot('demo-pre.png', { animations: 'disabled', maxDiffPixelRatio: 0.01 });
  expect(errors).toEqual([]);
});

test('DEMO-FLOW-001 empty and error states', async ({ cdpPage: page }) => {
  await page.goto(`${url}/?mockScenario=empty`);
  await expect(page.getByTestId('empty-trend')).toHaveText('暂无趋势数据');
  await expect(page.getByTestId('total-sales')).toHaveText('¥0');
  await page.goto(`${url}/?mockScenario=error`);
  await expect(page.getByRole('alert')).toContainText('Mock 服务异常');
  await expect(page.getByTestId('retry')).toBeVisible();
});
