import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildIslandScene,
  buildKioskBubble,
  computeBubblePlacement,
  filterKiosks,
  filterTableRows,
  formatClock,
  formatNumber,
  getScenarioFromQuery,
} from '../../src/utils/self-service';
import {
  CounterRow,
  Island,
  Kiosk,
} from '../../src/services/contracts/self-service';

function kiosk(id: string, islandId: string, index: number, status: Kiosk['status']): Kiosk {
  return { id, islandId, index, status, x: index * 10, y: index * 20, width: 70.54, height: 126.66 };
}

function sceneIsland(id: string, x: number, y: number): Island {
  return { id, label: `${id}岛`, x, y, width: 475.5, height: 317.03, zIndex: 0, kiosks: [] };
}

function sceneKiosk(
  id: string,
  islandId: string,
  index: number,
  status: Kiosk['status'],
  x: number,
  y: number,
): Kiosk {
  return { id, islandId, index, status, x, y, width: 70.54, height: 126.66 };
}

function assertClose(actual: number, expected: number): void {
  assert.ok(Math.abs(actual - expected) < 1e-9, `expected ${expected}, received ${actual}`);
}

function visualBox(bubble: ReturnType<typeof buildKioskBubble>): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  return { x: bubble.x, y: bubble.y, width: bubble.width, height: bubble.height };
}

const DEFAULT_FRAME = { x: 411, y: 165, width: 1098.14, height: 690.19 };

function row(counter: string): CounterRow {
  return {
    id: `row-${counter}`,
    counter,
    checkinCount: 104,
    singleCount: 54,
    multiCount: 50,
    boardingCount: 54,
    flightControlCount: 0,
    boardingPassCount: 160,
  };
}

test('formatNumber groups thousands and handles invalid values', () => {
  assert.equal(formatNumber(2120), '2,120');
  assert.equal(formatNumber(13120), '13,120');
  assert.equal(formatNumber(0), '0');
  assert.equal(formatNumber(-1234), '-1,234');
  assert.equal(formatNumber(1234567), '1,234,567');
  assert.equal(formatNumber(Number.NaN), '--');
  assert.equal(formatNumber(Number.POSITIVE_INFINITY), '--');
});

test('formatClock returns design clock/date/weekday and rejects invalid dates', () => {
  assert.deepEqual(formatClock(new Date(2022, 7, 23, 9, 1, 0)), {
    clock: '09:01:00',
    date: '23/08/2022',
    weekday: '星期二',
  });
  assert.deepEqual(formatClock(new Date(2022, 11, 4, 23, 59, 59)), {
    clock: '23:59:59',
    date: '04/12/2022',
    weekday: '星期日',
  });
  assert.throws(() => formatClock(new Date('invalid')), RangeError);
});

test('getScenarioFromQuery maps known scenarios and defaults to success', () => {
  assert.equal(getScenarioFromQuery(null), 'success');
  assert.equal(getScenarioFromQuery('empty'), 'empty');
  assert.equal(getScenarioFromQuery('error'), 'error');
  assert.equal(getScenarioFromQuery('loading'), 'loading');
  assert.equal(getScenarioFromQuery('islands'), 'islands');
  assert.equal(getScenarioFromQuery('unknown'), 'success');
});

test('filterKiosks filters by status and search without hardcoded island ids', () => {
  const kiosks = [
    kiosk('A-01', 'A', 1, 'normal'),
    kiosk('A-10', 'A', 10, 'fault'),
    kiosk('N1-01', 'N1', 1, 'fault'),
  ];
  assert.equal(filterKiosks(kiosks, 'all', '').length, 3);
  assert.deepEqual(filterKiosks(kiosks, 'fault', '').map((item) => item.id), ['A-10', 'N1-01']);
  assert.deepEqual(filterKiosks(kiosks, 'normal', 'a-01').map((item) => item.id), ['A-01']);
  assert.deepEqual(filterKiosks(kiosks, 'normal', 'a-10'), []);
  assert.deepEqual(filterKiosks([], 'all', ''), []);
});

