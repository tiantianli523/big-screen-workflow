# 内部数据契约

```ts
interface DashboardSummary { totalSales: number; orderCount: number; updatedAt: string }
interface TrendPoint { date: string; value: number }
interface DashboardService {
  getSummary(): Promise<DashboardSummary>;
  getTrend(): Promise<TrendPoint[]>;
}
```

- 加载：刷新按钮显示 loading。
- 空数据：KPI 为 0，趋势区域显示“暂无趋势数据”。
- 错误：显示 `role=alert` 和重试按钮。
- 页面只依赖上述内部契约，不依赖后端 DTO。
