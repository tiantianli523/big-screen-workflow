import test from 'node:test';
import assert from 'node:assert/strict';
import chartSpecJson from '../../src/pages/self-service/charts/chart-spec.json';
import {
  buildDeviceChartOption,
  buildDonutChartOption,
  buildTrendChartOption,
  SelfServiceChartSpec,
} from '../../src/utils/self-service';
import { DonutLegendItem, TrendSeries } from '../../src/services/contracts/self-service';

const spec = chartSpecJson as unknown as SelfServiceChartSpec;

type LooseOption = Record<string, any>;

function trendSeries(values: number[][]): TrendSeries[] {
  return values.map((seriesValues, index) => ({
    name: index === 0 ? '单人' : '多人',
    color: index === 0 ? '#72F3FF' : '#2363E4',
    values: seriesValues,
  }));
}

function donutItems(): DonutLegendItem[] {
  return [
    { label: '仅值机', count: 100, percent: 10, color: '#FFFFFF' },
    { label: '值机+加行李', count: 200, percent: 20, color: '#72F3FF' },
    { label: '仅改座', count: 500, percent: 30, color: '#FFC700' },
    { label: '改座+加行李', count: 1020, percent: 40, color: '#1890FF' },
  ];
}

test('buildTrendChartOption mirrors the shared ECharts design spec', () => {
  const option = buildTrendChartOption(
    spec,
    'trend-checkin',
    trendSeries([Array.from({ length: 24 }, () => 44), Array.from({ length: 24 }, () => 79)]),
  ) as LooseOption;
  assert.equal(option.animation, false);
  assert.deepEqual(option.grid, { left: 21.75, top: 8, width: 420.25, height: 59.27, containLabel: false });
  assert.equal(option.yAxis.min, 0);
  assert.equal(option.yAxis.max, 100);
  assert.equal(option.yAxis.interval, 25);
  assert.equal(option.xAxis.data.length, 24);
  assert.equal(option.xAxis.data[0], '00:00');
  assert.equal(option.xAxis.data[23], '23:00');
  assert.equal(option.xAxis.axisLabel.show, false);
  assert.equal(option.tooltip.className, 'pam-chart-tooltip');
  assert.equal(option.tooltip.trigger, 'axis');
  assert.equal(option.graphic.length, 13);
  assert.equal(option.graphic[0].style.text, '00:00');
  assert.equal(option.graphic[0].left, 15.82);
  assert.equal(option.graphic[12].style.text, '24:00');
  assert.equal(option.graphic[12].style.textAlign, 'right');
  assert.equal(option.graphic[12].right, 0);
  const series = option.series as LooseOption[];
  assert.equal(series.length, 2);
  assert.equal(series[0].name, '单人');
  assert.equal(series[0].barWidth, 3);
  assert.equal(series[0].barGap, 2);
  assert.deepEqual(series[0].data, Array.from({ length: 24 }, () => 44));
  assert.deepEqual(series[1].data, Array.from({ length: 24 }, () => 79));
  assert.deepEqual(series[0].itemStyle.color.colorStops, [
    { offset: 0, color: '#72F3FF' },
    { offset: 1, color: '#A1F6FF' },
  ]);
  assert.deepEqual(series[1].itemStyle.color.colorStops, [
    { offset: 0, color: '#2363E4' },
    { offset: 1, color: '#1890FF' },
  ]);
  assert.equal(series[0].type, 'bar');
});

test('buildTrendChartOption clamps runtime values, keeps 24 slots, and never mutates the spec', () => {
  const before = JSON.stringify(spec);
  const option = buildTrendChartOption(
    spec,
    'trend-boarding',
    trendSeries([[120, -5, Number.NaN]]),
  ) as LooseOption;
  assert.equal(JSON.stringify(spec), before);
  const data = (option.series as LooseOption[])[0].data as number[];
  assert.equal(data.length, 24);
  assert.deepEqual(data.slice(0, 3), [100, 0, 0]);
  assert.equal(data[23], 0);
  assert.equal((option.series as LooseOption[])[0].barWidth, 10);
  assert.equal((option.series as LooseOption[])[0].name, '单人');
});

test('buildDeviceChartOption maps the design device array to a single gradient series', () => {
  const before = JSON.stringify(spec);
  const option = buildDeviceChartOption(
    spec,
    [95, 36, 41, 85, 98, 81, 58, 51, 38, 68, 95, 36, 41, 85, 98, 81, 58, 51, 51, 36, 36, 81, 58, 51],
  ) as LooseOption;
  assert.equal(JSON.stringify(spec), before);
  const series = option.series as LooseOption[];
  assert.equal(series.length, 1);
  assert.equal(series[0].type, 'bar');
  assert.equal(series[0].barWidth, 10);
  assert.deepEqual(series[0].data, [95, 36, 41, 85, 98, 81, 58, 51, 38, 68, 95, 36, 41, 85, 98, 81, 58, 51, 51, 36, 36, 81, 58, 51]);
  assert.deepEqual(series[0].itemStyle.color.colorStops, [
    { offset: 0, color: '#1890FF' },
    { offset: 1, color: 'rgba(35,99,228,0)' },
  ]);
  assert.deepEqual(series[0].emphasis.itemStyle.color.colorStops, [
    { offset: 0, color: '#1890FF' },
    { offset: 1, color: 'rgba(35,99,228,0)' },
  ]);
  const clamped = buildDeviceChartOption(spec, [120, -1, Number.NaN]) as LooseOption;
  assert.deepEqual((clamped.series as LooseOption[])[0].data.slice(0, 3), [100, 0, 0]);
  assert.equal(((clamped.series as LooseOption[])[0].data as number[]).length, 24);
});

