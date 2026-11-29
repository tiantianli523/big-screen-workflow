import React from 'react';
import { OnlineUsers } from '../../../services/contracts/self-service';
import { selfServiceAssets } from '../../../assets/self-service/resources';
import { SectionTitle } from './SectionTitle';
import { formatNumber } from '../../../utils/self-service';
import styles from './online-users.module.css';

function OnlineCard({
  peak,
  value,
}: {
  peak: boolean;
  value: number;
}) {
  return (
    <div className={[styles.onlineCard, peak ? styles.onlineRightCard : styles.onlineLeftCard].join(' ')}>
      <img className={`${styles.onlineVector} ${styles.onlineVectorBase}`} src={selfServiceAssets.onlineVector} alt="" />
      <img className={`${styles.onlineVector} ${styles.onlineVector226}`} src={selfServiceAssets.onlineVector226} alt="" />
      <img className={`${styles.onlineVector} ${styles.onlineVector225}`} src={selfServiceAssets.onlineVector225} alt="" />
      <div className={[styles.onlineValueRow, peak ? styles.onlineRightValueRow : styles.onlineLeftValueRow].join(' ')}>
        {peak && <span className={styles.onlinePeakLabel}>今日峰值</span>}
        <strong className={styles.onlineValue} data-testid={peak ? 'online-peak' : 'online-current'}>
          {formatNumber(value)}
        </strong>
      </div>
    </div>
  );
}

export function OnlineUsersCard({ online }: { online?: OnlineUsers }) {
  const current = online?.current ?? 0;
  const peak = online?.peak ?? 0;
  return (
    <section className={styles.onlinePanel} data-testid="online-users">
      <div className={styles.onlineTitleWrap}>
        <SectionTitle title="实时在线用户" testId="online-title" variant="online" />
      </div>
      <OnlineCard peak={false} value={current} />
      <OnlineCard peak value={peak} />
    </section>
  );
}
