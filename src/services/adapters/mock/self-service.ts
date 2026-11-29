import {
  CounterRow,
  DashboardFilters,
  DashboardService,
  DashboardSnapshot,
  DeviceMetric,
  DonutCard,
  Island,
  Kiosk,
  KioskStatus,
  SelfServiceScenario,
  TrendChart,
  TrendSeries,
} from '../../contracts/self-service';
import { buildKioskBubble, filterKiosks, filterTableRows } from '../../../utils/self-service';

const KIOSK_WIDTH = 70.54;
const KIOSK_HEIGHT = 126.66;
const ISLAND_WIDTH = 475.5;
const ISLAND_HEIGHT = 317.03;

const KIOSK_POSITIONS: Array<[number, number]> = [
  [69, 48],
  [112, 72],
  [155, 95],
  [199, 119],
  [242, 143],
  [148, 0],
  [190, 25],
  [234, 48],
  [277, 72],
  [320, 95],
];

// Sub-pixel anchor calibration per island, derived from the scaled device PNG.
const ISLAND_KIOSK_OFFSETS: Record<string, [number, number]> = {
  A: [0, 0],
  J: [0.5, -0.5],
  H: [0.5, 0],
  C: [0.5, 0],
};

// Sub-pixel calibration for island base/decor/label layers, derived from visual audit R5.
// 岛标签基准位置 74.65%/72.24% = 354.96/229.01px（相对岛 root）；A 岛设计标签为 349.6/232.92。
// T15 用户纠正：设计预览 glyph 中心相对实现偏左约 11.5px、偏下约 2px，标签统一校准 (-11.5, +2)。
const ISLAND_VISUAL_OFFSETS: Record<string, {
  base: [number, number];
  decor: [number, number];
  label: [number, number];
}> = {
  A: { base: [0, 0], decor: [12, 12], label: [-16.86, 5.91] },
  J: { base: [0.5, 0.5], decor: [12, 12], label: [-11.5, 2] },
  H: { base: [0.5, 0.5], decor: [12, -8], label: [-11.5, 2] },
  C: { base: [1, 1], decor: [-12, -12], label: [-11.5, 2] },
};

const BOARDING_VALUES = [80, 21, 26, 70, 83, 66, 43, 36, 22, 53, 80, 21, 26, 70, 83, 66, 43, 36, 36, 21, 21, 66, 43, 36];
const DEVICE_VALUES = [95, 36, 41, 85, 98, 81, 58, 51, 38, 68, 95, 36, 41, 85, 98, 81, 58, 51, 51, 36, 36, 81, 58, 51];
const CHECKIN_SINGLE = Array.from({ length: 24 }, () => 44);
const CHECKIN_MULTI = Array.from({ length: 24 }, () => 79);

function wait(milliseconds: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new Error('aborted'));
      return;
    }
    const timer = setTimeout(resolve, milliseconds);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new Error('aborted'));
    }, { once: true });
  });
}

function waitForAbort(signal?: AbortSignal): Promise<never> {
  return new Promise((_, reject) => {
    if (signal?.aborted) {
      reject(new Error('aborted'));
      return;
    }
    signal?.addEventListener('abort', () => reject(new Error('aborted')), { once: true });
  });
}

function makeKiosk(islandId: string, index: number, status: KioskStatus): Kiosk {
  const [baseX, baseY] = KIOSK_POSITIONS[index - 1];
  const [dx, dy] = ISLAND_KIOSK_OFFSETS[islandId] ?? [0, 0];
  return {
    id: `${islandId}${String(index).padStart(2, '0')}`,
    islandId,
    index,
    status,
    x: baseX + dx,
    y: baseY + dy,
    width: KIOSK_WIDTH,
    height: KIOSK_HEIGHT,
  };
}