test('buildDonutChartOption keeps the inner tick series and maps runtime percent by color', () => {
  const before = JSON.stringify(spec);
  const option = buildDonutChartOption(spec, donutItems()) as LooseOption;
  assert.equal(JSON.stringify(spec), before);
  const [ticks, series] = option.series as LooseOption[];
  // 设计 detail：环内约 24 个浅青色径向刻度节点，由 ECharts pie 系列绘制（非 CSS）。
  assert.equal(ticks.type, 'pie');
  assert.deepEqual(ticks.radius, ['54%', '69%']);
  assert.deepEqual(ticks.center, ['50%', '50%']);
  assert.equal(ticks.startAngle, 90);
  assert.equal(ticks.clockwise, true);
  assert.equal(ticks.padAngle, 6);
  assert.equal(ticks.silent, true);
  assert.equal(ticks.itemStyle.color, 'rgba(114,242,255,0.15)');
  assert.equal(ticks.data.length, 24);
  assert.deepEqual(ticks.data.map((item: LooseOption) => item.value), Array.from({ length: 24 }, () => 1));
  assert.equal(series.type, 'pie');
  assert.deepEqual(series.radius, ['76%', '93%']);
  assert.deepEqual(series.center, ['50%', '50%']);
  assert.equal(series.startAngle, 113);
  assert.equal(series.clockwise, true);
  assert.equal(series.padAngle, 2);
  assert.equal(series.itemStyle.borderRadius, 4);
  const data = series.data as LooseOption[];
  assert.deepEqual(data.map((item) => item.name), ['仅值机', '仅改座', '值机+加行李', '改座+加行李']);
  assert.deepEqual(data.map((item) => item.value), [10, 30, 20, 40]);
  assert.deepEqual(data.map((item) => item.itemStyle.color), ['#FFFFFF', '#FFC700', '#72F3FF', '#1890FF']);
  assert.equal(option.tooltip.className, 'pam-chart-tooltip');
  assert.equal(option.tooltip.trigger, 'item');
});

test('buildDonutChartOption clamps invalid percent and falls back to the template data', () => {
  const option = buildDonutChartOption(spec, [
    { label: '仅值机', count: 1, percent: 120, color: '#FFFFFF' },
    { label: '仅改座', count: 1, percent: Number.NaN, color: '#FFC700' },
    { label: '值机+加行李', count: 1, percent: -3, color: '#72F3FF' },
  ]) as LooseOption;
  const data = ((option.series as LooseOption[])[1].data as LooseOption[]);
  assert.deepEqual(data.map((item) => item.value), [100, 0, 0, 34]);
});

test('shared chart spec exposes complete design options for 9 bars and 2 donuts', () => {
  const options = (spec as unknown as { chartOptions: Record<string, LooseOption> }).chartOptions;
  assert.deepEqual(Object.keys(options).sort(), [
    'device',
    'donut',
    'trend-boarding',
    'trend-checkin',
    'trend-flight-control',
  ]);
  for (const key of ['trend-checkin', 'trend-boarding', 'trend-flight-control', 'device']) {
    const option = options[key];
    assert.equal(option.series[0].type, 'bar');
    assert.equal(option.series[0].itemStyle.color.type, 'linear');
    assert.equal(option.animation, false);
  }
  // 单系列柱：设计 SVG rect 翻转后的渲染方向，顶部 #1890FF 不透明 → 底部透明。
  const singleSeriesStops = [
    { offset: 0, color: '#1890FF' },
    { offset: 1, color: 'rgba(35,99,228,0)' },
  ];
  for (const key of ['trend-boarding', 'trend-flight-control', 'device']) {
    assert.deepEqual(options[key].series[0].itemStyle.color.colorStops, singleSeriesStops);
    assert.deepEqual(options[key].series[0].emphasis.itemStyle.color.colorStops, singleSeriesStops);
  }
  // checkin 双系列保持两端不透明。
  assert.deepEqual(options['trend-checkin'].series[0].itemStyle.color.colorStops, [
    { offset: 0, color: '#72F3FF' },
    { offset: 1, color: '#A1F6FF' },
  ]);
  assert.deepEqual(options['trend-checkin'].series[1].itemStyle.color.colorStops, [
    { offset: 0, color: '#2363E4' },
    { offset: 1, color: '#1890FF' },
  ]);
  const donut = options.donut;
  assert.equal(donut.series[0].type, 'pie');
  assert.equal(donut.series[0].data.length, 24);
  assert.equal(donut.series[1].type, 'pie');
  assert.deepEqual(donut.series[1].data.map((item: LooseOption) => item.value), [19, 20, 27, 34]);
});