test('filterTableRows matches counter text case-insensitively', () => {
  const rows = [row('A01'), row('B02')];
  assert.equal(filterTableRows(rows, '').length, 2);
  assert.deepEqual(filterTableRows(rows, 'a01').map((item) => item.counter), ['A01']);
  assert.deepEqual(filterTableRows(rows, '  ').map((item) => item.counter), ['A01', 'B02']);
  assert.deepEqual(filterTableRows(rows, 'C03'), []);
});

test('buildIslandScene renders arbitrary island counts and ids', () => {
  const islands: Island[] = [
    {
      id: 'N1',
      label: 'N1岛',
      x: 0,
      y: 0,
      width: 475.5,
      height: 317.03,
      zIndex: 0,
      kiosks: [kiosk('N1-01', 'N1', 1, 'normal'), kiosk('N1-02', 'N1', 2, 'fault')],
    },
    {
      id: 'N2',
      label: 'N2岛',
      x: 275.27,
      y: 0,
      width: 475.5,
      height: 317.03,
      zIndex: 1,
      kiosks: [kiosk('N2-01', 'N2', 1, 'normal'), kiosk('N2-02', 'N2', 2, 'normal')],
    },
  ];
  const scene = buildIslandScene(islands);
  assert.equal(scene.islands.length, 2);
  assert.equal(scene.kiosks.length, 4);
  assert.deepEqual(scene.islands.map((item) => item.id), ['N1', 'N2']);
  assert.deepEqual(scene.kiosks.map((item) => item.islandId), ['N1', 'N1', 'N2', 'N2']);
  assert.deepEqual(buildIslandScene([]), { islands: [], kiosks: [] });
});

test('buildIslandScene rejects non-finite or non-positive geometry', () => {
  const base: Island = {
    id: 'A',
    label: 'A岛',
    x: 0,
    y: 0,
    width: 475.5,
    height: 317.03,
    zIndex: 0,
    kiosks: [kiosk('A-01', 'A', 1, 'normal')],
  };
  assert.throws(() => buildIslandScene([{ ...base, x: Number.NaN }]), RangeError);
  assert.throws(() => buildIslandScene([{ ...base, kiosks: [{ ...base.kiosks[0], width: 0 }] }]), RangeError);
});

// T15：气泡尖端锚定 kiosk 顶面顶点（kiosk 图 71×127，顶点 x=44..47 ≈ 64.1% 宽、y=0），
// panel 底 = kiosk 顶 y；水平优先 right（panel 在 tip 右侧），不足翻 left，再 clamp。
test('computeBubblePlacement anchors the pointer tip to the kiosk top vertex above the kiosk', () => {
  const h01 = computeBubblePlacement(
    { x: 1103.14, y: 427.64, width: 70.54, height: 126.66 },
    { width: 146, height: 94 },
    DEFAULT_FRAME,
  );
  assert.equal(h01.mode, 'above');
  assert.equal(h01.side, 'right');
  assert.equal(h01.pointerSide, 'left');
  assertClose(h01.left, 1103.14 + 0.641 * 70.54);
  assertClose(h01.top, 427.64 - 94);

  const a01 = computeBubblePlacement(
    { x: 480, y: 364.69, width: 70.54, height: 126.66 },
    { width: 145, height: 94 },
    DEFAULT_FRAME,
  );
  assert.equal(a01.mode, 'above');
  assert.equal(a01.side, 'right');
  assert.equal(a01.pointerSide, 'left');
  assertClose(a01.left, 480 + 0.641 * 70.54);
  assertClose(a01.top, 364.69 - 94);
});

test('computeBubblePlacement flips the panel to the left of the tip when the right has no room', () => {
  // H10 near the scene right edge: tip + 146 > frame.right, tip - 146 fits.
  const h10 = computeBubblePlacement(
    { x: 1354.14, y: 474.64, width: 70.54, height: 126.66 },
    { width: 146, height: 94 },
    DEFAULT_FRAME,
  );
  assert.equal(h10.mode, 'above');
  assert.equal(h10.side, 'left');
  assert.equal(h10.pointerSide, 'right');
  assertClose(h10.left, 1354.14 + 0.641 * 70.54 - 146);
  assertClose(h10.top, 474.64 - 94);
});

