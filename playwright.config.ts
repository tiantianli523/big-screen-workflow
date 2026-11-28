import { defineConfig } from '@playwright/test';

const phase = process.env.ACCEPTANCE_PHASE === 'post' ? 'post' : 'pre';
const requirement = process.env.REQUIREMENT_ID || 'demo';
const output = `artifacts/${requirement}/${phase}`;

export default defineConfig({
  testDir: './tests/acceptance',
  testMatch: `**/*.${phase}.spec.ts`,
  timeout: 30000,
  workers: 1,
  outputDir: `${output}/test-results`,
  reporter: [['list'], ['json', { outputFile: `${output}/results.json` }], ['html', { outputFolder: `${output}/html`, open: 'never' }]],
  use: { viewport: { width: 1920, height: 1080 }, actionTimeout: 10000, screenshot: 'only-on-failure', trace: 'retain-on-failure' },
});