function makeIsland(
  id: string,
  label: string,
  x: number,
  y: number,
  zIndex: number,
  kioskCount = 10,
  faultIndex?: number,
): Island {
  const kiosks = Array.from({ length: kioskCount }, (_, offset) => {
    const index = offset + 1;
    return makeKiosk(id, index, faultIndex === index ? 'fault' : 'normal');
  });
  const visual = ISLAND_VISUAL_OFFSETS[id] ?? { base: [0, 0], decor: [0, 0], label: [0, 0] };
  const [baseX, baseY] = visual.base;
  const [decorX, decorY] = visual.decor;
  const [labelX, labelY] = visual.label;
  return {
    id,
    label,
    x,
    y,
    width: ISLAND_WIDTH,
    height: ISLAND_HEIGHT,
    zIndex,
    baseOffset: { x: baseX, y: baseY },
    decorOffset: { x: decorX, y: decorY },
    labelOffset: { x: labelX, y: labelY },
    kiosks,
  };
}

function defaultIslands(): Island[] {
  return [
    makeIsland('A', 'A岛', 0, 151.69, 0, 10, 10),
    makeIsland('J', 'J岛', 275.27, 0, 1),
    makeIsland('H', 'H岛', 622.64, 214.64, 2),
    makeIsland('C', 'C岛', 338.98, 373.16, 3),
  ];
}

function dynamicIslands(): Island[] {
  return [
    makeIsland('N1', 'N1岛', 0, 0, 0, 2, 2),
    makeIsland('N2', 'N2岛', 275, 0, 1, 2),
    makeIsland('N3', 'N3岛', 550, 150, 2, 2),
  ];
}

function makeTrendSeries(): TrendSeries[] {
  return [
    { name: '单人', color: '#72F3FF', values: CHECKIN_SINGLE.slice() },
    { name: '多人', color: '#2363E4', values: CHECKIN_MULTI.slice() },
  ];
}

function makeTrendCharts(): TrendChart[] {
  return [
    { id: 'checkin-trend', title: '值机数据', series: makeTrendSeries() },
    {
      id: 'boarding-trend',
      title: '登机数据',
      series: [
        { name: '登机', color: '#2363E4', values: BOARDING_VALUES.slice() },
      ],
    },
    {
      id: 'flight-control-trend',
      title: '航班控制',
      series: [
        { name: '航班控制', color: '#2363E4', values: BOARDING_VALUES.slice() },
      ],
    },
  ];
}

function makeDonutCards(): DonutCard[] {
  const items = [
    { label: '仅值机', count: 100, percent: 19, color: '#FFFFFF' },
    { label: '值机+加行李', count: 200, percent: 27, color: '#72F3FF' },
    { label: '仅改座', count: 500, percent: 20, color: '#FFC700' },
    { label: '改座+加行李', count: 1020, percent: 34, color: '#1890FF' },
  ];
  return [
    { id: 'single', title: '单人值机', total: 2300, items: items.map((item) => ({ ...item })) },
    { id: 'multi', title: '多人值机', total: 2700, items: items.map((item) => ({ ...item })) },
  ];
}

function makeDevices(): DeviceMetric[] {
  return [
    { id: 'boarding-pass', name: '登机牌打印数', value: 13120, trend: DEVICE_VALUES.slice() },
    { id: 'bag-tag', name: '行李条打印数', value: 13120, trend: DEVICE_VALUES.slice() },
    { id: 'id-card', name: '身份证阅读器次数', value: 13120, trend: DEVICE_VALUES.slice() },
    { id: 'passport', name: '护照阅读器次数', value: 13120, trend: DEVICE_VALUES.slice() },
    { id: 'face', name: '人脸识别次数', value: 13120, trend: DEVICE_VALUES.slice() },
    { id: 'barcode', name: '条形码阅读器（只读）次数', value: 13120, trend: DEVICE_VALUES.slice() },
  ];
}

function makeTable(): CounterRow[] {
  return Array.from({ length: 5 }, (_, index) => ({
    id: `row-${index + 1}`,
    counter: 'A01',
    checkinCount: 104,
    singleCount: 54,
    multiCount: 50,
    boardingCount: 54,
    flightControlCount: 0,
    boardingPassCount: 160,
  }));
}

