import React from 'react';
import { OperationMetric } from '../../../services/contracts/self-service';
import { selfServiceAssets } from '../../../assets/self-service/resources';
import { formatNumber } from '../../../utils/self-service';
import styles from './operation-gauge.module.css';

export function OperationGauge({ metric }: { metric: OperationMetric }) {
  const union = metric.id === 'checkin'
    ? selfServiceAssets.gaugeUnion
    : selfServiceAssets.gaugeUnion2;
  return (
    <div className={styles.gaugeRoot} data-testid={`gauge-${metric.id}`}>
      {/* 背景层：6 个装饰 SVG 子层；独立绝对定位，几何调整不影响标题层。 */}
      <div className={styles.gaugeBackgroundLayer} data-testid={`gauge-background-${metric.id}`}>
        <div className={styles.gaugeGlow141}><img src={selfServiceAssets.gaugeEllipse141} alt="" /></div>
        <div className={styles.gaugeRing152}><img src={selfServiceAssets.gaugeEllipse152} alt="" /></div>
        <div className={styles.gaugeRing139}><img src={selfServiceAssets.gaugeEllipse139} alt="" /></div>
        <div className={styles.gaugeRing142}><img src={selfServiceAssets.gaugeEllipse142} alt="" /></div>
        <div className={styles.gaugeRing143}><img src={selfServiceAssets.gaugeEllipse143} alt="" /></div>
        <div className={styles.gaugeUnion}><img src={union} alt="" /></div>
      </div>
      {/* 标题层：设计原型 tittle 18.5/8 89×51；名称自然宽居中，数值固定 89 宽。 */}
      <div className={styles.gaugeTitleLayer} data-testid={`gauge-title-${metric.id}`}>
        <span className={styles.gaugeName}>{metric.label}</span>
        <strong className={styles.gaugeValue}>{formatNumber(metric.value)}</strong>
      </div>
    </div>
  );
}
