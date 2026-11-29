import test from 'node:test';
import assert from 'node:assert/strict';
import { createMockSelfServiceService } from '../../src/services/adapters/mock/self-service';
import { DashboardFilters } from '../../src/services/contracts/self-service';

const filters: DashboardFilters = {
  timeRange: '1m',
  terminal: 'T1',
  selfServiceStatus: 'all',
  checkinType: 'all',
  search: '',
};

test('mock success snapshot mirrors design values and dynamic islands', async () => {
  const service = createMockSelfServiceService('success', 0);
  const snapshot = await service.getSnapshot(filters);
  assert.equal(snapshot.operationMetrics.length, 3);
  assert.equal(snapshot.operationMetrics[0].value, 2120);
  assert.equal(snapshot.donutCards[0].total, 2300);
  assert.equal(snapshot.donutCards[1].total, 2700);
  assert.equal(snapshot.online.current, 100);
  assert.equal(snapshot.online.peak, 120);
  assert.equal(snapshot.devices.length, 6);
  assert.equal(snapshot.devices[0].value, 13120);
  assert.equal(snapshot.table.length, 5);
  assert.equal(snapshot.islands.length, 4);
  assert.equal(snapshot.islands.flatMap((island) => island.kiosks).length, 40);
  const faultKiosks = snapshot.islands.flatMap((island) => island.kiosks).filter((kiosk) => kiosk.status === 'fault');
  assert.deepEqual(faultKiosks.map((kiosk) => kiosk.id), ['A10']);
  assert.equal(snapshot.bubbles.length, 2);
  assert.equal(snapshot.bubbles[0].statusText, '在用');
  assert.equal(snapshot.bubbles[1].statusText, '未在用');
});

test('mock islands scenario returns arbitrary island counts and ids', async () => {
  const service = createMockSelfServiceService('islands', 0);
  const snapshot = await service.getSnapshot(filters);
  assert.equal(snapshot.islands.length, 3);
  assert.deepEqual(snapshot.islands.map((island) => island.id), ['N1', 'N2', 'N3']);
  assert.deepEqual(snapshot.islands.map((island) => island.label), ['N1岛', 'N2岛', 'N3岛']);
  assert.equal(snapshot.islands.flatMap((island) => island.kiosks).length, 6);
  assert.equal(snapshot.bubbles.length, 0);
});

test('mock filters kiosks, bubbles and table by status and search', async () => {
  const service = createMockSelfServiceService('success', 0);
  const fault = await service.getSnapshot({ ...filters, selfServiceStatus: 'fault' });
  assert.deepEqual(fault.islands.flatMap((island) => island.kiosks).map((kiosk) => kiosk.id), ['A10']);
  assert.equal(fault.bubbles.length, 0);
  const search = await service.getSnapshot({ ...filters, search: 'A01' });
  assert.equal(search.table.length, 5);
  assert.deepEqual(search.bubbles.map((bubble) => bubble.label), ['A01']);
});

test('mock empty snapshot clears data', async () => {
  const service = createMockSelfServiceService('empty', 0);
  const snapshot = await service.getSnapshot(filters);
  assert.equal(snapshot.operationMetrics[0].value, 0);
  assert.equal(snapshot.online.current, 0);
  assert.equal(snapshot.table.length, 0);
  assert.equal(snapshot.bubbles.length, 0);
  assert.equal(snapshot.islands.every((island) => island.kiosks.length === 0), true);
});

test('mock error rejects and loading waits until aborted', async () => {
  const errorService = createMockSelfServiceService('error', 0);
  await assert.rejects(() => errorService.getSnapshot(filters), /Mock 服务异常/);
  const loadingService = createMockSelfServiceService('loading', 0);
  const controller = new AbortController();
  const pending = loadingService.getSnapshot(filters, controller.signal);
  controller.abort();
  await assert.rejects(() => pending, /aborted/);
});

test('mock terminal options are provided', async () => {
  const service = createMockSelfServiceService('success', 0);
  assert.deepEqual(await service.getTerminalOptions(), ['T1', 'T2', 'T3']);
});
