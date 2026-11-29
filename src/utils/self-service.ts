import type { EChartsOption } from 'echarts';
import {
  BubblePlacementMode,
  BubbleSide,
  CounterRow,
  DonutLegendItem,
  Island,
  Kiosk,
  KioskBubble,
  SelfServiceScenario,
  SelfServiceStatus,
  TrendSeries,
} from '../services/contracts/self-service';

const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
const SCENARIOS: SelfServiceScenario[] = ['success', 'empty', 'error', 'loading', 'islands'];

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function assertFinite(value: number, label: string): void {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${label} must be a finite number`);
  }
}

function assertPositive(value: number, label: string): void {
  assertFinite(value, label);
  if (value <= 0) {
    throw new RangeError(`${label} must be greater than 0`);
  }
}

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) {
    return '--';
  }
  const sign = value < 0 ? '-' : '';
  const absolute = Math.abs(value);
  const [integerPart, decimalPart] = String(absolute).split('.');
  const grouped = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}${grouped}${decimalPart ? `.${decimalPart}` : ''}`;
}

export function formatClock(date: Date): { clock: string; date: string; weekday: string } {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new RangeError('Invalid date');
  }
  return {
    clock: `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`,
    date: `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`,
    weekday: WEEKDAYS[date.getDay()],
  };
}

export function getScenarioFromQuery(query: string | null): SelfServiceScenario {
  if (query && SCENARIOS.includes(query as SelfServiceScenario)) {
    return query as SelfServiceScenario;
  }
  return 'success';
}

function normalizeSearch(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9一-龥]/g, '');
}

export function filterKiosks(kiosks: Kiosk[], status: SelfServiceStatus, search: string): Kiosk[] {
  const needle = normalizeSearch(search);
  return kiosks.filter((kiosk) => {
    const statusMatches = status === 'all' || kiosk.status === status;
    const searchMatches = !needle || normalizeSearch(kiosk.id).includes(needle);
    return statusMatches && searchMatches;
  });
}

export function filterTableRows(rows: CounterRow[], search: string): CounterRow[] {
  const needle = normalizeSearch(search);
  if (!needle) {
    return rows.slice();
  }
  return rows.filter((row) => normalizeSearch(row.counter).includes(needle));
}

export function buildIslandScene(islands: Island[]): { islands: Island[]; kiosks: Kiosk[] } {
  const normalized = islands.map((island) => {
    assertFinite(island.x, 'island.x');
    assertFinite(island.y, 'island.y');
    assertPositive(island.width, 'island.width');
    assertPositive(island.height, 'island.height');
    const kiosks = island.kiosks.map((kiosk) => {
      assertFinite(kiosk.x, 'kiosk.x');
      assertFinite(kiosk.y, 'kiosk.y');
      assertPositive(kiosk.width, 'kiosk.width');
      assertPositive(kiosk.height, 'kiosk.height');
      return { ...kiosk, islandId: island.id };
    });
    return { ...island, kiosks };
  });
  return { islands: normalized, kiosks: normalized.flatMap((island) => island.kiosks) };
}

