import React, { useMemo } from 'react';
import { TrendSeries } from '../../../services/contracts/self-service';
import {
  buildTrendChartOption,
  SelfServiceChartSpec,
  SelfServiceTrendChartKey,
} from '../../../utils/self-service';
import chartSpecJson from '../charts/chart-spec.json';
import { EChart } from './EChart';
import styles from './trend-bar-chart.module.css';

const chartSpec = chartSpecJson as unknown as SelfServiceChartSpec;

const TREND_KEY_BY_TEST_ID: Record<string, SelfServiceTrendChartKey> = {
  'chart-checkin': 'trend-checkin',
  'chart-boarding': 'trend-boarding',
  'chart-flight-control': 'trend-flight-control',
};

export function TrendBarChart({
  chart,
  testId,
}: {
  chart: { series: TrendSeries[] };
  testId: string;
}) {
  const chartKey = TREND_KEY_BY_TEST_ID[testId] ?? 'trend-checkin';
  const option = useMemo(
    () => buildTrendChartOption(chartSpec, chartKey, chart.series),
    [chartKey, chart.series],
  );
  return (
    <EChart
      option={option}
      testId={`${testId}-plot`}
      className={styles.plot}
      ariaLabel={`${testId} 趋势柱状图`}
    />
  );
}
