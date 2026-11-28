import { DashboardService, TrendPoint } from '../../contracts/dashboard';

export type MockScenario = 'success' | 'empty' | 'error';
const trend: TrendPoint[] = [
  { date: '11-15', value: 120 }, { date: '11-16', value: 160 },
  { date: '11-17', value: 140 }, { date: '11-18', value: 220 },
  { date: '11-19', value: 190 }, { date: '11-20', value: 260 },
  { date: '11-21', value: 310 },
];
const wait = (milliseconds: number) => new Promise<void>((resolve) => setTimeout(resolve, milliseconds));

export function createMockDashboardService(scenario: MockScenario = 'success', delay = 40): DashboardService {
  return {
    async getSummary() {
      await wait(delay);
      if (scenario === 'error') throw new Error('Mock 服务异常');
      return { totalSales: scenario === 'empty' ? 0 : 128600, orderCount: scenario === 'empty' ? 0 : 326, updatedAt: '2026-11-21T10:00:00+08:00' };
    },
    async getTrend() {
      await wait(delay);
      if (scenario === 'error') throw new Error('Mock 服务异常');
      return scenario === 'empty' ? [] : trend.map((point) => ({ ...point }));
    },
  };
}
