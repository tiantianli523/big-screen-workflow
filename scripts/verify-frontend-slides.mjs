import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const file = pathToFileURL(resolve('presentations/self-service-workflow-frontend.html')).href;
const output = resolve('artifacts/frontend-slides');
await mkdir(output, { recursive: true });
const localChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser = await chromium.launch({ headless: true, executablePath: existsSync(localChrome) ? localChrome : undefined });
const failures = [];
try {
  for (const viewport of [{ width: 1280, height: 720 }, { width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport });
    await page.route(/^https?:/, (route) => route.abort());
    for (let index = 1; index <= 15; index += 1) {
      await page.goto(`${file}#/${index}`, { waitUntil: 'domcontentloaded' });
      await page.locator('.slide.active').waitFor();
      const result = await page.evaluate(() => {
        const active = document.querySelectorAll('.slide.active');
        const stage = document.querySelector('.deck-stage').getBoundingClientRect();
        const paper = document.querySelector('.slide.active .paper');
        const overflowing = [...document.querySelectorAll('.slide.active h1,.slide.active h2,.slide.active h3,.slide.active h4,.slide.active p,.slide.active td,.slide.active th,.slide.active li')]
          .filter((node) => node.scrollWidth > node.clientWidth + 2 || node.scrollHeight > node.clientHeight + 2)
          .map((node) => node.textContent.trim().slice(0, 50));
        return {
          activeCount: active.length,
          ratio: stage.width / stage.height,
          paperOverflow: paper ? paper.scrollHeight > paper.clientHeight + 2 : true,
          overflowing,
        };
      });
      if (result.activeCount !== 1) failures.push(`slide ${index}: ${result.activeCount} active slides`);
      if (Math.abs(result.ratio - 16 / 9) > 0.01) failures.push(`slide ${index}: stage ratio ${result.ratio}`);
      if (result.paperOverflow) failures.push(`slide ${index}: paper content overflow`);
      if (result.overflowing.length) failures.push(`slide ${index}: text overflow ${result.overflowing.join(', ')}`);
      if (viewport.width === 1280 || [1, 3, 15].includes(index)) {
        await page.screenshot({ path: resolve(output, `${viewport.width}-slide-${String(index).padStart(2, '0')}.png`) });
      }
    }
    await page.close();
  }
} finally { await browser.close(); }
if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; }
else console.log('Verified 15 slides at desktop and phone viewports: fixed 16:9, one active slide, no detected content overflow.');
