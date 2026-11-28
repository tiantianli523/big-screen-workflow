import assert from 'node:assert/strict';
import test from 'node:test';
import { createMockDashboardService } from '../../src/services/adapters/mock/dashboard';

test('success mock returns the internal contract', async () => {
  const service = createMockDashboardService('success', 0);
  assert.deepEqual(await service.getSummary(), { totalSales: 128600, orderCount: 326, updatedAt: '2026-11-21T10:00:00+08:00' });
  assert.equal((await service.getTrend()).length, 7);
});

test('empty and error scenarios are deterministic', async () => {
  const empty = createMockDashboardService('empty', 0);
  assert.deepEqual(await empty.getTrend(), []);
  await assert.rejects(() => createMockDashboardService('error', 0).getSummary(), /Mock 服务异常/);
});
