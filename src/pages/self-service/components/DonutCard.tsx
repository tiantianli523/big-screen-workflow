import React, { useMemo } from 'react';
import { DonutCard as DonutCardModel } from '../../../services/contracts/self-service';
import { buildDonutChartOption, SelfServiceChartSpec } from '../../../utils/self-service';
import chartSpecJson from '../charts/chart-spec.json';
import { EChart } from './EChart';
import styles from './donut-card.module.css';

const chartSpec = chartSpecJson as unknown as SelfServiceChartSpec;

export function DonutCard({ card, active = false }: { card: DonutCardModel; active?: boolean }) {
  const option = useMemo(() => buildDonutChartOption(chartSpec, card.items), [card.items]);
  return (
    <article
      className={[styles.donutCard, active ? styles.donutCardActive : ''].filter(Boolean).join(' ')}
      data-testid={`donut-card-${card.id}`}
    >
      <header className={styles.donutHead}>
        <span className={styles.donutTitle}>{card.title}</span>
        <strong className={styles.donutTotal}>{card.total}</strong>
      </header>
      <div className={styles.donutContent}>
        <EChart
          option={option}
          testId={`donut-chart-${card.id}`}
          className={styles.donutChart}
          ariaLabel={`${card.title}环形图`}
        />
        <div className={styles.donutLegend}>
          {card.items.map((item) => (
            <div className={styles.donutLegendRow} key={item.label}>
              <span className={styles.donutLegendName}>
                <i className={styles.donutDot} style={{ background: item.color }} />
                <span className={styles.donutLegendNameText}>{item.label}</span>
              </span>
              <span className={styles.donutLegendValue} style={{ color: item.color }}>
                {item.count}/<br />{item.percent}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
