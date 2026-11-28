import { test as base, chromium, expect, Page } from '@playwright/test';

export const test = base.extend<{ cdpPage: Page }>({
  cdpPage: async ({}, use) => {
    const endpoint = process.env.CDP_ENDPOINT || 'http://127.0.0.1:9222';
    const browser = await chromium.connectOverCDP(endpoint);
    const context = browser.contexts()[0];
    if (!context) throw new Error('CDP Chrome has no default context');
    const page = await context.newPage();
    await page.setViewportSize({ width: 1920, height: 1080 });
    await use(page);
    await page.close();
    await browser.close();
  },
});
export { expect };
