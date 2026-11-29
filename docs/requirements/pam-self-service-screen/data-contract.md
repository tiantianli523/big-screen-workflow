# 内部数据契约

## TypeScript 类型

```ts
export type KioskStatus = 'normal' | 'fault';

export interface Island {
  id: string;              // 接口回传，不限定 A/J/C/H
  label: string;           // 例如 A岛
  x: number;               // 场景容器内坐标
  y: number;
  width: number;
  height: number;
  zIndex: number;
  baseOffset?: { x: number; y: number };   // 视觉校准：岛底座亚像素偏移
  decorOffset?: { x: number; y: number };  // 视觉校准：岛装饰亚像素偏移
  labelOffset?: { x: number; y: number };  // 视觉校准：岛标签亚像素偏移
  kiosks: Kiosk[];
}

export interface Kiosk {
  id: string;              // 例如 A01，接口回传
  islandId: string;        // 关联 Island.id
  index: number;           // 岛内序号
  status: KioskStatus;
  x: number;               // 岛组内设计坐标
  y: number;               // 岛组内设计坐标
  width: number;           // 70.54（Mock 设计值）
  height: number;          // 126.66（Mock 设计值）
}

export interface KioskBubble {
  id: string;              // 例如 bubble-H01
  kioskId: string;         // H-01 / A-01
  label: string;           // H01 / A01
  statusText: string;      // 在用 / 未在用
  statusColor: string;     // #13A973 / #FF0000
  x: number;               // 页面设计坐标
  y: number;               // 页面设计坐标
  width: number;           // 146 / 145
  height: number;          // 94
  rotation: number;        // 0 / 180
}

export interface HeaderInfo {
  clock: string;           // HH:mm:ss，实时
  date: string;            // DD/MM/YYYY
  weekday: string;         // 星期X
  collectedAt: string;     // 最近数据采集时间
  title: string;           // XXXX大屏
  copyright: string[];     // 两行版权文案
}

export interface OperationMetric {
  id: 'checkin' | 'boarding' | 'flight-control';
  label: string;           // 值机 / 登机 / 航班控制
  value: number;           // 2120
}

export interface DonutLegendItem {
  label: string;           // 仅值机 / 值机+加行李 / 仅改座 / 改座+加行李
  count: number;           // 100 / 200 / 500 / 1020
  percent: number;         // 19 / 27 / 20 / 34
  color: string;           // #FFFFFF / #72F3FF / #FFC700 / #1890FF
}

export interface DonutCard {
  id: 'single' | 'multi';
  title: string;           // 单人值机 / 多人值机
  total: number;           // 2300 / 2700
  items: DonutLegendItem[];
  // 展示：图例由 items 驱动；环形图使用归档设计弧段 SVG（固定比例 19/27/20/34），
  // 与同渲染器设计基线一致。若真实数据的弧形需随比例重绘，需另行确认与实现。
}

export interface TrendSeries {
  name: string;            // 单人 / 多人
  color: string;           // #72F3FF / #2363E4
  values: number[];        // 24 个 0..100 的值
}

export interface TrendChart {
  id: 'checkin-trend' | 'boarding-trend' | 'flight-control-trend';
  title: string;           // 值机数据 / 登机数据 / 航班控制
  series: TrendSeries[];
}

export interface DeviceMetric {
  id: 'boarding-pass' | 'bag-tag' | 'id-card' | 'passport' | 'face' | 'barcode';
  name: string;            // 登机牌打印数 等
  value: number;           // 13120
  trend: number[];         // 24 个 0..100 的值
}

export interface OnlineUsers {
  current: number;         // 100
  peak: number;            // 120
}

export interface CounterRow {
  id: string;              // 稳定行键，例如 row-1
  counter: string;         // A01
  checkinCount: number;    // 104
  singleCount: number;     // 54
  multiCount: number;      // 50
  boardingCount: number;   // 54
  flightControlCount: number; // 0
  boardingPassCount: number;  // 160
}

export type TimeRange = '1m' | '5m' | '15m';
export type SelfServiceStatus = 'all' | 'normal' | 'fault';
export type CheckinType = 'all' | 'single' | 'multi';

export interface DashboardFilters {
  timeRange: TimeRange;
  terminal: string;        // 航站楼，Mock 先 T1/T2/T3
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
  islands: Island[];       // 数量/ID/标签/设备由接口回传，Mock 镜像设计
  bubbles: KioskBubble[];
  table: CounterRow[];
  updatedAt: string;
}

export interface DashboardService {
  getTerminalOptions(): Promise<string[]>;
  getSnapshot(filters: DashboardFilters, signal?: AbortSignal): Promise<DashboardSnapshot>;
}
```

## 页面操作

- 首屏：读取航站楼选项，按默认筛选（1分钟 / T1 / 全部 / 全部）拉取快照。
- 轮询：默认 60 秒重新拉取快照；组件卸载或筛选变化时取消上一轮请求。Mock 适配器按相同契约返回数据。
- 筛选：任一筛选变化后重新拉取；时间下拉的 1/5/15 分钟只改变聚合窗口标识，Mock 展示值不变。
- 搜索：输入框内容参与表格与气泡过滤；搜索按钮或回车触发；清空恢复。
- 收起/展开：右侧设备数据面板折叠 6 张趋势卡，保留标题与数值；不重新请求。
- 故障筛选：`selfServiceStatus=fault` 时只显示故障设备及其气泡；`normal` 时只显示正常设备；`all` 显示全部。故障设备由 `kiosk.status` 决定，不绑定固定岛/序号。
- 中间岛：按 `snapshot.islands` 遍历渲染；岛数量、ID、标签、位置、尺寸与每岛设备均来自数据；Mock 默认 4 岛 A/J/C/H，`?mockScenario=islands` 返回与设计不同的岛数量/ID 用于验证未写死。
- 值机类型筛选：`single`/`multi` 时切换环形图卡高亮与图例数据（Mock 保留设计值，仅做选中态）。

## 加载、空数据与错误语义

- 加载：`status: 'loading'`，页面骨架保留；指标显示 `--`；图表容器为空坐标轴；表格显示加载态；不阻塞页面渲染。
- 空数据：`status: 'empty'` 或快照数组为空；指标显示 0；图表无数据；表格显示「暂无数据」；气泡隐藏。
- 错误：`status: 'error'`；保留上一次成功快照（若有）；显示错误提示与重试按钮；错误信息脱敏。
- 轮询失败：不把整个页面清空；保留旧数据并显示轻量错误提示；下一次轮询继续尝试。
- 权限：当前无权限分支；如后续增加，按 `DashboardService` 统一错误语义处理。
