import React from 'react';
import { HeaderInfo } from '../../../services/contracts/self-service';
import { ClockValue } from '../hooks/useClock';
import { selfServiceAssets } from '../../../assets/self-service/resources';
import styles from './header-bar.module.css';

export function HeaderBar({ header, clock }: { header?: HeaderInfo; clock: ClockValue }) {
  const copyright = header?.copyright ?? ['中国民航信息网络股份有限公司版权所有', 'Copyright 2020 Travelsky Technology Limited'];
  return (
    <header className={styles.headerBar} data-testid="header-bar">
      <img className={`${styles.headerWing} ${styles.headerLeftWing}`} src={selfServiceAssets.headerLeftWing} alt="" />
      <img className={`${styles.headerWing} ${styles.headerCenterWing}`} src={selfServiceAssets.headerCenterWing} alt="" />
      <img className={`${styles.headerWing} ${styles.headerRightWing}`} src={selfServiceAssets.headerRightWing} alt="" />

      <div className={styles.headerClockGroup}>
        <div className={styles.headerClockBlock}>
          <span className={styles.headerClock} data-testid="clock">{clock.clock}</span>
          <div className={styles.headerDateRow}>
            <span className={styles.headerDate}>{clock.date}</span>
            <span className={styles.headerWeekday}>{clock.weekday}</span>
          </div>
        </div>
        <img className={styles.headerDivider} src={selfServiceAssets.headerDivider} alt="" />
        <div className={styles.headerCollected}>
          <img className={styles.headerClockIcon} src={selfServiceAssets.headerClockIcon} alt="" />
          <div className={styles.headerCollectedText}>
            <span className={styles.headerCollectedTime} data-testid="collected-at">{header?.collectedAt ?? '--'}</span>
            <span className={styles.headerCollectedLabel}>最近数据采集时间</span>
          </div>
        </div>
      </div>

      <span className={styles.headerTitle} data-testid="page-title">{header?.title ?? 'XXXX大屏'}</span>

      <div className={styles.headerCopyrightGroup}>
        <img className={styles.headerLogo} src={selfServiceAssets.logo} alt="" />
        <div className={styles.headerCopyrightText}>
          <span>{copyright[0]}</span>
          <span>{copyright[1]}</span>
        </div>
      </div>
    </header>
  );
}
