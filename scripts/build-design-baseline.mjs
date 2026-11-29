#!/usr/bin/env node
/**
 * Builds the static same-renderer design baseline page from archived MasterGo
 * HTML/DSL and local assets. The output must stay free of runtime JavaScript.
 *
 * Usage: node scripts/build-design-baseline.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = process.cwd();
const outputFile = path.join(
  repoRoot,
  'docs/requirements/pam-self-service-screen/assets/baseline/index.html',
);
const chartSpecFile = path.join(
  repoRoot,
  'src/pages/self-service/charts/chart-spec.json',
);
const chartSpec = JSON.parse(fs.readFileSync(chartSpecFile, 'utf8'));
const chartSpecJson = JSON.stringify(chartSpec);

const KIOSK_POSITIONS = [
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

const ISLANDS = [
  {
    id: 'A',
    label: 'A岛',
    x: 0,
    y: 151.69,
    z: 1,
    faultIndex: 10,
    kioskOffset: [0, 0],
    baseOffset: [0, 0],
    decorOffset: [12, 12],
    labelOffset: [0, 0],
    labelLeft: 338.1,
    labelTop: 234.92,
  },
  {
    id: 'J',
    label: 'J岛',
    x: 275.27,
    y: 0,
    z: 2,
    kioskOffset: [0.5, -0.5],
    baseOffset: [0.5, 0.5],
    decorOffset: [12, 12],
    labelOffset: [0, 0],
    labelLeft: 343.46,
    labelTop: 231.01,
  },
  {
    id: 'H',
    label: 'H岛',
    x: 622.64,
    y: 214.64,
    z: 3,
    kioskOffset: [0.5, 0],
    baseOffset: [0.5, 0.5],
    decorOffset: [12, -8],
    labelOffset: [0, 0],
    labelLeft: 343.46,
    labelTop: 231.01,
  },
  {
    id: 'C',
    label: 'C岛',
    x: 338.98,
    y: 373.16,
    z: 4,
    kioskOffset: [0.5, 0],
    baseOffset: [1, 1],
    decorOffset: [-12, -12],
    labelOffset: [0, 0],
    labelLeft: 343.46,
    labelTop: 231.01,
  },
];

const SCENE_BOX = { x: 411, y: 165, width: 1098.14, height: 690.19 };
const KIOSK_WIDTH = 70.54;
const KIOSK_HEIGHT = 126.66;
// kiosk 图 71×127：顶面顶点 x=44..47（中心 45.5 ≈ 64.1% 宽）、y=0。
const KIOSK_TOP_VERTEX_RATIO = 0.641;

// T15 用户纠正：气泡尖端锚定 kiosk 顶面顶点（panel 底 = kiosk 顶），上方放不下时回退 side。
// 设计证据：MasterGo H01 气泡位于设备上方，tip 落在 kiosk 顶面顶点、panel 左缘 = tip+22；
// 设计 DSL 指针 22×94 在面板左侧、tip 为指针左下。基线生成与实现共用同一算法。
function bubblePlacement(islandId, kioskIndex, width, height) {
  const island = ISLANDS.find((item) => item.id === islandId);
  if (!island) {
    throw new Error(`Unknown island ${islandId}`);
  }
  const [baseX, baseY] = KIOSK_POSITIONS[kioskIndex - 1];
  const kioskX = SCENE_BOX.x + island.x + baseX + island.kioskOffset[0];
  const kioskY = SCENE_BOX.y + island.y + baseY + island.kioskOffset[1];
  const frameRight = SCENE_BOX.x + SCENE_BOX.width;
  const frameBottom = SCENE_BOX.y + SCENE_BOX.height;
  const tipX = kioskX + KIOSK_TOP_VERTEX_RATIO * KIOSK_WIDTH;
  const tipY = kioskY;
  const aboveTop = tipY - height;
  if (aboveTop >= SCENE_BOX.y && tipY <= frameBottom) {
    const rightSpace = frameRight - tipX;
    const leftSpace = tipX - SCENE_BOX.x;
    let side;
    if (rightSpace >= width) {
      side = 'right';
    } else if (leftSpace >= width) {
      side = 'left';
    } else {
      side = rightSpace >= leftSpace ? 'right' : 'left';
    }
    const rawLeft = side === 'right' ? tipX : tipX - width;
    const left = Math.max(SCENE_BOX.x, Math.min(rawLeft, frameRight - width));
    return {
      left: Number(left.toFixed(3)),
      top: Number(aboveTop.toFixed(3)),
      mode: 'above',
      side,
      pointerSide: side === 'right' ? 'left' : 'right',
    };
  }
  const rightSpace = frameRight - (kioskX + KIOSK_WIDTH);
  const leftSpace = kioskX - SCENE_BOX.x;
  let side;
  if (rightSpace >= width) {
    side = 'right';
  } else if (leftSpace >= width) {
    side = 'left';
  } else {
    side = rightSpace >= leftSpace ? 'right' : 'left';
  }
  const rawLeft = side === 'right' ? kioskX + KIOSK_WIDTH : kioskX - width;
  const left = Math.max(SCENE_BOX.x, Math.min(rawLeft, frameRight - width));
  const top = Math.max(SCENE_BOX.y, Math.min(
    kioskY + KIOSK_HEIGHT / 2 - height / 2,
    frameBottom - height,
  ));
  return {
    left: Number(left.toFixed(3)),
    top: Number(top.toFixed(3)),
    mode: 'side',
    side,
    pointerSide: side === 'right' ? 'left' : 'right',
  };
}

const BUBBLE_H01_PLACEMENT = bubblePlacement('H', 1, 146, 94);
const BUBBLE_A01_PLACEMENT = bubblePlacement('A', 1, 145, 94);

const SVG = {
  pageBase: '/src/assets/self-service/page-base.svg',
  sceneGlow: '/artifacts/design-extract/resources/icons/svg_0d61c6b9.svg',
  headerLeftWing: '/artifacts/design-extract/resources/icons/svg_fa177489.svg',
  headerCenterWing: '/artifacts/design-extract/resources/icons/svg_052d28a9.svg',
  headerRightWing: '/artifacts/design-extract/resources/icons/svg_683b2408.svg',
  headerDivider: '/artifacts/design-extract/resources/icons/svg_73d8f001.svg',
  headerClockIcon: '/artifacts/design-extract/resources/icons/svg_b35a389e.svg',
  logo: '/artifacts/design-extract/resources/images/image-5-0-213418.png',
  searchIcon: '/src/assets/self-service/search-icon.png',
  islandBase: '/artifacts/design-extract/resources/icons/svg_84fcfbc9.svg',
  islandDecor: '/artifacts/design-extract/resources/icons/svg_88c121cb.svg',
  kioskNormal: '/src/assets/self-service/kiosk-normal.png',
  kioskFault: '/src/assets/self-service/kiosk-fault.png',
  gaugeGlow141: '/artifacts/design-extract/resources/icons/svg_dea9008e.svg',
  gaugeRing152: '/artifacts/design-extract/resources/icons/svg_3e7525c9.svg',
  gaugeRing139: '/artifacts/design-extract/resources/icons/svg_c4ea060d.svg',
  gaugeRing142: '/artifacts/design-extract/resources/icons/svg_aa86f4d2.svg',
  gaugeRing143: '/artifacts/design-extract/resources/icons/svg_30a563db.svg',
  gaugeUnion: '/artifacts/design-extract/resources/icons/svg_587b6582.svg',
  gaugeUnion2: '/artifacts/design-extract/resources/icons/svg_be102a4a.svg',
  donutSingle: '/artifacts/design-extract/resources/icons/svg_bdffc380.svg',
  donutMulti: '/artifacts/design-extract/resources/icons/svg_23814a28.svg',
  bubblePointerH01: '/artifacts/design-extract/resources/icons/svg_bfdb9cbb.svg',
  bubblePointerA01: '/artifacts/design-extract/resources/icons/svg_064e11d5.svg',
  bubbleLine: '/artifacts/design-extract/resources/icons/svg_3d8ef51a.svg',
  sectionTitle22: '/artifacts/design-extract/resources/icons/svg_4c86b4fc.svg',
  tableTitle22: '/artifacts/design-extract/resources/icons/svg_3afedcfb.svg',
  title25: '/artifacts/design-extract/resources/icons/svg_419e72da.svg',
  title23: '/artifacts/design-extract/resources/icons/svg_815364c7.svg',
  title26: '/artifacts/design-extract/resources/icons/svg_1e164f0d.svg',
  onlineBase: '/artifacts/design-extract/resources/icons/svg_ce58ccc1.svg',
  onlineVector226: '/artifacts/design-extract/resources/icons/svg_c54bd33a.svg',
  onlineVector225: '/artifacts/design-extract/resources/icons/svg_992a4f0b.svg',
};

function sectionTitle({ title, id, variant = 'section' }) {
  const isTable = variant === 'table';
  return `
      <div class="section-title ${isTable ? 'title-table' : 'title-section'}" data-baseline="${id}">
        <img class="st-vector22" src="${isTable ? SVG.tableTitle22 : SVG.sectionTitle22}" alt="">
        <img class="st-vector25" src="${SVG.title25}" alt="">
        <img class="st-vector23" src="${SVG.title23}" alt="">
        <img class="st-vector26" src="${SVG.title26}" alt="">
        <span class="st-text">${title}</span>
      </div>`;
}

function gauge({ id, label, union }) {
  return `
        <div class="gauge" data-baseline="${id}">
          <div class="gauge-background">
            <div class="gauge-layer gauge-glow141"><img src="${SVG.gaugeGlow141}" alt=""></div>
            <div class="gauge-layer gauge-ring152"><img src="${SVG.gaugeRing152}" alt=""></div>
            <div class="gauge-layer gauge-ring139"><img src="${SVG.gaugeRing139}" alt=""></div>
            <div class="gauge-layer gauge-ring142"><img src="${SVG.gaugeRing142}" alt=""></div>
            <div class="gauge-layer gauge-ring143"><img src="${SVG.gaugeRing143}" alt=""></div>
            <div class="gauge-layer gauge-union"><img src="${union}" alt=""></div>
          </div>
          <div class="gauge-title">
            <span class="gauge-name">${label}</span>
            <strong class="gauge-value">2,120</strong>
          </div>
        </div>`;
}

function donutCard({ id, title, total }) {
  const legend = [
    ['仅值机', 100, 19, '#FFFFFF'],
    ['值机+加行李', 200, 27, '#72F3FF'],
    ['仅改座', 500, 20, '#FFC700'],
    ['改座+加行李', 1020, 34, '#1890FF'],
  ]
    .map(
      ([label, count, percent, color]) => `
              <div class="legend-row">
                <span class="legend-name"><i class="legend-dot" style="background:${color}"></i><span class="legend-name-text">${label}</span></span>
                <span class="legend-value" style="color:${color}">${count}/<br>${percent}%</span>
              </div>`,
    )
    .join('');
  return `
          <article class="donut-card" data-baseline="${id}">
            <header class="donut-head">
              <span class="donut-title">${title}</span>
              <strong class="donut-total">${total}</strong>
            </header>
            <div class="donut-content">
              <div class="donut-chart" data-chart="donut"></div>
              <div class="donut-legend">${legend}
              </div>
            </div>
          </article>`;
}

function trendCard({ id, title, top, height, kind }) {
  const isCheckin = kind === 'checkin';
  const legend = isCheckin
    ? `<div class="trend-legend">
                <span class="trend-legend-item"><i style="background:#72F3FF"></i>单人</span>
                <span class="trend-legend-item"><i style="background:#2363E4"></i>多人</span>
              </div>`
    : '';
  return `
          <section class="trend-card" data-baseline="${id}" style="top:${top}px;height:${height}px">
            <header class="trend-head">
              <span class="trend-title">${title}</span>
              ${legend}
            </header>
            <div class="plot trend-plot"><div class="chart-canvas" data-chart="trend-${kind}"></div></div>
          </section>`;
}

function deviceCard({ id, name, value, toggle }) {
  return `
        <article class="device-card" data-baseline="${id}">
          <header class="device-head">
            <div class="device-title-row">
              <span class="device-name">${name}</span>
              <strong class="device-value">${value}</strong>
            </div>
            ${toggle ? '<span class="device-toggle">收起</span>' : ''}
          </header>
          <div class="plot device-plot"><div class="chart-canvas" data-chart="device"></div></div>
        </article>`;
}

function islandsMarkup() {
  return ISLANDS.map((island) => {
    const [kioskOffsetX, kioskOffsetY] = island.kioskOffset;
    const kiosks = KIOSK_POSITIONS.map(([baseX, baseY], index) => {
      const x = baseX + kioskOffsetX;
      const y = baseY + kioskOffsetY;
      const fault = island.faultIndex === index + 1;
      return `<img class="island-kiosk" src="${fault ? SVG.kioskFault : SVG.kioskNormal}" alt="" style="left:${x}px;top:${y}px;width:70.54px;height:126.66px;z-index:${Math.round(y)}">`;
    }).join('');
    return `
        <div class="island" data-baseline="island-${island.id}" style="left:${island.x}px;top:${island.y}px;width:475.5px;height:317.03px;z-index:${island.z}">
          <img class="island-base" src="${SVG.islandBase}" alt="" style="transform:translate(${island.baseOffset[0]}px,${island.baseOffset[1]}px)">
          ${kiosks}
          <img class="island-decor" src="${SVG.islandDecor}" alt="" style="transform:translate(${island.decorOffset[0]}px,${island.decorOffset[1]}px)">
          <span class="island-label" style="left:${island.labelLeft}px;top:${island.labelTop}px;transform:translate(${island.labelOffset[0]}px,${island.labelOffset[1]}px) rotate(-32.25deg)">${island.label}</span>
        </div>`;
  }).join('');
}

function bubbleMarkup({ id, label, status, color, mode = 'side', side = 'right' }) {
  const bubbleOnLeft = side === 'left';
  return `
      <div class="bubble ${bubbleOnLeft ? 'bubble-left' : ''}" data-baseline="${id}" data-mode="${mode}" data-side="${side}">
        <div class="bubble-frame">
          <img class="bubble-pointer" src="${bubbleOnLeft ? SVG.bubblePointerA01 : SVG.bubblePointerH01}" alt="">
          <div class="bubble-panel ${bubbleOnLeft ? 'bubble-panel-left' : ''}">
            <div class="bubble-content">
              <span class="bubble-label">${label}</span>
              <img class="bubble-line" src="${SVG.bubbleLine}" alt="">
              <span class="bubble-status">
                <span class="bubble-status-title">设备状态</span>
                <span class="bubble-status-value" style="color:${color}">${status}</span>
              </span>
            </div>
          </div>
        </div>
      </div>`;
}

function onlineCard({ id, peak, value }) {
  const isPeak = Boolean(peak);
  return `
        <div class="online-card ${isPeak ? 'online-right' : 'online-left'}" data-baseline="${id}">
          <img class="online-vector online-base" src="${SVG.onlineBase}" alt="">
          <img class="online-vector online-vector226" src="${SVG.onlineVector226}" alt="">
          <img class="online-vector online-vector225" src="${SVG.onlineVector225}" alt="">
          <div class="online-value-row ${isPeak ? 'online-value-right' : 'online-value-left'}">
            ${isPeak ? '<span class="online-peak-label">今日峰值</span>' : ''}
            <strong class="online-value">${value}</strong>
          </div>
        </div>`;
}

const tableRows = Array.from({ length: 5 }, () => `
            <div class="table-row">
              <span class="table-cell col-counter">A01</span>
              <span class="table-cell col-checkin"><span class="checkin-value">104</span><span class="record-tag">单: 54</span><span class="record-tag">多: 50</span></span>
              <span class="table-cell col-boarding">54</span>
              <span class="table-cell col-flight">0</span>
              <span class="table-cell col-pass">160</span>
            </div>`).join('');

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=1920, initial-scale=1">
<title>PAM 自助值机大屏 · 同渲染器设计基线</title>
<link rel="icon" href="data:,">
<style>
@import url('/src/assets/self-service/fonts/misans/MiSans-Regular.min.css');
@import url('/src/assets/self-service/fonts/misans/MiSans-Medium.min.css');
@import url('/src/assets/self-service/fonts/misans/MiSans-Semibold.min.css');
@import url('/src/assets/self-service/fonts/misans/MiSans-Bold.min.css');
@font-face{font-family:'Open Sans';font-style:normal;font-weight:400;font-display:swap;src:url('/src/assets/self-service/fonts/open-sans-400.woff2') format('woff2')}
@font-face{font-family:'Open Sans';font-style:normal;font-weight:600;font-display:swap;src:url('/src/assets/self-service/fonts/open-sans-600.woff2') format('woff2')}
@font-face{font-family:'Open Sans';font-style:normal;font-weight:700;font-display:swap;src:url('/src/assets/self-service/fonts/open-sans-700.woff2') format('woff2')}
@font-face{font-family:'Chakra Petch';font-style:normal;font-weight:400;font-display:swap;src:url('/src/assets/self-service/fonts/chakra-petch-400.woff2') format('woff2')}
@font-face{font-family:'Chakra Petch';font-style:normal;font-weight:600;font-display:swap;src:url('/src/assets/self-service/fonts/chakra-petch-600.woff2') format('woff2')}
@font-face{font-family:'Chakra Petch';font-style:normal;font-weight:700;font-display:swap;src:url('/src/assets/self-service/fonts/chakra-petch-700.woff2') format('woff2')}
@font-face{font-family:'Alimama ShuHeiTi';font-style:normal;font-weight:700;font-display:swap;src:url('/docs/requirements/pam-self-service-screen/assets/resources/fonts/alimama-shuheiti-bold.woff2') format('woff2')}
:root{
  --open:'Open Sans','Microsoft YaHei',Arial,sans-serif;
  --chakra:'Chakra Petch',Bahnschrift,'Segoe UI',sans-serif;
  --misans:'MiSans','Microsoft YaHei','Segoe UI',sans-serif;
  --alimama:'Alimama ShuHeiTi','MiSans','Microsoft YaHei',SimHei,sans-serif;
}
*,*::before,*::after{box-sizing:border-box}
html,body{margin:0;padding:0;width:1920px;height:1080px;overflow:hidden;background:#000}
body{font-family:var(--open);-webkit-font-smoothing:antialiased}
img{display:block}
p,span,strong,section,article,header,div{font-family:inherit}
.screen{position:relative;width:1920px;height:1080px;overflow:hidden;background:radial-gradient(50% 105.19% at 50% 50%,#000E38 13.24%,#00165F 100%)}
.page-base{position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:2;pointer-events:none}

/* Header */
.header-bar{position:absolute;left:0;top:0;width:1920px;height:96px;overflow:hidden;z-index:4}
.header-wing{position:absolute;height:95px;z-index:0}
.header-left-wing{left:-.5px;top:1px;width:666px}
.header-center-wing{left:619px;top:0;width:681px}
.header-right-wing{right:0;top:1px;width:666px}
.header-clock-group{position:absolute;left:114px;bottom:12px;height:57px;width:334px;display:flex;align-items:center;gap:24px;z-index:3}
.header-clock-block{position:relative;width:131px;height:60.83px;flex:none}
.header-clock{position:absolute;left:0;bottom:18.83px;color:#FCFCFC;font-family:var(--chakra);font-size:32px;font-weight:700;line-height:42px;white-space:nowrap}
.header-date-row{position:absolute;left:3px;top:40.83px;width:125.08px;height:20px}
.header-date{position:absolute;left:0;bottom:0;color:#FCFCFC;font-family:var(--open);font-size:14px;line-height:19px;white-space:nowrap}
.header-weekday{position:absolute;left:89.08px;bottom:2.33px;color:#9B9B9B;font-family:var(--open);font-size:12px;line-height:16px;white-space:nowrap}
.header-divider{width:1px;height:24px;flex:none}
.header-collected{display:flex;align-items:center;gap:8px;flex:none}
.header-clock-icon{width:36px;height:36px;flex:none}
.header-collected-text{display:flex;flex-direction:column;white-space:nowrap}
.header-collected-time{color:#FCFCFC;font-family:var(--open);font-size:16px;line-height:22px}
.header-collected-label{color:#B8B8B8;font-family:var(--open);font-size:12px;line-height:16px}
.header-title{position:absolute;left:836px;top:10px;z-index:5;white-space:nowrap;font-family:var(--alimama);font-size:42px;font-weight:700;line-height:59px;letter-spacing:8.4px;background-image:linear-gradient(180deg,#FFFFFF 0%,#C9E0FF 100%);background-clip:text;-webkit-background-clip:text;color:transparent;-webkit-text-fill-color:transparent;text-shadow:0 0 20px rgba(252,252,252,.58)}
.header-copyright{position:absolute;left:1430px;top:37px;width:330.44px;height:37px;display:flex;align-items:center;gap:16px;z-index:4}
.header-logo{width:60.44px;height:32px;flex:none;object-fit:cover}
.header-copyright-text{display:flex;flex-direction:column;color:#B8B8B8;font-family:var(--open);white-space:nowrap}
.header-copyright-text span:first-child{font-size:14px;line-height:19px}
.header-copyright-text span:last-child{font-size:12px;line-height:16px}

/* Filter */
.filter-bar{position:absolute;left:912px;top:118px;width:511px;height:40px;display:flex;align-items:stretch;z-index:5}
.filter-segment{position:relative;width:97px;height:40px;flex:none;overflow:hidden}
.filter-inner{position:absolute;left:12px;top:8px;width:80px;height:24px;display:flex;align-items:center}
.filter-segment:nth-child(2) .filter-inner{left:9px}
.filter-label{color:#FFFFFF;font-family:var(--open);font-size:14px;line-height:19px;white-space:nowrap}
.arrow-box{width:24px;height:24px;flex:none;display:flex;align-items:center;justify-content:center}
.arrow-triangle{width:0;height:0;border-left:4px solid transparent;border-right:4px solid transparent;border-top:4px solid #FCFCFC}
.search-box{position:relative;width:140px;height:40px;flex:none;background:rgba(35,99,228,.3);border:1px solid rgba(114,243,255,.5);border-right:0;border-radius:5px 0 0 5px}
.search-icon{position:absolute;left:12px;top:10px;width:20px;height:20px}
.search-placeholder{position:absolute;left:46px;top:12px;color:rgba(255,255,255,.7);font-family:var(--open);font-size:12px;line-height:16px}
.search-button{width:80px;height:40px;flex:none;display:flex;align-items:center;justify-content:center;background:#2363E4;border-radius:0 5px 5px 0;color:#FFFFFF;font-family:var(--open);font-size:14px;line-height:19px}

/* Section titles: archived SVG already contains its own fill; no CSS background-image on the images. */
.section-title{position:relative;overflow:hidden}
.title-section{width:456px;height:33.75px}
.title-table{width:924px;height:29px}
.st-vector22{position:absolute;left:2.5px;top:14.5px;width:453.5px;height:12.5px}
.title-table .st-vector22{width:921px}
.st-vector25{position:absolute;left:417px;top:5px;width:38px;height:13px}
.title-table .st-vector25{left:auto;right:0}
.st-vector23{position:absolute;left:2px;top:13px;width:22px;height:14px}
.st-vector26{position:absolute;left:25.42px;top:27px;width:4.08px;height:1px}
.st-text{position:absolute;left:15px;top:0;font-family:var(--misans);font-size:18px;font-weight:600;line-height:24px;white-space:nowrap;background-image:linear-gradient(180deg,#FFFFFF 0%,#73BCFF 100%);background-clip:text;-webkit-background-clip:text;color:transparent;-webkit-text-fill-color:transparent}

/* Left panel */
.left-panel{position:absolute;left:25px;top:114px;width:456px;height:946px;z-index:8}
.left-content{position:absolute;left:2px;top:42px;width:452px;height:904px}
.metrics-row{position:absolute;left:0;top:0;width:446px;height:143px;padding:16px 0}
.gauge{position:absolute;top:16px;width:125px;height:111px}
.gauge:nth-child(1){left:0}
.gauge:nth-child(2){left:161px}
.gauge:nth-child(3){left:321px}
.gauge-background{position:absolute;left:0;top:0;width:100%;height:100%}
.gauge-layer{position:absolute}
.gauge-layer img{width:100%;height:100%}
.gauge-glow141{left:6.99%;right:6.45%;top:9.95%;bottom:10.27%}
.gauge-ring152{left:20.43%;right:20.47%;top:19.63%;bottom:27.18%}
/* R12：回退到设计原型几何（Ellipse139 top 61.32%；Ellipse142 12.37%/41.38%/32.63%；Ellipse143 20.97%/68.58%/10.27%）。 */
.gauge-ring139{left:0;right:0;top:61.32%;bottom:0}
.gauge-ring142{left:12.37%;right:12.37%;top:41.38%;bottom:32.63%}
.gauge-ring143{left:20.97%;right:20.97%;top:68.58%;bottom:10.27%}
.gauge-union{left:3.36px;top:55.25px;width:118.42px;height:32.83px}
.gauge-title{position:absolute;left:18.5px;top:8px;width:89px;height:51px;display:flex;flex-direction:column;align-items:center;gap:4px}
.gauge-name{color:#FFFFFF;font-family:var(--open);font-size:14px;line-height:19px;text-align:center}
.gauge-value{width:100%;color:#0AF0FF;font-family:var(--chakra);font-size:28px;font-weight:700;line-height:28px;text-align:center;text-shadow:0 0 6px rgba(252,252,252,.3)}
.checkin-select{position:absolute;left:0;top:169.5px;width:140px;height:40px;display:flex;align-items:center;background:rgba(35,99,228,.3);border:1px solid rgba(114,243,255,.5);border-radius:5px}
.select-value{position:absolute;left:12px;top:10px;color:#FFFFFF;font-family:var(--open);font-size:14px;line-height:19px}
.select-arrow{position:absolute;right:8px;top:8px;width:24px;height:24px;display:flex;align-items:center;justify-content:center}

/* Donut cards */
.donut-row{position:absolute;left:0;top:225.5px;width:452px;height:206px;display:flex;gap:4px}
.donut-card{width:224px;height:206px;flex:none;padding:16px 0;border-radius:12px;background:rgba(114,243,255,.1);display:flex;flex-direction:column;align-items:center;gap:16px}
.donut-head{width:100%;box-sizing:border-box;padding:0 16px;display:flex;align-items:center;gap:8px}
.donut-title{color:#9BA3AA;font-family:var(--open);font-size:10px;line-height:20.28px;white-space:nowrap}
.donut-total{color:#FFFFFF;font-family:var(--chakra);font-size:20px;font-weight:700;line-height:26px;white-space:nowrap}
.donut-content{width:100%;display:flex;align-items:center;gap:0;padding:0 4px;opacity:.8}
.donut-chart{width:95.59px;height:89.26px;flex:none}
.donut-legend{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;overflow:visible}
.legend-row{display:flex;align-items:center;justify-content:space-between;padding:2px 0 2px 4px;border-left:1px solid #2363E4;background:linear-gradient(90deg,rgba(35,99,228,.5) 0%,rgba(35,99,228,0) 100%)}
.legend-name{display:flex;align-items:center;gap:8px;flex:none;color:#FFFFFF;font-family:var(--misans);font-size:10px;line-height:13px;white-space:nowrap}
.legend-name-text{width:60px;flex:none;white-space:nowrap}
.legend-dot{width:5px;height:5px;flex:none}
.legend-value{font-family:var(--chakra);font-size:10px;font-weight:700;line-height:13px;text-align:right;white-space:nowrap;flex:none}

/* Trend cards */
.trend-card{position:absolute;left:0;width:452px;background:rgba(70,70,70,.2);border-top:2px dashed #72F3FF;border-bottom:2px dashed #72F3FF}
.trend-head{position:absolute;left:4px;top:10px;height:19px;display:flex;align-items:center;gap:16px;z-index:4}
.trend-title{color:#FFFFFF;font-family:var(--open);font-size:14px;line-height:19px;white-space:nowrap}
.trend-legend{display:flex;align-items:center;gap:16px}
.trend-legend-item{display:flex;align-items:center;gap:4px;color:#FFFFFF;font-family:var(--misans);font-size:10px;line-height:13px;white-space:nowrap}
.trend-legend-item i{width:6px;height:6px;flex:none}
.plot{position:absolute;left:4px;top:45px;width:442px;height:81px}
.device-plot{top:40px}
.chart-canvas{width:100%;height:100%}

/* Scene */
.scene{position:absolute;left:411px;top:165px;width:1098.14px;height:690.19px;z-index:1}
.scene-glow{position:absolute;left:54px;top:-69px;width:999px;height:776.61px;z-index:0}
.island{position:absolute}
.island-base{position:absolute;left:0;top:16.87%;width:100%;height:83.13%;z-index:0}
.island-kiosk{position:absolute;object-fit:fill}
.island-decor{position:absolute;left:88.44%;top:58.42%;width:23.77%;height:34.43%;z-index:11}
.island-label{position:absolute;z-index:12;transform-origin:0 0;color:#FFFFFF;font-family:var(--open);font-size:24px;font-weight:700;line-height:33px;white-space:nowrap}

/* Bubbles: hidden by default; generate-design-baseline toggles one visible for hover baselines. */
.bubble{position:absolute;height:94px;z-index:6;visibility:hidden;pointer-events:none}
.bubble[data-baseline="bubble-H01"]{left:${BUBBLE_H01_PLACEMENT.left}px;top:${BUBBLE_H01_PLACEMENT.top}px;width:146px}
.bubble[data-baseline="bubble-A01"]{left:${BUBBLE_A01_PLACEMENT.left}px;top:${BUBBLE_A01_PLACEMENT.top}px;width:145px;z-index:7}
.bubble-frame{width:100%;height:94px;display:flex;align-items:flex-start}
.bubble-left .bubble-frame{flex-direction:row-reverse}
.bubble-pointer{width:22px;height:94px;flex:none}
.bubble-panel{width:calc(100% - 22px);height:94px;padding:8px 12px;display:flex;flex-direction:column;justify-content:center;gap:6px;background:rgba(0,0,0,.6);border-top:2px solid #0AF0FF;box-shadow:0 0 5px 0 rgba(1,25,105,.5)}
.bubble-panel-left{border-top:0;border-bottom:2px solid #0AF0FF}
.bubble-content{display:flex;align-items:center;justify-content:center;gap:12px;white-space:nowrap}
.bubble-label{color:#FCFCFC;font-family:var(--chakra);font-size:16px;font-weight:700;line-height:21px;text-align:center}
.bubble-line{width:18px;height:1px;flex:none}
.bubble-status{display:flex;flex-direction:column;align-items:center;gap:4px}
.bubble-status-title{color:#FCFCFC;font-family:var(--open);font-size:12px;line-height:16px;text-align:center}
.bubble-status-value{font-family:var(--chakra);font-size:10px;font-weight:700;line-height:13px;text-align:center}

/* Bottom table */
.bottom-table{position:absolute;left:497px;top:829px;width:926px;height:237px;z-index:3}
.table-title-wrap{position:absolute;left:0;top:0;width:924px;height:29px}
.table-grid{position:absolute;left:2px;top:45px;width:924px;height:192px;border:1px solid rgba(10,240,255,.3);border-radius:8px;overflow:hidden;background:transparent}
.table-row{display:flex;width:100%;height:32px;align-items:center;color:#FFFFFF;font-family:var(--open);font-size:14px;line-height:19px;border-bottom:1px solid rgba(10,240,255,.12);flex:none}
.table-row:last-child{border-bottom:0}
.table-head{background:rgba(10,240,255,.08);border-bottom:1px solid rgba(10,240,255,.3);color:#FFFFFF}
.table-cell{display:flex;align-items:center;padding:0 16px;height:100%;flex:none;white-space:nowrap}
.col-counter{width:100px}
.col-checkin{width:300px}
.col-boarding{width:180px}
.col-flight{width:180px}
.col-pass{width:164px}
.checkin-value{flex:none}
.record-tag{display:inline-flex;align-items:center;justify-content:center;height:20px;padding:0 4px;margin-left:8px;border:1px solid #72F3FF;border-radius:2px;color:#72F3FF;font-family:var(--open);font-size:12px;line-height:18px;flex:none}

/* Online users */
.online-users{position:absolute;left:1440px;top:114px;width:456.13px;height:116px;z-index:10}
.online-title-wrap{position:absolute;left:0;top:0;width:456px;height:30px}
.online-title-wrap .section-title{width:456px;height:30px}
.online-card{position:absolute;top:47px;width:215.56px;height:69px}
.online-left{left:0;z-index:1}
.online-right{left:240.56px;z-index:0}
.online-vector{position:absolute}
.online-base{left:0;top:0;width:215.56px;height:67.5px}
.online-vector226{left:109.85px;top:0;width:98.45px;height:4.26px}
.online-vector225{left:75.65px;top:66px;width:48.71px;height:3px}
.online-value-row{position:absolute;top:14px;height:42px;display:flex;align-items:center;gap:7px;z-index:3;white-space:nowrap}
.online-value-left{left:80.94px}
.online-value-right{left:50.94px}
.online-peak-label{color:rgba(255,255,255,.6);font-family:var(--open);font-size:14px;line-height:19px}
.online-value{color:#FFFFFF;font-family:var(--chakra);font-size:32px;font-weight:600;line-height:45px;text-shadow:0 4px 4px rgba(24,144,255,.4)}

/* Device panel */
.device-panel{position:absolute;left:1443px;top:243px;width:456px;height:828px;z-index:9}
.device-title-wrap{position:absolute;left:0;top:0;width:456px;height:33.75px}
.device-content{position:absolute;left:3px;top:38px;width:452px;height:790px;display:flex;flex-direction:column;gap:8px}
.device-card{position:relative;width:452px;height:125px;flex:none;background:rgba(70,70,70,.2);border-top:2px dashed rgba(114,243,255,.35);border-bottom:2px dashed rgba(114,243,255,.35)}
.device-head{position:absolute;left:4px;top:8px;right:4px;height:28px;display:flex;align-items:center;justify-content:space-between}
.device-title-row{width:294px;display:flex;align-items:center;gap:12px;flex:none}
.device-name{color:#FFFFFF;font-family:var(--open);font-size:14px;line-height:19px;white-space:nowrap}
.device-value{color:#0AF0FF;font-family:var(--chakra);font-size:28px;font-weight:700;line-height:28px;text-shadow:0 0 6px rgba(252,252,252,.3);white-space:nowrap}
.device-toggle{color:#0AF0FF;font-family:var(--misans);font-size:16px;font-weight:500;line-height:28px;text-shadow:0 0 6px rgba(252,252,252,.3);white-space:nowrap}
.device-plot{top:40px}
.device-bars{position:absolute;left:25.71px;bottom:14.51px;width:414.31px;height:54.49px;z-index:3}
</style>
</head>
<body>
<main class="screen" data-baseline="page">
  <img class="page-base" src="${SVG.pageBase}" alt="">
  <header class="header-bar" data-baseline="header-bar">
    <img class="header-wing header-left-wing" src="${SVG.headerLeftWing}" alt="">
    <img class="header-wing header-center-wing" src="${SVG.headerCenterWing}" alt="">
    <img class="header-wing header-right-wing" src="${SVG.headerRightWing}" alt="">
    <div class="header-clock-group">
      <div class="header-clock-block">
        <span class="header-clock">09:01:00</span>
        <div class="header-date-row">
          <span class="header-date">23/08/2022</span>
          <span class="header-weekday">星期二</span>
        </div>
      </div>
      <img class="header-divider" src="${SVG.headerDivider}" alt="">
      <div class="header-collected">
        <img class="header-clock-icon" src="${SVG.headerClockIcon}" alt="">
        <div class="header-collected-text">
          <span class="header-collected-time">12:32:00 08/08</span>
          <span class="header-collected-label">最近数据采集时间</span>
        </div>
      </div>
    </div>
    <span class="header-title">XXXX大屏</span>
    <div class="header-copyright">
      <img class="header-logo" src="${SVG.logo}" alt="">
      <div class="header-copyright-text">
        <span>中国民航信息网络股份有限公司版权所有</span>
        <span>Copyright 2020 Travelsky Technology Limited</span>
      </div>
    </div>
  </header>

  <div class="filter-bar" data-baseline="filter-bar">
    <div class="filter-segment"><div class="filter-inner"><span class="filter-label">1分钟</span><span class="arrow-box"><i class="arrow-triangle"></i></span></div></div>
    <div class="filter-segment"><div class="filter-inner"><span class="filter-label">航站楼</span><span class="arrow-box"><i class="arrow-triangle"></i></span></div></div>
    <div class="filter-segment"><div class="filter-inner"><span class="filter-label">自助值机</span><span class="arrow-box"><i class="arrow-triangle"></i></span></div></div>
    <div class="search-box">
      <img class="search-icon" src="${SVG.searchIcon}" alt="">
      <span class="search-placeholder">请输入</span>
    </div>
    <div class="search-button">搜索</div>
  </div>

  <section class="left-panel" data-baseline="left-panel">
    ${sectionTitle({ title: '业务操作数据', id: 'left-title' })}
    <div class="left-content" data-baseline="left-content">
      <div class="metrics-row" data-baseline="operation-metrics">
        ${gauge({ id: 'gauge-checkin', label: '值机', union: SVG.gaugeUnion })}
        ${gauge({ id: 'gauge-boarding', label: '登机', union: SVG.gaugeUnion2 })}
        ${gauge({ id: 'gauge-flight-control', label: '航班控制', union: SVG.gaugeUnion2 })}
      </div>
      <div class="checkin-select" data-baseline="select">
        <span class="select-value">值机</span>
        <span class="select-arrow"><i class="arrow-triangle"></i></span>
      </div>
      <div class="donut-row" data-baseline="donut-cards">
        ${donutCard({ id: 'donut-card-single', title: '单人值机', total: '2300' })}
        ${donutCard({ id: 'donut-card-multi', title: '多人值机', total: '2700' })}
      </div>
      ${trendCard({ id: 'chart-checkin', title: '值机数据', top: 458, height: 132, kind: 'checkin' })}
      ${trendCard({ id: 'chart-boarding', title: '登机数据', top: 606, height: 141, kind: 'boarding' })}
      ${trendCard({ id: 'chart-flight-control', title: '航班控制', top: 763, height: 141, kind: 'flight-control' })}
    </div>
  </section>

  <section class="scene" data-baseline="terminal-scene">
    <img class="scene-glow" src="${SVG.sceneGlow}" alt="">
    ${islandsMarkup()}
  </section>

  ${bubbleMarkup({ id: 'bubble-H01', label: 'H01', status: '在用', color: '#13A973', mode: BUBBLE_H01_PLACEMENT.mode, side: BUBBLE_H01_PLACEMENT.side })}
  ${bubbleMarkup({ id: 'bubble-A01', label: 'A01', status: '未在用', color: '#FF0000', mode: BUBBLE_A01_PLACEMENT.mode, side: BUBBLE_A01_PLACEMENT.side })}

  <section class="bottom-table" data-baseline="bottom-table">
    <div class="table-title-wrap">
      ${sectionTitle({ title: '柜台各业务数据/设备数据列表', id: 'bottom-table-title', variant: 'table' })}
    </div>
    <div class="table-grid" data-baseline="bottom-table-grid">
      <div class="table-row table-head">
        <span class="table-cell col-counter">柜台号</span>
        <span class="table-cell col-checkin">值机次数</span>
        <span class="table-cell col-boarding">登机次数</span>
        <span class="table-cell col-flight">航班控制次数</span>
        <span class="table-cell col-pass">登机牌打印次数</span>
      </div>
      ${tableRows}
    </div>
  </section>

  <section class="online-users" data-baseline="online-users">
    <div class="online-title-wrap">${sectionTitle({ title: '实时在线用户', id: 'online-title' })}</div>
    ${onlineCard({ id: 'online-current', peak: false, value: '100' })}
    ${onlineCard({ id: 'online-peak', peak: true, value: '120' })}
  </section>

  <section class="device-panel" data-baseline="device-panel">
    <div class="device-title-wrap">${sectionTitle({ title: '设备数据', id: 'device-title' })}</div>
    <div class="device-content" data-baseline="device-content">
      ${deviceCard({ id: 'device-card-boarding-pass', name: '登机牌打印数', value: '13,120', toggle: true })}
      ${deviceCard({ id: 'device-card-bag-tag', name: '行李条打印数', value: '13,120' })}
      ${deviceCard({ id: 'device-card-id-card', name: '身份证阅读器次数', value: '13,120' })}
      ${deviceCard({ id: 'device-card-passport', name: '护照阅读器次数', value: '13,120' })}
      ${deviceCard({ id: 'device-card-face', name: '人脸识别次数', value: '13,120' })}
      ${deviceCard({ id: 'device-card-barcode', name: '条形码阅读器（只读）次数', value: '13,120' })}
    </div>
  </section>
</main>
<script src="/node_modules/echarts/dist/echarts.min.js"></script>
<script>
(function () {
  window.__BASELINE_CHARTS_READY__ = false;
  window.__BASELINE_CHART_INSTANCES__ = 0;
  var spec = ${chartSpecJson};
  var charts = [];
  function renderCharts() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll('[data-chart]'));
    nodes.forEach(function (node) {
      var chart = echarts.init(node, null, { renderer: 'canvas' });
      chart.setOption(spec.chartOptions[node.getAttribute('data-chart')]);
      chart.resize();
      charts.push(chart);
    });
    window.__BASELINE_CHART_INSTANCES__ = charts.length;
    window.__BASELINE_CHART_LIST__ = charts;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        window.__BASELINE_CHARTS_READY__ = true;
      });
    });
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(renderCharts);
  } else {
    renderCharts();
  }
})();
</script>
</body>
</html>
`;

fs.mkdirSync(path.dirname(outputFile), { recursive: true });
fs.writeFileSync(outputFile, html, 'utf8');
console.log(`Wrote ${path.relative(repoRoot, outputFile)} (${Buffer.byteLength(html)} bytes)`);