test('computeBubblePlacement falls back to the side when there is no room above the kiosk', () => {
  // J06 (J island top row) page y=164.5: 164.5 - 94 < frame.top -> side fallback.
  const j06 = computeBubblePlacement(
    { x: 834.77, y: 164.5, width: 70.54, height: 126.66 },
    { width: 146, height: 94 },
    DEFAULT_FRAME,
  );
  assert.equal(j06.mode, 'side');
  assert.equal(j06.side, 'right');
  assert.equal(j06.pointerSide, 'left');
  assertClose(j06.left, 834.77 + 70.54);
  assertClose(j06.top, 164.5 + 126.66 / 2 - 47);

  // 恰好等于 frame.top 时仍使用 above。
  const exactTop = computeBubblePlacement(
    { x: 755.77, y: 165 + 94, width: 70.54, height: 126.66 },
    { width: 146, height: 94 },
    DEFAULT_FRAME,
  );
  assert.equal(exactTop.mode, 'above');
  assert.equal(exactTop.top, 165);
  assertClose(exactTop.left, 755.77 + 0.641 * 70.54);

  // kiosk 顶超出 frame 底时 above 无法保证包含，回退 side 并 clamp。
  const bottomFallback = computeBubblePlacement(
    { x: 0, y: 260, width: 70.54, height: 126.66 },
    { width: 146, height: 94 },
    { x: 0, y: 0, width: 300, height: 250 },
  );
  assert.equal(bottomFallback.mode, 'side');
  assert.equal(bottomFallback.side, 'right');
  assertClose(bottomFallback.left, 70.54);
  assertClose(bottomFallback.top, 250 - 94);
});

test('computeBubblePlacement uses the larger side when neither above side fits, then clamps horizontally', () => {
  const biggerLeft = computeBubblePlacement(
    { x: 90, y: 100, width: 70.54, height: 126.66 },
    { width: 146, height: 94 },
    { x: 0, y: 0, width: 200, height: 200 },
  );
  assert.equal(biggerLeft.mode, 'above');
  assert.equal(biggerLeft.side, 'left');
  assertClose(biggerLeft.left, 0); // 135.21614 - 146 clamped to 0.
  assertClose(biggerLeft.top, 6);

  const biggerRight = computeBubblePlacement(
    { x: 20, y: 100, width: 70.54, height: 126.66 },
    { width: 146, height: 94 },
    { x: 0, y: 0, width: 200, height: 200 },
  );
  assert.equal(biggerRight.mode, 'above');
  assert.equal(biggerRight.side, 'right');
  assertClose(biggerRight.left, 54); // 65.21614 clamped to 200 - 146.
  assertClose(biggerRight.top, 6);
});

