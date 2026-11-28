import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import { createFixtureServer } from '../../scripts/fixtures/http-server.mjs';
import { createHttpDashboardService } from '../../src/services/adapters/http/dashboard';

async function listen(server: Server): Promise<string> {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

async function close(server: Server): Promise<void> {
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
}

test('HTTP adapter converts backend DTOs into the internal contract', async () => {
  const server = createFixtureServer();
  const baseUrl = await listen(server);
  try {
    const service = createHttpDashboardService(baseUrl);
    assert.deepEqual(await service.getSummary(), { totalSales: 256800, orderCount: 652, updatedAt: '2026-11-21T12:00:00+08:00' });
    assert.equal((await service.getTrend()).length, 7);
  } finally { await close(server); }
});

test('HTTP adapter exposes non-2xx responses', async () => {
  const server = createServer((_request, response) => { response.statusCode = 500; response.end(); });
  const baseUrl = await listen(server);
  try {
    await assert.rejects(() => createHttpDashboardService(baseUrl).getSummary(), /HTTP 500/);
  } finally { await close(server); }
});
