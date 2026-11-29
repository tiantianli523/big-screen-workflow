import React, { useMemo } from 'react';
import Button from 'antd/es/button';
import ConfigProvider from 'antd/es/config-provider';
import { DeviceMetric } from '../../../services/contracts/self-service';
import { buildDeviceChartOption, formatNumber, SelfServiceChartSpec } from '../../../utils/self-service';
import chartSpecJson from '../charts/chart-spec.json';
import { EChart } from './EChart';
import styles from './device-chart.module.css';

const chartSpec = chartSpecJson as unknown as SelfServiceChartSpec;

export function DeviceChart({
  device,
  collapsed,
  showToggle,
  onToggle,
}: {
  device: DeviceMetric;
  collapsed: boolean;
  showToggle: boolean;
  onToggle: () => void;
}) {
  const option = useMemo(() => buildDeviceChartOption(chartSpec, device.trend), [device.trend]);
  return (
    <article
      className={[styles.deviceCard, collapsed ? styles.deviceCollapsed : ''].filter(Boolean).join(' ')}
      data-testid={`device-${device.id}`}
    >
      <header className={styles.deviceHead}>
        <div className={styles.deviceTitleRow}>
          <span className={styles.deviceName}>{device.name}</span>
          <strong className={styles.deviceValue}>{formatNumber(device.value)}</strong>
        </div>
        {showToggle && (
          <ConfigProvider autoInsertSpaceInButton={false}>
            <Button className={styles.deviceCollapse} onClick={onToggle} data-testid="device-collapse">
              {collapsed ? '展开' : '收起'}
            </Button>
          </ConfigProvider>
        )}
      </header>
      {!collapsed && (
        <EChart
          option={option}
          testId={`device-chart-${device.id}`}
          className={styles.devicePlot}
          ariaLabel={`${device.name}趋势柱状图`}
        />
      )}
    </article>
  );
}