test('computeBubblePlacement falls back to the side and clamps vertically when the kiosk is off-frame', () => {
  const topClamped = computeBubblePlacement(
    { x: 834.77, y: -35, width: 70.54, height: 126.66 },
    { width: 146, height: 94 },
    { x: 411, y: 500, width: 1098.14, height: 300 },
  );
  assert.equal(topClamped.mode, 'side');
  assert.equal(topClamped.side, 'right');
  assertClose(topClamped.left, 905.31);
  assert.equal(topClamped.top, 500); // 228.83 clamped to 500.

  const bottomClamped = computeBubblePlacement(
    { x: 834.77, y: 1600, width: 70.54, height: 126.66 },
    { width: 146, height: 94 },
    { x: 411, y: 500, width: 1098.14, height: 300 },
  );
  assert.equal(bottomClamped.mode, 'side');
  assert.equal(bottomClamped.top, 800 - 94);

  const cases = [
    { kiosk: { x: 0, y: 0, width: 70.54, height: 126.66 }, bubble: { width: 146, height: 94 } },
    { kiosk: { x: 1000, y: 300, width: 70.54, height: 126.66 }, bubble: { width: 146, height: 94 } },
    { kiosk: { x: 500, y: 800, width: 70.54, height: 126.66 }, bubble: { width: 145, height: 94 } },
    { kiosk: { x: -100, y: -200, width: 70.54, height: 126.66 }, bubble: { width: 146, height: 94 } },
    { kiosk: { x: 834.77, y: 1600, width: 70.54, height: 126.66 }, bubble: { width: 146, height: 94 } },
  ];
  for (const item of cases) {
    const placement = computeBubblePlacement(item.kiosk, item.bubble, DEFAULT_FRAME);
    assert.ok(placement.left >= DEFAULT_FRAME.x);
    assert.ok(placement.left + item.bubble.width <= DEFAULT_FRAME.x + DEFAULT_FRAME.width);
    assert.ok(placement.top >= DEFAULT_FRAME.y);
    assert.ok(placement.top + item.bubble.height <= DEFAULT_FRAME.y + DEFAULT_FRAME.height);
    assert.equal(placement.pointerSide, placement.side === 'right' ? 'left' : 'right');
  }
});

test('computeBubblePlacement treats exact-fit above sides as fitting and rejects invalid input', () => {
  const exactRight = computeBubblePlacement(
    { x: 54, y: 100, width: 70.54, height: 126.66 },
    { width: 146, height: 94 },
    { x: 0, y: 0, width: 54 + 0.641 * 70.54 + 146, height: 300 },
  );
  assert.equal(exactRight.mode, 'above');
  assert.equal(exactRight.side, 'right');
  assertClose(exactRight.left, 54 + 0.641 * 70.54);

  const exactLeft = computeBubblePlacement(
    { x: 146, y: 100, width: 70.54, height: 126.66 },
    { width: 146, height: 94 },
    { x: 0, y: 0, width: 146 + 0.641 * 70.54 + 1, height: 300 },
  );
  assert.equal(exactLeft.mode, 'above');
  assert.equal(exactLeft.side, 'left');
  assertClose(exactLeft.left, 146 + 0.641 * 70.54 - 146);

  assert.throws(
    () => computeBubblePlacement({ x: Number.NaN, y: 0, width: 70.54, height: 126.66 }, { width: 146, height: 94 }, DEFAULT_FRAME),
    RangeError,
  );
  assert.throws(
    () => computeBubblePlacement({ x: 0, y: 0, width: 0, height: 126.66 }, { width: 146, height: 94 }, DEFAULT_FRAME),
    RangeError,
  );
  assert.throws(
    () => computeBubblePlacement({ x: 0, y: 0, width: 70.54, height: 126.66 }, { width: 0, height: 94 }, DEFAULT_FRAME),
    RangeError,
  );
  assert.throws(
    () => computeBubblePlacement({ x: 0, y: 0, width: 70.54, height: 126.66 }, { width: 146, height: 94 }, { x: 0, y: 0, width: 100, height: Number.POSITIVE_INFINITY }),
    RangeError,
  );
});

test('computeBubblePlacement does not mutate its inputs', () => {
  const kiosk = { x: 1103.14, y: 427.64, width: 70.54, height: 126.66 };
  const bubble = { width: 146, height: 94 };
  const frame = { ...DEFAULT_FRAME };
  computeBubblePlacement(kiosk, bubble, frame);
  assert.deepEqual(kiosk, { x: 1103.14, y: 427.64, width: 70.54, height: 126.66 });
  assert.deepEqual(bubble, { width: 146, height: 94 });
  assert.deepEqual(frame, DEFAULT_FRAME);
});

test('computeBubblePlacement anchors a frame smaller than the bubble at the frame origin', () => {
  const tiny = computeBubblePlacement(
    { x: 0, y: 0, width: 70.54, height: 126.66 },
    { width: 146, height: 94 },
    { x: 10, y: 20, width: 100, height: 50 },
  );
  assert.equal(tiny.mode, 'side');
  assert.equal(tiny.left, 10);
  assert.equal(tiny.top, 20);
});

