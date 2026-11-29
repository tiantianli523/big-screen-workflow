import React from 'react';
import { CounterRow } from '../../../services/contracts/self-service';
import { SectionTitle } from './SectionTitle';
import styles from './bottom-table.module.css';

const HEAD_CELLS: Array<{ key: string; label: string; className: string }> = [
  { key: 'counter', label: '柜台号', className: styles.colCounter },
  { key: 'checkin', label: '值机次数', className: styles.colCheckin },
  { key: 'boarding', label: '登机次数', className: styles.colBoarding },
  { key: 'flight', label: '航班控制次数', className: styles.colFlight },
  { key: 'pass', label: '登机牌打印次数', className: styles.colPass },
];

export function BottomTable({ rows }: { rows: CounterRow[] }) {
  return (
    <section className={styles.tablePanel} data-testid="bottom-table">
      <div className={styles.tableTitleWrap}>
        <SectionTitle title="柜台各业务数据/设备数据列表" testId="bottom-table-title" variant="table" />
      </div>
      <div className={styles.tableGrid}>
        {rows.length === 0 ? (
          <div className={styles.tableEmpty} data-testid="table-empty">暂无数据</div>
        ) : (
          <>
            <div className={`${styles.tableRow} ${styles.tableHead}`}>
              {HEAD_CELLS.map((cell) => (
                <span className={`${styles.tableCell} ${cell.className}`} key={cell.key}>{cell.label}</span>
              ))}
            </div>
            {rows.map((row, index) => (
              <div className={styles.tableRow} data-testid={`table-row-${index}`} key={row.id}>
                <span className={`${styles.tableCell} ${styles.colCounter}`}>{row.counter}</span>
                <span className={`${styles.tableCell} ${styles.colCheckin}`}>
                  <span className={styles.checkinValue}>{row.checkinCount}</span>
                  <span className={styles.recordTag}>单: {row.singleCount}</span>
                  <span className={styles.recordTag}>多: {row.multiCount}</span>
                </span>
                <span className={`${styles.tableCell} ${styles.colBoarding}`}>{row.boardingCount}</span>
                <span className={`${styles.tableCell} ${styles.colFlight}`}>{row.flightControlCount}</span>
                <span className={`${styles.tableCell} ${styles.colPass}`}>{row.boardingPassCount}</span>
              </div>
            ))}
          </>
        )}
      </div>
    </section>
  );
}