export interface SceneFrame {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const SELF_SERVICE_SCENE_FRAME: SceneFrame = {
  x: 411,
  y: 165,
  width: 1098.14,
  height: 690.19,
};

const BUBBLE_WIDTH = 146;
const BUBBLE_HEIGHT = 94;

interface DesignBubbleStyle {
  width: number;
  height: number;
  statusText: string;
  statusColor: string;
}

// 设计 H01/A01 的气泡外观（尺寸/状态）保留；位置与指针方向按场景空间自动计算。
const DESIGN_BUBBLE_STYLES: Record<string, DesignBubbleStyle> = {
  H01: {
    width: 146,
    height: 94,
    statusText: '在用',
    statusColor: '#13A973',
  },
  A01: {
    width: 145,
    height: 94,
    statusText: '未在用',
    statusColor: '#FF0000',
  },
};

export interface BubbleRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BubbleSize {
  width: number;
  height: number;
}

export interface BubblePlacement {
  left: number;
  top: number;
  mode: BubblePlacementMode;
  side: BubbleSide;
  pointerSide: BubbleSide;
}

/** kiosk 图 71×127：顶面顶点 x=44..47（中心 45.5 ≈ 64.1% 宽）、y=0。 */
const KIOSK_TOP_VERTEX_RATIO = 0.641;

function clampWithin(value: number, min: number, max: number): number {
  if (max < min) {
    return min;
  }
  return Math.min(max, Math.max(min, value));
}

/**
 * 气泡定位（T15，尖端锚定）：
 * - 主放置 above：指针尖端 = kiosk 顶面顶点（x = kiosk.x + 0.641w、y = kiosk.y），
 *   panel 底 = kiosk 顶 y（top = tipY - height）；panel 优先在 tip 右侧（left = tipX），
 *   右侧放不下翻左侧（left = tipX - width），两侧都不足取空间更大侧并水平 clamp。
 * - above 纵向放不下（top < frame.top 或 kiosk 顶超出 frame 底）时回退 side：
 *   右侧优先（气泡左缘贴 kiosk 右缘）、不足翻左（气泡右缘贴 kiosk 左缘）、
 *   两侧都不足取更大侧并 clamp；纵向以 kiosk 中心对齐后 clamp 到 frame。
 * 边界：坐标/尺寸非有限、kiosk/气泡/frame 宽高非正抛 RangeError；
 * frame 可容纳气泡时所有输出保证完全位于 frame 内；frame 小于气泡时锚定 frame 左上。
 * `side` 在 above 表示 panel 在 tip 的右/左，在 side 表示气泡在 kiosk 的右/左；
 * `pointerSide` 始终指向 kiosk（above 的 tip 侧 / side 的贴边侧）。
 */
export function computeBubblePlacement(
  kioskRect: BubbleRect,
  bubble: BubbleSize,
  frame: SceneFrame,
): BubblePlacement {
  assertFinite(kioskRect.x, 'kioskRect.x');
  assertFinite(kioskRect.y, 'kioskRect.y');
  assertFinite(kioskRect.width, 'kioskRect.width');
  assertFinite(kioskRect.height, 'kioskRect.height');
  assertFinite(bubble.width, 'bubble.width');
  assertFinite(bubble.height, 'bubble.height');
  assertFinite(frame.x, 'frame.x');
  assertFinite(frame.y, 'frame.y');
  assertPositive(kioskRect.width, 'kioskRect.width');
  assertPositive(kioskRect.height, 'kioskRect.height');
  assertPositive(bubble.width, 'bubble.width');
  assertPositive(bubble.height, 'bubble.height');
  assertPositive(frame.width, 'frame.width');
  assertPositive(frame.height, 'frame.height');

  const frameRight = frame.x + frame.width;
  const frameBottom = frame.y + frame.height;
  const tipX = kioskRect.x + KIOSK_TOP_VERTEX_RATIO * kioskRect.width;
  const tipY = kioskRect.y;
  const aboveTop = tipY - bubble.height;

  // 主放置：指针尖端锚定 kiosk 顶面顶点，panel 底 = kiosk 顶。
  if (aboveTop >= frame.y && tipY <= frameBottom) {
    const rightSpace = frameRight - tipX;
    const leftSpace = tipX - frame.x;
    let side: BubbleSide;
    if (rightSpace >= bubble.width) {
      side = 'right';
    } else if (leftSpace >= bubble.width) {
      side = 'left';
    } else {
      side = rightSpace >= leftSpace ? 'right' : 'left';
    }
    const unclampedLeft = side === 'right' ? tipX : tipX - bubble.width;
    return {
      left: clampWithin(unclampedLeft, frame.x, frameRight - bubble.width),
      top: aboveTop,
      mode: 'above',
      side,
      pointerSide: side === 'right' ? 'left' : 'right',
    };
  }

  // 回退：气泡位于 kiosk 左/右侧并垂直居中，再 clamp 到 frame。
  const rightSpace = frameRight - (kioskRect.x + kioskRect.width);
  const leftSpace = kioskRect.x - frame.x;
  let side: BubbleSide;
  if (rightSpace >= bubble.width) {
    side = 'right';
  } else if (leftSpace >= bubble.width) {
    side = 'left';
  } else {
    side = rightSpace >= leftSpace ? 'right' : 'left';
  }
  const unclampedLeft = side === 'right'
    ? kioskRect.x + kioskRect.width
    : kioskRect.x - bubble.width;
  return {
    left: clampWithin(unclampedLeft, frame.x, frameRight - bubble.width),
    top: clampWithin(
      kioskRect.y + kioskRect.height / 2 - bubble.height / 2,
      frame.y,
      frameBottom - bubble.height,
    ),
    mode: 'side',
    side,
    pointerSide: side === 'right' ? 'left' : 'right',
  };
}

/**
 * hover 气泡：任意 kiosk（含 H01/A01）均以设备页面坐标（场景框 + 岛 + 设备）计算，
 * 位置由 `computeBubblePlacement` 给出：尖端锚定 kiosk 顶面顶点（above），
 * 上方放不下时回退 side 并 clamp 到场景框。
 * H01/A01 保留设计尺寸/状态文字；其他 kiosk fault → 未在用/红色，normal → 在用/绿色。
 */
export function buildKioskBubble(
  kiosk: Kiosk,
  island: Island,
  frame: SceneFrame = SELF_SERVICE_SCENE_FRAME,
): KioskBubble {
  assertFinite(island.x, 'island.x');
  assertFinite(island.y, 'island.y');
  assertFinite(kiosk.x, 'kiosk.x');
  assertFinite(kiosk.y, 'kiosk.y');
  assertPositive(kiosk.width, 'kiosk.width');
  assertPositive(kiosk.height, 'kiosk.height');

  const fault = kiosk.status === 'fault';
  const style = DESIGN_BUBBLE_STYLES[kiosk.id] ?? {
    width: BUBBLE_WIDTH,
    height: BUBBLE_HEIGHT,
    statusText: fault ? '未在用' : '在用',
    statusColor: fault ? '#FF0000' : '#13A973',
  };
  const kioskRect = {
    x: frame.x + island.x + kiosk.x,
    y: frame.y + island.y + kiosk.y,
    width: kiosk.width,
    height: kiosk.height,
  };
  const placement = computeBubblePlacement(
    kioskRect,
    { width: style.width, height: style.height },
    frame,
  );
  return {
    id: `bubble-${kiosk.id}`,
    kioskId: kiosk.id,
    label: kiosk.id,
    statusText: style.statusText,
    statusColor: style.statusColor,
    x: placement.left,
    y: placement.top,
    width: style.width,
    height: style.height,
    mode: placement.mode,
    side: placement.side,
    pointerSide: placement.pointerSide,
  };
}

const CHART_SLOTS = 24;

export type SelfServiceTrendChartKey = 'trend-checkin' | 'trend-boarding' | 'trend-flight-control';
export type SelfServiceChartKey = SelfServiceTrendChartKey | 'device' | 'donut';

/** 共享 ECharts 图表规格（`src/pages/self-service/charts/chart-spec.json`）。 */
export interface SelfServiceChartSpec {
  chartOptions: Record<SelfServiceChartKey, EChartsOption>;
}

type LooseSeries = Record<string, unknown>;

function clampPercent(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return 0;
  }
  return Math.min(100, Math.max(0, value));
}

