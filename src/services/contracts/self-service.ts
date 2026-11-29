export type KioskStatus = 'normal' | 'fault';

export interface Island {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  baseOffset?: { x: number; y: number };
  decorOffset?: { x: number; y: number };
  labelOffset?: { x: number; y: number };
  kiosks: Kiosk[];
}

export interface Kiosk {
  id: string;
  islandId: string;
  index: number;
  status: KioskStatus;
  x: number;
  y: number;
  width: number;
  height: number;
}

export type BubbleSide = 'left' | 'right';
export type BubblePlacementMode = 'above' | 'side';

export interface KioskBubble {
  id: string;
  kioskId: string;
  label: string;
  statusText: string;
  statusColor: string;
  x: number;
  y: number;
  width: number;
  height: number;
  mode: BubblePlacementMode;
  side: BubbleSide;
  pointerSide: BubbleSide;
}

export interface HeaderInfo {
  clock: string;
  date: string;
  weekday: string;
  collectedAt: string;
  title: string;
  copyright: string[];
}

export interface OperationMetric {
  id: 'checkin' | 'boarding' | 'flight-control';
  label: string;
  value: number;
}

export interface DonutLegendItem {
  label: string;
  count: number;
  percent: number;
  color: string;
}

export interface DonutCard {
  id: 'single' | 'multi';
  title: string;
  total: number;
  items: DonutLegendItem[];
}

export interface TrendSeries {
  name: string;
  color: string;
  values: number[];
}

export interface TrendChart {
  id: 'checkin-trend' | 'boarding-trend' | 'flight-control-trend';
  title: string;
  series: TrendSeries[];
}

export interface DeviceMetric {
  id: 'boarding-pass' | 'bag-tag' | 'id-card' | 'passport' | 'face' | 'barcode';
  name: string;
  value: number;
  trend: number[];
}

export interface OnlineUsers {
  current: number;
  peak: number;
}

export interface CounterRow {
  id: string;
  counter: string;
  checkinCount: number;
  singleCount: number;
  multiCount: number;
  boardingCount: number;
  flightControlCount: number;
  boardingPassCount: number;
}

export type TimeRange = '1m' | '5m' | '15m';
export type SelfServiceStatus = 'all' | 'normal' | 'fault';
export type CheckinType = 'all' | 'single' | 'multi';

export interface DashboardFilters {
  timeRange: TimeRange;
  terminal: string;
  selfServiceStatus: SelfServiceStatus;
  checkinType: CheckinType;
  search: string;
}

export interface DashboardSnapshot {
  header: HeaderInfo;
  operationMetrics: OperationMetric[];
  donutCards: DonutCard[];
  trendCharts: TrendChart[];
  online: OnlineUsers;
  devices: DeviceMetric[];
  islands: Island[];
  bubbles: KioskBubble[];
  table: CounterRow[];
  updatedAt: string;
}

export interface DashboardService {
  getTerminalOptions(): Promise<string[]>;
  getSnapshot(filters: DashboardFilters, signal?: AbortSignal): Promise<DashboardSnapshot>;
}

export type SelfServiceScenario = 'success' | 'empty' | 'error' | 'loading' | 'islands';