test('buildKioskBubble keeps design styles for H01/A01 but anchors the tip to the kiosk top vertex', () => {
  const hIsland = sceneIsland('H', 622.64, 214.64);
  const h01 = sceneKiosk('H01', 'H', 1, 'normal', 69.5, 48);
  const h01Bubble = buildKioskBubble(h01, hIsland);
  assert.equal(h01Bubble.id, 'bubble-H01');
  assert.equal(h01Bubble.kioskId, 'H01');
  assert.equal(h01Bubble.label, 'H01');
  assert.equal(h01Bubble.statusText, '在用');
  assert.equal(h01Bubble.statusColor, '#13A973');
  assert.equal(h01Bubble.width, 146);
  assert.equal(h01Bubble.height, 94);
  assert.equal(h01Bubble.mode, 'above');
  assert.equal(h01Bubble.side, 'right');
  assert.equal(h01Bubble.pointerSide, 'left');
  const h01Visual = visualBox(h01Bubble);
  assertClose(h01Visual.x, 1103.14 + 0.641 * 70.54);
  assertClose(h01Visual.y + h01Visual.height, 427.64);

  const aIsland = sceneIsland('A', 0, 151.69);
  const a01 = sceneKiosk('A01', 'A', 1, 'normal', 69, 48);
  const a01Bubble = buildKioskBubble(a01, aIsland);
  assert.equal(a01Bubble.id, 'bubble-A01');
  assert.equal(a01Bubble.statusText, '未在用');
  assert.equal(a01Bubble.statusColor, '#FF0000');
  assert.equal(a01Bubble.width, 145);
  assert.equal(a01Bubble.height, 94);
  assert.equal(a01Bubble.mode, 'above');
  assert.equal(a01Bubble.side, 'right');
  assert.equal(a01Bubble.pointerSide, 'left');
  const a01Visual = visualBox(a01Bubble);
  assertClose(a01Visual.x, 480 + 0.641 * 70.54);
  assertClose(a01Visual.y + a01Visual.height, 364.69);
});

test('buildKioskBubble anchors tips to each island kiosk and falls back to the side at the top row', () => {
  const cases = [
    {
      island: sceneIsland('A', 0, 151.69),
      kiosk: sceneKiosk('A02', 'A', 2, 'normal', 112, 72),
      mode: 'above',
      side: 'right',
    },
    {
      island: sceneIsland('J', 275.27, 0),
      kiosk: sceneKiosk('J01', 'J', 1, 'normal', 69.5, 47.5),
      mode: 'side',
      side: 'right',
    },
    {
      island: sceneIsland('H', 622.64, 214.64),
      kiosk: sceneKiosk('H02', 'H', 2, 'normal', 112.5, 72),
      mode: 'above',
      side: 'right',
    },
    {
      island: sceneIsland('C', 338.98, 373.16),
      kiosk: sceneKiosk('C01', 'C', 1, 'normal', 69.5, 48),
      mode: 'above',
      side: 'right',
    },
  ];
  for (const item of cases) {
    const bubble = buildKioskBubble(item.kiosk, item.island);
    assert.equal(bubble.id, `bubble-${item.kiosk.id}`);
    assert.equal(bubble.kioskId, item.kiosk.id);
    assert.equal(bubble.label, item.kiosk.id);
    assert.equal(bubble.statusText, '在用');
    assert.equal(bubble.statusColor, '#13A973');
    assert.equal(bubble.width, 146);
    assert.equal(bubble.height, 94);
    assert.equal(bubble.mode, item.mode);
    assert.equal(bubble.side, item.side);
    assert.equal(bubble.pointerSide, item.side === 'right' ? 'left' : 'right');
    const pageKioskX = 411 + item.island.x + item.kiosk.x;
    const pageKioskY = 165 + item.island.y + item.kiosk.y;
    if (item.mode === 'above') {
      // panel 底 = kiosk 顶 y；tip x = kiosk.x + 0.641w（右侧）或 bubble 右缘 = tip（左侧）。
      assertClose(bubble.y + bubble.height, pageKioskY);
      assertClose(bubble.x, pageKioskX + 0.641 * item.kiosk.width);
    } else {
      // side 回退：右缘贴 kiosk 右缘、垂直中心对齐。
      assertClose(bubble.x, pageKioskX + item.kiosk.width);
      assertClose(bubble.y + bubble.height / 2, pageKioskY + item.kiosk.height / 2);
    }
  }
});

