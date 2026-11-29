import React, { useState } from 'react';
import Select from 'antd/es/select';
import Input from 'antd/es/input';
import Button from 'antd/es/button';
import ConfigProvider from 'antd/es/config-provider';
import {
  DashboardFilters,
  SelfServiceStatus,
  TimeRange,
} from '../../../services/contracts/self-service';
import { selfServiceAssets } from '../../../assets/self-service/resources';
import styles from './filter-bar.module.css';

const TIME_OPTIONS: Array<{ value: TimeRange; label: string }> = [
  { value: '1m', label: '1分钟' },
  { value: '5m', label: '5分钟' },
  { value: '15m', label: '15分钟' },
];

const STATUS_OPTIONS: Array<{ value: SelfServiceStatus; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'normal', label: '正常' },
  { value: 'fault', label: '故障' },
];

const arrowIcon = <i className={styles.arrowTriangle} />;

export function FilterBar({
  filters,
  terminalOptions,
  onChange,
  onSearch,
}: {
  filters: DashboardFilters;
  terminalOptions: string[];
  onChange: (patch: Partial<DashboardFilters>) => void;
  onSearch: (value: string) => void;
}) {
  const [search, setSearch] = useState(filters.search);
  const terminals = terminalOptions.map((option) => ({ value: option, label: option }));
  const submit = () => onSearch(search);

  return (
    <div className={styles.filterBarRoot} data-testid="filter-bar">
      <div className={styles.filterSegment} data-testid="filter-time">
        <Select<TimeRange>
          className={`${styles.filterSelect} ${styles.filterTime}`}
          value={filters.timeRange}
          options={TIME_OPTIONS}
          suffixIcon={arrowIcon}
          onChange={(value) => onChange({ timeRange: value })}
        />
      </div>
      <div className={styles.filterSegment} data-testid="filter-terminal">
        <Select<string>
          className={`${styles.filterSelect} ${styles.filterTerminal}`}
          value={filters.terminal || undefined}
          placeholder="航站楼"
          options={terminals}
          suffixIcon={arrowIcon}
          onChange={(value) => onChange({ terminal: value })}
        />
      </div>
      <div className={styles.filterSegment} data-testid="filter-status">
        <Select<SelfServiceStatus>
          className={`${styles.filterSelect} ${styles.filterStatus}`}
          value={filters.selfServiceStatus === 'all' ? undefined : filters.selfServiceStatus}
          placeholder="自助值机"
          options={STATUS_OPTIONS}
          suffixIcon={arrowIcon}
          onChange={(value) => onChange({ selfServiceStatus: value })}
        />
      </div>
      <div className={styles.filterSearchBox}>
        <img className={styles.filterSearchIcon} src={selfServiceAssets.searchIcon} alt="" />
        <Input
          className={styles.filterSearchInput}
          value={search}
          placeholder="请输入"
          onChange={(event) => setSearch(event.target.value)}
          onPressEnter={submit}
          data-testid="search-input"
        />
      </div>
      <ConfigProvider autoInsertSpaceInButton={false}>
        <Button className={styles.filterSearchButton} onClick={submit} data-testid="search-button">
          搜索
        </Button>
      </ConfigProvider>
    </div>
  );
}
