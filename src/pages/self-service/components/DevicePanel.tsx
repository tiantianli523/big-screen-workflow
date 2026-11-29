import React from 'react';
import { DeviceMetric } from '../../../services/contracts/self-service';
import { SectionTitle } from './SectionTitle';
import { DeviceChart } from './DeviceChart';
import styles from './device-panel.module.css';

export function DevicePanel({
  devices,
  collapsed,
  onToggle,
}: {
  devices: DeviceMetric[];
  collapsed: boolean;
  onToggle: () => void;
}) {
  return (
    <section className={styles.devicePanelRoot} data-testid="device-panel">
      <SectionTitle title="设备数据" testId="device-title" />
      <div className={styles.devicePanelContent}>
        {devices.map((device, index) => (
          <DeviceChart
            key={device.id}
            device={device}
            collapsed={collapsed}
            showToggle={index === 0}
            onToggle={onToggle}
          />
        ))}
      </div>
    </section>
  );
}
