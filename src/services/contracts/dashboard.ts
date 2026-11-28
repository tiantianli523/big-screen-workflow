export interface DashboardSummary {
  totalSales: number;
  orderCount: number;
  updatedAt: string;
}

export interface TrendPoint {
  date: string;
  value: number;
}

export interface DashboardService {
  getSummary(): Promise<DashboardSummary>;
  getTrend(): Promise<TrendPoint[]>;
}
