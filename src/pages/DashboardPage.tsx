import React, { useCallback, useEffect, useState } from 'react';
import Button from 'antd/es/button';
import dayjs from 'dayjs';
import { TrendChart } from '../charts/TrendChart';
import { DashboardSummary, TrendPoint } from '../services/contracts/dashboard';
import { dashboardService } from '../services/dashboard';

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary>();
  const [points, setPoints] = useState<TrendPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [nextSummary, nextPoints] = await Promise.all([dashboardService.getSummary(), dashboardService.getTrend()]);
      setSummary(nextSummary); setPoints(nextPoints);
    } catch (cause) { setError(cause instanceof Error ? cause.message : '未知错误'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  return <main className="dashboard">
    <header className="header"><h1>经营数据总览</h1><Button data-testid="refresh" onClick={() => void load()} loading={loading}>刷新</Button></header>
    {error && <div role="alert" className="error">{error}<Button data-testid="retry" onClick={() => void load()}>重试</Button></div>}
    <section className="metrics" aria-label="核心指标">
      <div className="metric"><span>销售额</span><strong data-testid="total-sales">{summary ? `¥${summary.totalSales.toLocaleString('en-US')}` : '--'}</strong></div>
      <div className="metric"><span>订单数</span><strong data-testid="order-count">{summary?.orderCount ?? '--'}</strong></div>
    </section>
    <section className="chart-panel"><h2>近七日趋势</h2>{points.length ? <TrendChart points={points} /> : <div data-testid="empty-trend" className="empty">暂无趋势数据</div>}</section>
    {points.length > 0 && <details className="data-view"><summary>查看趋势数据表</summary><table><thead><tr><th>日期</th><th>销售额</th></tr></thead><tbody>{points.map((point) => <tr key={point.date}><td>{point.date}</td><td>{point.value}</td></tr>)}</tbody></table></details>}
    <footer data-testid="updated-at">{summary ? `更新时间：${dayjs(summary.updatedAt).format('YYYY-MM-DD HH:mm')}` : '等待数据'}</footer>
  </main>;
}
