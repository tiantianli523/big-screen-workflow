import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts/core';
import { BarChart, PieChart } from 'echarts/charts';
import { GraphicComponent, GridComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import type { EChartsOption } from 'echarts';

echarts.use([BarChart, PieChart, GridComponent, TooltipComponent, GraphicComponent, CanvasRenderer]);

/**
 * 自服务大屏 ECharts 包装：CanvasRenderer、animation:false（由 chart-spec 提供）。
 * init 一次、setOption、ResizeObserver、dispose；字体就绪并完成绘制后设置
 * data-chart-ready="true"，供验收等待。
 */
export function EChart({
  option,
  testId,
  className,
  ariaLabel,
}: {
  option: EChartsOption;
  testId: string;
  className?: string;
  ariaLabel: string;
}) {
  const element = useRef<HTMLDivElement>(null);
  const chart = useRef<echarts.EChartsType | null>(null);

  useEffect(() => {
    const node = element.current;
    if (!node) {
      return undefined;
    }
    const instance = echarts.init(node, undefined, { renderer: 'canvas' });
    chart.current = instance;
    const observer = new ResizeObserver(() => instance.resize());
    observer.observe(node);
    return () => {
      observer.disconnect();
      instance.dispose();
      chart.current = null;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const apply = () => {
      const instance = chart.current;
      const node = element.current;
      if (cancelled || !instance || !node) {
        return;
      }
      instance.setOption(option, { notMerge: true });
      instance.resize();
      requestAnimationFrame(() => {
        if (!cancelled) {
          node.setAttribute('data-chart-ready', 'true');
        }
      });
    };
    if (document.fonts?.ready) {
      document.fonts.ready.then(apply).catch(() => apply());
    } else {
      apply();
    }
    return () => {
      cancelled = true;
    };
  }, [option]);

  return <div ref={element} className={className} data-testid={testId} data-chart-ready="false" role="img" aria-label={ariaLabel} />;
}