function normalizeChartValues(values: number[] | undefined): number[] {
  return Array.from({ length: CHART_SLOTS }, (_, index) => clampPercent(values?.[index]));
}

function cloneChartOption(option: EChartsOption): EChartsOption {
  return JSON.parse(JSON.stringify(option)) as EChartsOption;
}

function chartSeries(option: EChartsOption): LooseSeries[] {
  return (option.series ?? []) as unknown as LooseSeries[];
}

function replaceSeries(option: EChartsOption, series: LooseSeries[]): EChartsOption {
  return { ...option, series } as EChartsOption;
}

/**
 * 趋势柱图：使用 spec 中的 grid/轴/柱宽/柱距/渐变，仅用运行时 series 替换名称与 24 点数据。
 * 边界：缺项/非有限/负数 → 0，>100 → 100；不修改传入 spec。
 */
export function buildTrendChartOption(
  spec: SelfServiceChartSpec,
  key: SelfServiceTrendChartKey,
  series: TrendSeries[],
): EChartsOption {
  const option = cloneChartOption(spec.chartOptions[key]);
  const templates = chartSeries(option);
  const count = Math.min(series.length, templates.length);
  const next = templates.slice(0, count).map((template, index) => ({
    ...template,
    name: series[index].name,
    data: normalizeChartValues(series[index].values),
  }));
  return replaceSeries(option, next);
}

/**
 * 设备柱图：使用 spec 中的单系列模板，替换为运行时 24 点数据。
 * 边界：缺项/非有限/负数 → 0，>100 → 100；始终保留 24 个数据点。
 */
export function buildDeviceChartOption(
  spec: SelfServiceChartSpec,
  values: number[] | undefined,
): EChartsOption {
  const option = cloneChartOption(spec.chartOptions.device);
  const next = chartSeries(option).map((template, index) => (
    index === 0 ? { ...template, data: normalizeChartValues(values) } : template
  ));
  return replaceSeries(option, next);
}

/**
 * 环形图：spec 模板决定扇区顺序/颜色/半径/中心；运行时图例项按颜色映射 percent。
 * 边界：缺失项保留模板设计值；非有限/负数 → 0，>100 → 100；不修改传入 spec。
 */
export function buildDonutChartOption(
  spec: SelfServiceChartSpec,
  items: DonutLegendItem[],
): EChartsOption {
  const option = cloneChartOption(spec.chartOptions.donut);
  const byColor = new Map(items.map((item) => [item.color, item]));
  const byName = new Map(items.map((item) => [item.label, item]));
  const next = chartSeries(option).map((template) => {
    const templateData = (template.data ?? []) as LooseSeries[];
    return {
      ...template,
      data: templateData.map((datum) => {
        const itemStyle = datum.itemStyle as LooseSeries | undefined;
        const color = itemStyle?.color;
        const item = (typeof color === 'string' ? byColor.get(color) : undefined)
          ?? byName.get(String(datum.name));
        return {
          ...datum,
          name: item?.label ?? datum.name,
          value: item ? clampPercent(item.percent) : datum.value,
        };
      }),
    };
  });
  return replaceSeries(option, next);
}