// 设计气泡 H01/A01 的外观保留，位置/指针方向与 hover 实现使用同一自动定位纯函数。
function designBubbles(islands: Island[]) {
  return [
    ['H', 'H01'],
    ['A', 'A01'],
  ].map(([islandId, kioskId]) => {
    const island = islands.find((item) => item.id === islandId);
    const kiosk = island?.kiosks.find((item) => item.id === kioskId);
    if (!island || !kiosk) {
      throw new Error(`missing design kiosk ${kioskId} in island ${islandId}`);
    }
    return buildKioskBubble(kiosk, island);
  });
}

function makeSnapshot(): DashboardSnapshot {
  const islands = defaultIslands();
  return {
    header: {
      clock: '09:01:00',
      date: '23/08/2022',
      weekday: '星期二',
      collectedAt: '12:32:00 08/08',
      title: 'XXXX大屏',
      copyright: ['中国民航信息网络股份有限公司版权所有', 'Copyright 2020 Travelsky Technology Limited'],
    },
    operationMetrics: [
      { id: 'checkin', label: '值机', value: 2120 },
      { id: 'boarding', label: '登机', value: 2120 },
      { id: 'flight-control', label: '航班控制', value: 2120 },
    ],
    donutCards: makeDonutCards(),
    trendCharts: makeTrendCharts(),
    online: { current: 100, peak: 120 },
    devices: makeDevices(),
    islands,
    bubbles: designBubbles(islands),
    table: makeTable(),
    updatedAt: '2026-11-29T01:30:00+08:00',
  };
}

function emptySnapshot(): DashboardSnapshot {
  const base = makeSnapshot();
  return {
    ...base,
    operationMetrics: base.operationMetrics.map((metric) => ({ ...metric, value: 0 })),
    donutCards: base.donutCards.map((card) => ({ ...card, total: 0, items: card.items.map((item) => ({ ...item, count: 0, percent: 0 })) })),
    trendCharts: base.trendCharts.map((chart) => ({
      ...chart,
      series: chart.series.map((series) => ({ ...series, values: Array.from({ length: 24 }, () => 0) })),
    })),
    online: { current: 0, peak: 0 },
    devices: base.devices.map((device) => ({ ...device, value: 0, trend: Array.from({ length: 24 }, () => 0) })),
    islands: base.islands.map((island) => ({ ...island, kiosks: [] })),
    bubbles: [],
    table: [],
  };
}

function applyFilters(snapshot: DashboardSnapshot, filters: DashboardFilters): DashboardSnapshot {
  const islands = snapshot.islands.map((island) => ({
    ...island,
    kiosks: filterKiosks(island.kiosks, filters.selfServiceStatus, filters.search),
  }));
  const visibleKioskIds = new Set(islands.flatMap((island) => island.kiosks.map((kiosk) => kiosk.id)));
  const needle = filters.search.trim().toLowerCase();
  return {
    ...snapshot,
    islands,
    bubbles: snapshot.bubbles.filter((bubble) => {
      if (!visibleKioskIds.has(bubble.kioskId)) {
        return false;
      }
      return !needle || bubble.label.toLowerCase().includes(needle) || bubble.kioskId.toLowerCase().includes(needle);
    }),
    table: filterTableRows(snapshot.table, filters.search),
  };
}

export function createMockSelfServiceService(
  scenario: SelfServiceScenario = 'success',
  delay = 40,
): DashboardService {
  return {
    async getTerminalOptions() {
      await wait(delay);
      if (scenario === 'error') {
        throw new Error('Mock 服务异常');
      }
      return ['T1', 'T2', 'T3'];
    },
    async getSnapshot(filters, signal) {
      if (scenario === 'loading') {
        return waitForAbort(signal);
      }
      await wait(delay, signal);
      if (scenario === 'error') {
        throw new Error('Mock 服务异常');
      }
      if (scenario === 'empty') {
        return emptySnapshot();
      }
      if (scenario === 'islands') {
        return applyFilters({ ...makeSnapshot(), islands: dynamicIslands(), bubbles: [] }, filters);
      }
      return applyFilters(makeSnapshot(), filters);
    },
  };
}
