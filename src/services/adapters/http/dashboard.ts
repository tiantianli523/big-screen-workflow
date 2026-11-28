import { DashboardService } from '../../contracts/dashboard';

interface SummaryDto { total_sales: number; order_count: number; updated_at: string; }
interface TrendDto { points: Array<{ day: string; sales: number }>; }

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`);
  return response.json() as Promise<T>;
}

export function createHttpDashboardService(baseUrl: string): DashboardService {
  const root = baseUrl.replace(/\/$/, '');
  return {
    async getSummary() {
      const dto = await getJson<SummaryDto>(`${root}/api/summary`);
      return { totalSales: dto.total_sales, orderCount: dto.order_count, updatedAt: dto.updated_at };
    },
    async getTrend() {
      const dto = await getJson<TrendDto>(`${root}/api/trend`);
      return dto.points.map((point) => ({ date: point.day, value: point.sales }));
    },
  };
}
