import React from 'react';
import Button from 'antd/es/button';
import { selfServiceAssets } from '../../assets/self-service/resources';
import { useClock } from './hooks/useClock';
import { useKioskHover } from './hooks/useKioskHover';
import { useSelfServiceDashboard } from './hooks/useSelfServiceDashboard';
import { HeaderBar } from './components/HeaderBar';
import { FilterBar } from './components/FilterBar';
import { OperationPanel } from './components/OperationPanel';
import { TerminalScene } from './components/TerminalScene';
import { Bubble } from './components/Bubble';
import { BottomTable } from './components/BottomTable';
import { OnlineUsersCard } from './components/OnlineUsersCard';
import { DevicePanel } from './components/DevicePanel';
import styles from './self-service.module.css';
import './fonts.module.css';

export function SelfServicePage() {
  const clock = useClock();
  const dashboard = useSelfServiceDashboard();
  const hover = useKioskHover(dashboard.scene.islands);
  const snapshot = dashboard.snapshot;

  return (
    <main className={styles.screenRoot} data-testid="screen" data-refresh-count={dashboard.refreshCount}>
      <img className={styles.screenBase} src={selfServiceAssets.pageBase} alt="" />
      <HeaderBar header={snapshot?.header} clock={clock} />
      <FilterBar
        filters={dashboard.filters}
        terminalOptions={dashboard.terminalOptions}
        onChange={dashboard.updateFilters}
        onSearch={dashboard.applySearch}
      />
      <OperationPanel
        metrics={snapshot?.operationMetrics ?? []}
        donutCards={snapshot?.donutCards ?? []}
        trendCharts={snapshot?.trendCharts ?? []}
        filters={dashboard.filters}
        onChange={dashboard.updateFilters}
      />
      <TerminalScene
        islands={dashboard.scene.islands}
        onKioskEnter={hover.showKiosk}
        onKioskLeave={hover.hideKiosk}
      />
      {hover.bubble && <Bubble bubble={hover.bubble} key={hover.bubble.id} />}
      <BottomTable rows={snapshot?.table ?? []} />
      <OnlineUsersCard online={snapshot?.online} />
      <DevicePanel
        devices={snapshot?.devices ?? []}
        collapsed={dashboard.devicesCollapsed}
        onToggle={dashboard.toggleDevices}
      />
      {dashboard.status === 'loading' && (
        <div className={styles.screenLoading} data-testid="loading">加载中…</div>
      )}
      {dashboard.error && (
        <div className={styles.screenError} role="alert">
          <span>{dashboard.error}</span>
          <Button className={styles.screenRetry} onClick={dashboard.retry} data-testid="retry">重试</Button>
        </div>
      )}
    </main>
  );
}
