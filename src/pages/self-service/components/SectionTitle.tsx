import React from 'react';
import { selfServiceAssets } from '../../../assets/self-service/resources';
import styles from './section-title.module.css';

const VARIANT_CLASS = {
  section: styles.sectionTitle,
  table: styles.sectionTitleTable,
  online: styles.sectionTitleOnline,
};

export function SectionTitle({
  title,
  testId,
  variant = 'section',
}: {
  title: string;
  testId: string;
  variant?: 'section' | 'table' | 'online';
}) {
  const vector22 = variant === 'table'
    ? selfServiceAssets.tableTitleVector22
    : selfServiceAssets.sectionTitleVector22;
  return (
    <div className={VARIANT_CLASS[variant]} data-testid={testId}>
      <img className={styles.sectionTitleVector22} src={vector22} alt="" />
      <img className={styles.sectionTitleVector25} src={selfServiceAssets.tableTitleVector25} alt="" />
      <img className={styles.sectionTitleVector23} src={selfServiceAssets.tableTitleVector23} alt="" />
      <img className={styles.sectionTitleVector26} src={selfServiceAssets.tableTitleVector26} alt="" />
      <span className={styles.sectionTitleText}>{title}</span>
    </div>
  );
}