test('buildKioskBubble maps fault kiosks to red 未在用 and clamps to the scene frame', () => {
  const island = sceneIsland('X', 700, 650);
  const fault = sceneKiosk('X10', 'X', 10, 'fault', 320.5, 95);
  const bubble = buildKioskBubble(fault, island);
  assert.equal(bubble.statusText, '未在用');
  assert.equal(bubble.statusColor, '#FF0000');
  // kiosk 顶超出场景底 -> side 回退；右侧仅 7.1px，翻到左侧；纵向越界 clamp 到场景底。
  assert.equal(bubble.mode, 'side');
  assert.equal(bubble.side, 'left');
  assert.equal(bubble.pointerSide, 'right');
  assertClose(bubble.x, 1285.5);
  assertClose(bubble.y, 761.19);

  const topClamped = buildKioskBubble(
    sceneKiosk('J01', 'J', 1, 'normal', 148.5, -200),
    sceneIsland('J', 275.27, 0),
    { x: 411, y: 500, width: 1098.14, height: 690.19 },
  );
  assert.equal(topClamped.mode, 'side');
  assertClose(topClamped.x, 905.31);
  assert.equal(topClamped.y, 500);

  const tinyFrame = { x: 0, y: 0, width: 100, height: 50 };
  const tiny = buildKioskBubble(
    sceneKiosk('Z01', 'Z', 1, 'normal', 0, 0),
    sceneIsland('Z', 0, 0),
    tinyFrame,
  );
  assert.equal(tiny.mode, 'side');
  assert.equal(tiny.x, 0);
  assert.equal(tiny.y, 0);
});

test('buildKioskBubble auto-selects above/side and guards geometry', () => {
  const hIsland = sceneIsland('H', 622.64, 214.64);
  const h01 = sceneKiosk('H01', 'H', 1, 'normal', 69.5, 48);
  const h01Bubble = buildKioskBubble(h01, hIsland);
  assert.equal(h01Bubble.mode, 'above');
  assert.equal(h01Bubble.side, 'right');
  const a01 = sceneKiosk('A01', 'A', 1, 'normal', 69, 48);
  const a01Bubble = buildKioskBubble(a01, sceneIsland('A', 0, 151.69));
  assert.equal(a01Bubble.mode, 'above');
  assert.equal(a01Bubble.side, 'right');
  const h10 = sceneKiosk('H10', 'H', 10, 'normal', 320.5, 95);
  const h10Bubble = buildKioskBubble(h10, hIsland);
  assert.equal(h10Bubble.mode, 'above');
  assert.equal(h10Bubble.side, 'left');
  assertClose(h10Bubble.x + h10Bubble.width, 1354.14 + 0.641 * 70.54);
  assertClose(h10Bubble.y + h10Bubble.height, 474.64);
  assert.throws(() => buildKioskBubble({ ...h01, x: Number.NaN }, hIsland), RangeError);
  assert.throws(() => buildKioskBubble(h01, { ...hIsland, y: Number.POSITIVE_INFINITY }), RangeError);
  assert.throws(() => buildKioskBubble({ ...h01, width: 0 }, hIsland), RangeError);
  assert.throws(
    () => buildKioskBubble(h01, hIsland, { x: 0, y: 0, width: Number.NaN, height: 1080 }),
    RangeError,
  );
});

