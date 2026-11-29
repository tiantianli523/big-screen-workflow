import React from 'react';
import Select from 'antd/es/select';
import type { CSSProperties } from 'react';
import {
  CheckinType,
  DashboardFilters,
  DonutCard as DonutCardModel,
  OperationMetric,
  TrendChart,
} from '../../../services/contracts/self-service';
import { SectionTitle } from './SectionTitle';
import { OperationGauge } from './OperationGauge';
import { DonutCard } from './DonutCard';
import { TrendBarChart } from './TrendBarChart';
import styles from './operation-panel.module.css';

const CHECKIN_OPTIONS: Array<{ value: CheckinType; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'single', label: '单人值机' },
  { value: 'multi', label: '多人值机' },
];

const CHART_TEST_IDS: Record<TrendChart['id'], string> = {
  'checkin-trend': 'chart-checkin',
  'boarding-trend': 'chart-boarding',
  'flight-control-trend': 'chart-flight-control',
};

const CHART_POSITION_CLASSES: Record<TrendChart['id'], string> = {
  'checkin-trend': styles.opChartCheckin,
  'boarding-trend': styles.opChartBoarding,
  'flight-control-trend': styles.opChartFlightControl,
};

const arrowIcon = <i className={styles.opSelectTriangle} />;

function TrendChartCard({ chart }: { chart: TrendChart }) {
  const testId = CHART_TEST_IDS[chart.id];
  return (
    <section
      className={`${styles.opChartCard} ${CHART_POSITION_CLASSES[chart.id]}`}
      data-testid={testId}
    >
      <header className={styles.opChartHead}>
        <span className={styles.opChartTitle}>{chart.title}</span>
        {chart.series.length > 1 && (
          <div className={styles.opLegend}>
            {chart.series.map((series) => (
              <span className={styles.opLegendItem} key={series.name}>
                <i className={styles.opLegendDot} style={{ '--legend-color': series.color } as CSSProperties} />
                <span>{series.name}</span>
              </span>
            ))}
          </div>
        )}
      </header>
      <TrendBarChart chart={chart} testId={testId} />
    </section>
  );
}

export function OperationPanel({
  metrics,
  donutCards,
  trendCharts,
  filters,
  onChange,
}: {
  metrics: OperationMetric[];
  donutCards: DonutCardModel[];
  trendCharts: TrendChart[];
  filters: DashboardFilters;
  onChange: (patch: Partial<DashboardFilters>) => void;
}) {
  return (
    <section className={styles.opPanel} data-testid="left-panel">
      <SectionTitle title="业务操作数据" testId="left-title" />
      <div className={styles.opContent}>
        <div className={styles.opMetricsRow} data-testid="operation-metrics">
          {metrics.map((metric) => (
            <div className={styles.opGaugeSlot} key={metric.id}>
              <OperationGauge metric={metric} />
            </div>
          ))}
        </div>
        <Select<CheckinType>
          className={styles.opCheckinSelect}
          value={filters.checkinType === 'all' ? undefined : filters.checkinType}
          placeholder="值机"
          suffixIcon={arrowIcon}
          options={CHECKIN_OPTIONS}
          onChange={(value) => onChange({ checkinType: value })}
        />
        <div className={styles.opDonutRow}>
          {donutCards.map((card) => (
            <DonutCard
              card={card}
              key={card.id}
              active={filters.checkinType !== 'all' && filters.checkinType === card.id}
            />
          ))}
        </div>
        {trendCharts.map((chart) => <TrendChartCard chart={chart} key={chart.id} />)}
      </div>
    </section>
  );
}
