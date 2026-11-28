import { expect, test } from './cdp';

const appUrl = process.env.APP_URL || 'http://127.0.0.1:8080';
const apiUrl = process.env.API_URL || 'http://127.0.0.1:3100';

test('DEMO-API-001 HTTP DTO integration', async ({ cdpPage: page }, testInfo) => {
  const errors: string[] = [];
  const responses: Array<{ url: string; status: number }> = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', (response) => { if (response.url().startsWith(apiUrl)) responses.push({ url: response.url(), status: response.status() }); });
  await page.goto(appUrl);
  await expect(page.getByTestId('total-sales')).toHaveText('¥256,800');
  await expect(page.getByTestId('order-count')).toHaveText('652');
  await expect(page.getByTestId('trend-chart')).toBeVisible();
  await expect.poll(() => responses.length).toBe(2);
  expect(responses.every((response) => response.status === 200)).toBe(true);
  expect(responses.some((response) => response.url.endsWith('/api/summary'))).toBe(true);
  expect(responses.some((response) => response.url.endsWith('/api/trend'))).toBe(true);
  await testInfo.attach('network', { body: JSON.stringify(responses, null, 2), contentType: 'application/json' });
  await expect(page).toHaveScreenshot('demo-post.png', { animations: 'disabled', maxDiffPixelRatio: 0.01 });
  expect(errors).toEqual([]);
});
