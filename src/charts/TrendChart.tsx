import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts/core';
import { LineChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { TrendPoint } from '../services/contracts/dashboard';

echarts.use([LineChart, GridComponent, TooltipComponent, CanvasRenderer]);

export function TrendChart({ points }: { points: TrendPoint[] }) {
  const element = useRef<HTMLDivElement>(null);
  const chart = useRef<echarts.EChartsType | null>(null);
  useEffect(() => {
    if (!element.current) return;
    chart.current = echarts.init(element.current);
    const observer = new ResizeObserver(() => chart.current?.resize());
    observer.observe(element.current);
    return () => { observer.disconnect(); chart.current?.dispose(); chart.current = null; };
  }, []);
  useEffect(() => {
    chart.current?.setOption({
      animation: false, backgroundColor: 'transparent',
      grid: { left: 48, right: 24, top: 24, bottom: 36 },
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: points.map((point) => point.date), axisLine: { lineStyle: { color: '#456080' } } },
      yAxis: { type: 'value', splitLine: { lineStyle: { color: '#173252' } } },
      series: [{ type: 'line', smooth: true, data: points.map((point) => point.value), lineStyle: { color: '#37D5FF', width: 2 }, itemStyle: { color: '#37D5FF' }, areaStyle: { color: 'rgba(55,213,255,0.16)' } }],
    });
  }, [points]);
  return <div data-testid="trend-chart" role="img" aria-label="近七日销售趋势折线图" ref={element} style={{ width: 1120, height: 360 }} />;
}
