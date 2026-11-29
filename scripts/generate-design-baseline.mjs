#!/usr/bin/env node
/**
 * Renders the archived, same-renderer design baseline page in the existing
 * Chrome (CDP 9222) at 1920x1080 and archives the PNG plus machine assertions.
 *
 * This script never contacts MasterGo and never takes screenshots of the
 * implementation application. The only page it opens is the static baseline
 * under docs/requirements/pam-self-service-screen/assets/baseline/index.html.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const require = createRequire(import.meta.url);
const { PNG } = require('pngjs');
const pixelmatch = require('pixelmatch');

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..');
const BASELINE_DIR = path.join(REPO_ROOT, 'docs/requirements/pam-self-service-screen/assets/baseline');
const BASELINE_HTML = path.join(BASELINE_DIR, 'index.html');
const BASELINE_PNG = path.join(BASELINE_DIR, 'design-baseline.png');
const HOVER_BASELINES = [
  { id: 'bubble-H01', file: path.join(BASELINE_DIR, 'hover-bubble-H01.png') },
  { id: 'bubble-A01', file: path.join(BASELINE_DIR, 'hover-bubble-A01.png') },
];
const REPORT_DIR = path.join(REPO_ROOT, 'artifacts/pam-self-service-screen/baseline');
const REPORT_FILE = path.join(REPORT_DIR, 'baseline-report.json');
const VS_MASTERGO_FILE = path.join(REPORT_DIR, 'vs-mastergo.json');
const VS_MASTERGO_DIR = path.join(REPORT_DIR, 'vs-mastergo');
const MASTERGO_PAGE = path.join(
  REPO_ROOT,
  'docs/requirements/pam-self-service-screen/assets/previews/page/page-overview.png',
);

const WIDTH = 1920;
const HEIGHT = 1080;

// Geometry confirmed against the MasterGo component previews. B1 uses preview
// geometry for boxes and archived design DSL for internal styling.
const EXPECTED = {
  page: [0, 0, 1920, 1080],
  'header-bar': [0, 0, 1920, 96],
  'filter-bar': [912, 118, 511, 40],
  'left-panel': [25, 114, 456, 946],
  'left-title': [25, 114, 456, 33.75],
  'left-content': [27, 156, 452, 904],
  'operation-metrics': [27, 156, 446, 143],
  'gauge-checkin': [27, 172, 125, 111],
  'gauge-boarding': [188, 172, 125, 111],
  'gauge-flight-control': [348, 172, 125, 111],
  select: [27, 325.5, 140, 40],
  'donut-cards': [27, 381.5, 452, 206],
  'donut-card-single': [27, 381.5, 224, 206],
  'donut-card-multi': [255, 381.5, 224, 206],
  'chart-checkin': [27, 614, 452, 132],
  'chart-boarding': [27, 762, 452, 141],
  'chart-flight-control': [27, 919, 452, 141],
  'terminal-scene': [411, 165, 1098.14, 690.19],
  'island-A': [411, 316.69, 475.5, 317.03],
  'island-J': [686.27, 165, 475.5, 317.03],
  'island-H': [1033.64, 379.64, 475.5, 317.03],
  'island-C': [749.98, 538.16, 475.5, 317.03],
  'bubble-H01': [1148.356, 333.64, 146, 94],
  'bubble-A01': [525.216, 270.69, 145, 94],
  'bottom-table': [497, 829, 926, 237],
  'bottom-table-title': [497, 829, 924, 29],
  'bottom-table-grid': [499, 874, 924, 192],
  'online-users': [1440, 114, 456.13, 116],
  'online-title': [1440, 114, 456, 30],
  'online-current': [1440, 161, 215.56, 69],
  'online-peak': [1680.56, 161, 215.56, 69],
  'device-panel': [1443, 243, 456, 828],
  'device-title': [1443, 243, 456, 33.75],
  'device-content': [1446, 281, 452, 790],
  'device-card-boarding-pass': [1446, 281, 452, 125],
  'device-card-bag-tag': [1446, 414, 452, 125],
  'device-card-id-card': [1446, 547, 452, 125],
  'device-card-passport': [1446, 680, 452, 125],
  'device-card-face': [1446, 813, 452, 125],
  'device-card-barcode': [1446, 946, 452, 125],
};

const FONT_CHECKS = [
  { id: 'open-sans', family: 'Open Sans', weight: 400, size: 14, sample: 'A01', css: "400 14px 'Open Sans'" },
  { id: 'chakra-petch', family: 'Chakra Petch', weight: 700, size: 32, sample: '09:01:00', css: "700 32px 'Chakra Petch'" },
  { id: 'misans', family: 'MiSans', weight: 600, size: 18, sample: '业务操作数据', css: "600 18px MiSans" },
  { id: 'alimama', family: 'Alimama ShuHeiTi', weight: 700, size: 42, sample: 'XXXX大屏', css: "700 42px 'Alimama ShuHeiTi'" },
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.txt': 'text/plain; charset=utf-8',
};

function createStaticServer(root) {
  return http.createServer((request, response) => {
    try {
      const requestUrl = new URL(request.url || '/', 'http://127.0.0.1');
      let pathname = decodeURIComponent(requestUrl.pathname);
      if (pathname.endsWith('/')) {
        pathname += 'index.html';
      }
      const filePath = path.resolve(root, `.${pathname}`);
      if (!filePath.startsWith(root + path.sep) && filePath !== root) {
        response.writeHead(403);
        response.end('Forbidden');
        return;
      }
      const stat = fs.statSync(filePath);
      if (!stat.isFile()) {
        response.writeHead(404);
        response.end('Not found');
        return;
      }
      response.writeHead(200, {
        'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
        'Content-Length': stat.size,
        'Cache-Control': 'no-store',
      });
      if (request.method === 'HEAD') {
        response.end();
        return;
      }
      fs.createReadStream(filePath).pipe(response);
    } catch {
      response.writeHead(404);
      response.end('Not found');
    }
  });
}

async function listenOn(server, port) {
  return new Promise((resolve, reject) => {
    const onError = (error) => {
      server.off('listening', onListening);
      reject(error);
    };
    const onListening = () => {
      server.off('error', onError);
      resolve(server.address());
    };
    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(port, '127.0.0.1');
  });
}

async function startServer() {
  let server = createStaticServer(REPO_ROOT);
  try {
    const address = await listenOn(server, 8090);
    return { server, port: address.port, reusedDefaultPort: true };
  } catch (error) {
    if (error && error.code !== 'EADDRINUSE') {
      throw error;
    }
    server = createStaticServer(REPO_ROOT);
    const address = await listenOn(server, 0);
    return { server, port: address.port, reusedDefaultPort: false };
  }
}

function closeServer(server) {
  return new Promise((resolve) => server.close(resolve));
}

function percentileRect(rect) {
  return {
    x: Number(rect.x.toFixed(3)),
    y: Number(rect.y.toFixed(3)),
    width: Number(rect.width.toFixed(3)),
    height: Number(rect.height.toFixed(3)),
  };
}

function cropPng(png, box) {
  const x = Math.max(0, Math.round(box[0]));
  const y = Math.max(0, Math.round(box[1]));
  const width = Math.min(png.width - x, Math.max(1, Math.round(box[2])));
  const height = Math.min(png.height - y, Math.max(1, Math.round(box[3])));
  const out = new PNG({ width, height });
  PNG.bitblt(png, out, x, y, width, height, 0, 0);
  return out;
}

function makeDiffImage(actual, diffData) {
  const out = new PNG({ width: actual.width, height: actual.height });
  for (let index = 0; index < actual.width * actual.height; index += 1) {
    const offset = index * 4;
    if (diffData[offset] === 255 && diffData[offset + 1] === 35) {
      out.data[offset] = 255;
      out.data[offset + 1] = 35;
      out.data[offset + 2] = 35;
      out.data[offset + 3] = 255;
    } else {
      out.data[offset] = Math.round(actual.data[offset] * 0.35 + 255 * 0.65);
      out.data[offset + 1] = Math.round(actual.data[offset + 1] * 0.35 + 255 * 0.65);
      out.data[offset + 2] = Math.round(actual.data[offset + 2] * 0.35 + 255 * 0.65);
      out.data[offset + 3] = 255;
    }
  }
  return out;
}

async function loadDashboardImages(page) {
  return page.evaluate(async () => {
    const images = Array.from(document.images);
    await Promise.all(images.map(async (image) => {
      if (!image.complete) {
        await new Promise((resolve) => {
          image.addEventListener('load', resolve, { once: true });
          image.addEventListener('error', resolve, { once: true });
        });
      }
      try {
        await image.decode();
      } catch {
        // Report naturalWidth below; a decode failure is not fatal by itself.
      }
    }));
    return images.map((image) => ({
      src: image.currentSrc || image.src,
      complete: image.complete,
      naturalWidth: image.naturalWidth,
      naturalHeight: image.naturalHeight,
      width: image.getBoundingClientRect().width,
      height: image.getBoundingClientRect().height,
      alt: image.alt,
    }));
  });
}

async function waitForFonts(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  return page.evaluate((fontChecks) => {
    const loadedFaces = [];
    document.fonts.forEach((face) => {
      loadedFaces.push({
        family: face.family,
        weight: face.weight,
        style: face.style,
        status: face.status,
      });
    });
    return fontChecks.map((font) => ({
      ...font,
      ok: document.fonts.check(font.css, font.sample),
      loadedFaces: loadedFaces.filter((face) => face.family.replaceAll('"', '').replaceAll("'", '').toLowerCase() === font.family.toLowerCase()),
    }));
  }, FONT_CHECKS);
}

async function compareWithMastergo(baselinePng) {
  fs.mkdirSync(VS_MASTERGO_DIR, { recursive: true });
  if (!fs.existsSync(MASTERGO_PAGE)) {
    return {
      available: false,
      reason: 'MasterGo page preview missing',
      previewPath: path.relative(REPO_ROOT, MASTERGO_PAGE).split(path.sep).join('/'),
      comparisons: [],
    };
  }
  const mastergo = PNG.sync.read(fs.readFileSync(MASTERGO_PAGE));
  if (mastergo.width !== WIDTH || mastergo.height !== HEIGHT) {
    return {
      available: false,
      reason: `MasterGo page preview is ${mastergo.width}x${mastergo.height}, expected ${WIDTH}x${HEIGHT}`,
      previewPath: path.relative(REPO_ROOT, MASTERGO_PAGE).split(path.sep).join('/'),
      comparisons: [],
    };
  }

  const ids = [
    'page',
    'header-bar',
    'filter-bar',
    'left-panel',
    'operation-metrics',
    'donut-card-single',
    'donut-card-multi',
    'chart-checkin',
    'chart-boarding',
    'chart-flight-control',
    'bottom-table',
    'online-users',
    'device-panel',
    'gauge-checkin',
    'gauge-boarding',
    'gauge-flight-control',
    'bubble-H01',
    'bubble-A01',
    'terminal-scene',
    'island-A',
    'island-J',
    'island-H',
    'island-C',
  ];

  const comparisons = [];
  for (const id of ids) {
    const box = EXPECTED[id];
    if (!box) {
      continue;
    }
    const actual = cropPng(baselinePng, box);
    const preview = cropPng(mastergo, box);
    const diff = new PNG({ width: actual.width, height: actual.height });
    const diffPixels = pixelmatch(actual.data, preview.data, diff.data, actual.width, actual.height, {
      threshold: 0.1,
      includeAA: false,
      alpha: 0.5,
      diffColor: [255, 35, 35],
    });
    const diffImage = makeDiffImage(actual, diff.data);
    const fileName = `${id}-diff.png`;
    fs.writeFileSync(path.join(VS_MASTERGO_DIR, fileName), PNG.sync.write(diffImage));
    comparisons.push({
      id,
      box: { x: box[0], y: box[1], width: box[2], height: box[3] },
      width: actual.width,
      height: actual.height,
      diffPixels,
      ratio: Number(((diffPixels / (actual.width * actual.height)) * 100).toFixed(2)),
      diffImage: path.relative(REPO_ROOT, path.join(VS_MASTERGO_DIR, fileName)).split(path.sep).join('/'),
    });
  }

  return {
    available: true,
    previewPath: path.relative(REPO_ROOT, MASTERGO_PAGE).split(path.sep).join('/'),
    previewWidth: mastergo.width,
    previewHeight: mastergo.height,
    comparisons,
    note: 'Record-only cross-engine comparison. These ratios are not acceptance thresholds; MasterGo uses a different screenshot engine, and the page preview is known to lack the header logo. Chart regions in this baseline are an ECharts design-spec render (shared chart-spec.json), per the user 2026-11-29 decision; they are not an independent design-DOM rendering of the chart layer.',
  };
}

async function main() {
  if (fs.existsSync(BASELINE_PNG)) {
    fs.rmSync(BASELINE_PNG);
  }
  for (const hover of HOVER_BASELINES) {
    if (fs.existsSync(hover.file)) {
      fs.rmSync(hover.file);
    }
  }
  fs.mkdirSync(REPORT_DIR, { recursive: true });
  fs.mkdirSync(BASELINE_DIR, { recursive: true });
  if (!fs.existsSync(BASELINE_HTML)) {
    throw new Error(`Baseline HTML not found: ${BASELINE_HTML}`);
  }

  const { server, port } = await startServer();
  let browser;
  let page;
  const consoleErrors = [];
  const pageErrors = [];
  try {
    browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
    const context = browser.contexts()[0];
    if (!context) {
      throw new Error('CDP browser returned no default context');
    }
    page = await context.newPage();
    page.setDefaultTimeout(30000);
    await page.setViewportSize({ width: WIDTH, height: HEIGHT });
    page.on('console', (message) => {
      if (message.type() === 'error') {
        consoleErrors.push(message.text());
      }
    });
    page.on('pageerror', (error) => pageErrors.push(error.message));

    const url = `http://127.0.0.1:${port}/docs/requirements/pam-self-service-screen/assets/baseline/index.html`;
    await page.goto(url, { waitUntil: 'load', timeout: 30000 });
    const fonts = await waitForFonts(page);
    await page.waitForFunction(
      () => window.__BASELINE_CHARTS_READY__ === true,
      undefined,
      { timeout: 30000 },
    );
    await page.evaluate(() => new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    }));
    const images = await loadDashboardImages(page);

    const componentRects = await page.evaluate(() => {
      const result = {};
      document.querySelectorAll('[data-baseline]').forEach((element) => {
        const rect = element.getBoundingClientRect();
        result[element.getAttribute('data-baseline')] = {
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height,
        };
      });
      return result;
    });

    const staticConstraints = await page.evaluate(() => {
      const titleImages = Array.from(
        document.querySelectorAll('.st-vector22, .st-vector25, .st-vector23, .st-vector26'),
      );
      const chartNodes = Array.from(document.querySelectorAll('[data-chart]'));
      const scriptSrcs = Array.from(document.scripts)
        .map((script) => script.getAttribute('src'))
        .filter(Boolean);
      const remoteScriptUrls = scriptSrcs.filter((src) => {
        const parsed = new URL(src, window.location.href);
        return parsed.origin !== window.location.origin;
      });
      return {
        scriptCount: document.scripts.length,
        scriptSrcs,
        remoteScriptUrls,
        canvasCount: document.querySelectorAll('canvas').length,
        chartCount: chartNodes.length,
        chartInstances: window.__BASELINE_CHART_INSTANCES__ || 0,
        chartsReady: window.__BASELINE_CHARTS_READY__ === true,
        svgCount: document.querySelectorAll('svg').length,
        imgCount: document.images.length,
        dataBaselineCount: document.querySelectorAll('[data-baseline]').length,
        titleImageBackgrounds: titleImages.map((image) => getComputedStyle(image).backgroundImage),
      };
    });
    const chartsOk = staticConstraints.remoteScriptUrls.length === 0
      && staticConstraints.canvasCount === 11
      && staticConstraints.chartCount === 11
      && staticConstraints.chartInstances === 11
      && staticConstraints.chartsReady === true;
    const staticConstraintsOk = staticConstraints.scriptCount === 2
      && chartsOk
      && staticConstraints.titleImageBackgrounds.every((value) => value === 'none');

    const componentChecks = [];
    const tolerance = 0.75;
    for (const [id, expectedValues] of Object.entries(EXPECTED)) {
      const expected = { x: expectedValues[0], y: expectedValues[1], width: expectedValues[2], height: expectedValues[3] };
      const actualRaw = componentRects[id];
      if (!actualRaw) {
        componentChecks.push({ id, expected, actual: null, delta: null, ok: false, error: 'missing data-baseline node' });
        continue;
      }
      const actual = percentileRect(actualRaw);
      const delta = {
        x: Number((actual.x - expected.x).toFixed(3)),
        y: Number((actual.y - expected.y).toFixed(3)),
        width: Number((actual.width - expected.width).toFixed(3)),
        height: Number((actual.height - expected.height).toFixed(3)),
      };
      const ok = Object.values(delta).every((value) => Math.abs(value) <= tolerance);
      componentChecks.push({ id, expected, actual, delta, ok });
    }

    await page.screenshot({ path: BASELINE_PNG, type: 'png', animations: 'disabled', caret: 'hide' });
    const screenshotBuffer = fs.readFileSync(BASELINE_PNG);
    const screenshotPng = PNG.sync.read(screenshotBuffer);
    const screenshotSizeOk = screenshotPng.width === WIDTH && screenshotPng.height === HEIGHT;

    const defaultBubbleVisibility = await page.evaluate(() => (
      Array.from(document.querySelectorAll('[data-baseline^="bubble-"]')).map((element) => ({
        id: element.getAttribute('data-baseline'),
        visibility: getComputedStyle(element).visibility,
      }))
    ));
    const defaultBubblesHidden = defaultBubbleVisibility.length === HOVER_BASELINES.length
      && defaultBubbleVisibility.every((item) => item.visibility === 'hidden');

    // Hover baselines: render one design bubble at a time and crop its design page box.
    const hoverBubbles = [];
    for (const hover of HOVER_BASELINES) {
      const box = await page.evaluate((id) => {
        const element = document.querySelector(`[data-baseline="${id}"]`);
        if (!element) {
          return null;
        }
        element.style.visibility = 'visible';
        const rect = element.getBoundingClientRect();
        return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
      }, hover.id);
      if (!box) {
        throw new Error(`Missing baseline bubble ${hover.id}`);
      }
      await page.evaluate(() => new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      }));
      const buffer = await page.screenshot({
        clip: { x: box.x, y: box.y, width: box.width, height: box.height },
        type: 'png',
        animations: 'disabled',
        caret: 'hide',
      });
      fs.writeFileSync(hover.file, buffer);
      const png = PNG.sync.read(buffer);
      const expected = EXPECTED[hover.id];
      const dimensionsOk = Math.abs(png.width - expected[2]) <= 1
        && Math.abs(png.height - expected[3]) <= 1;
      hoverBubbles.push({
        id: hover.id,
        path: path.relative(REPO_ROOT, hover.file).split(path.sep).join('/'),
        box: percentileRect(box),
        width: png.width,
        height: png.height,
        bytes: buffer.length,
        sha256: crypto.createHash('sha256').update(buffer).digest('hex'),
        dimensionsOk,
      });
      await page.evaluate((id) => {
        const element = document.querySelector(`[data-baseline="${id}"]`);
        if (element) {
          element.style.visibility = 'hidden';
        }
      }, hover.id);
    }
    const hoverBubblesOk = defaultBubblesHidden
      && hoverBubbles.length === HOVER_BASELINES.length
      && hoverBubbles.every((item) => item.dimensionsOk === true);

    const imageFailures = images.filter((image) => image.naturalWidth <= 0 || !image.complete);
    const fontChecksOk = fonts.length === 4 && fonts.every((font) => font.ok === true);
    const componentsOk = componentChecks.every((check) => check.ok);
    const consoleOk = consoleErrors.length === 0 && pageErrors.length === 0;
    const passed = screenshotSizeOk
      && fontChecksOk
      && imageFailures.length === 0
      && componentsOk
      && consoleOk
      && staticConstraintsOk
      && defaultBubblesHidden
      && hoverBubblesOk;

    const sha256 = crypto.createHash('sha256').update(screenshotBuffer).digest('hex');
    const browserVersion = browser.version();
    const userAgent = await page.evaluate(() => navigator.userAgent);
    const generatedAt = new Date().toISOString();

    const report = {
      schemaVersion: 1,
      requirementId: 'pam-self-service-screen',
      kind: 'same-renderer-design-baseline',
      generatedAt,
      source: {
        baselineHtml: path.relative(REPO_ROOT, BASELINE_HTML).split(path.sep).join('/'),
        designArchive: 'artifacts/design-extract/node-0-213011.html and component HTML/DSL',
        mastergoContacted: false,
        implementationScreenshotUsed: false,
      },
      viewport: { width: WIDTH, height: HEIGHT, deviceScaleFactor: await page.evaluate(() => devicePixelRatio) },
      browser: { version: browserVersion, userAgent },
      screenshot: {
        path: path.relative(REPO_ROOT, BASELINE_PNG).split(path.sep).join('/'),
        width: screenshotPng.width,
        height: screenshotPng.height,
        bytes: screenshotBuffer.length,
        sha256,
      },
      fonts: {
        ok: fontChecksOk,
        checks: fonts,
      },
      images: {
        ok: imageFailures.length === 0,
        count: images.length,
        failures: imageFailures,
        items: images,
      },
      components: {
        ok: componentsOk,
        tolerance,
        count: componentChecks.length,
        items: componentChecks,
      },
      console: {
        ok: consoleOk,
        errors: consoleErrors,
        pageErrors,
      },
      charts: {
        ok: chartsOk,
        ready: staticConstraints.chartsReady,
        count: staticConstraints.chartCount,
        instances: staticConstraints.chartInstances,
        canvasCount: staticConstraints.canvasCount,
        note: 'Charts are rendered by the shared ECharts design spec (src/pages/self-service/charts/chart-spec.json) in both the baseline and the implementation. User decision 2026-11-29: chart-layer baseline independence is intentionally reduced; the rest of the page stays a design DOM baseline.',
      },
      staticConstraints: {
        ok: staticConstraintsOk,
        ...staticConstraints,
        note: 'Only local scripts are allowed (ECharts UMD from /node_modules); 11 ECharts canvases must be ready. Section-title archived SVGs must not carry CSS background-image.',
      },
      hoverBubbles: {
        ok: hoverBubblesOk,
        defaultHidden: defaultBubblesHidden,
        defaultVisibility: defaultBubbleVisibility,
        items: hoverBubbles,
        note: 'Default baseline hides H01/A01 bubbles; hover baselines render one design bubble at a time with its design page box.',
      },
      assertions: {
        passed,
        screenshotSizeOk,
        fontsOk: fontChecksOk,
        imagesOk: imageFailures.length === 0,
        componentsOk,
        consoleOk,
        chartsOk,
        staticConstraintsOk,
        bubblesDefaultHidden: defaultBubblesHidden,
        hoverBubblesOk,
      },
    };
    fs.writeFileSync(REPORT_FILE, `${JSON.stringify(report, null, 2)}\n`, 'utf8');

    let vsMastergo;
    try {
      vsMastergo = await compareWithMastergo(screenshotPng);
    } catch (error) {
      vsMastergo = {
        available: false,
        reason: `Record-only MasterGo comparison failed: ${error.message}`,
        comparisons: [],
      };
    }
    fs.writeFileSync(
      VS_MASTERGO_FILE,
      `${JSON.stringify({
        schemaVersion: 1,
        requirementId: 'pam-self-service-screen',
        generatedAt,
        baseline: path.relative(REPO_ROOT, BASELINE_PNG).split(path.sep).join('/'),
        ...vsMastergo,
      }, null, 2)}\n`,
      'utf8',
    );

    const summary = {
      passed,
      screenshot: `${screenshotPng.width}x${screenshotPng.height}`,
      fonts: fonts.map((font) => ({ family: font.family, ok: font.ok })),
      images: { count: images.length, failures: imageFailures.length },
      components: {
        count: componentChecks.length,
        failed: componentChecks.filter((check) => !check.ok).map((check) => ({ id: check.id, delta: check.delta })),
      },
      consoleErrors: consoleErrors.length,
      pageErrors: pageErrors.length,
      staticConstraints: {
        scripts: staticConstraints.scriptCount,
        canvases: staticConstraints.canvasCount,
        charts: staticConstraints.chartCount,
        chartInstances: staticConstraints.chartInstances,
        chartsReady: staticConstraints.chartsReady,
        remoteScriptUrls: staticConstraints.remoteScriptUrls,
      },
      baseline: path.relative(REPO_ROOT, BASELINE_PNG).split(path.sep).join('/'),
      hoverBubbles: {
        ok: hoverBubblesOk,
        defaultHidden: defaultBubblesHidden,
        items: hoverBubbles.map((item) => ({
          id: item.id,
          path: item.path,
          size: `${item.width}x${item.height}`,
          dimensionsOk: item.dimensionsOk,
        })),
      },
      report: path.relative(REPO_ROOT, REPORT_FILE).split(path.sep).join('/'),
      vsMastergo: path.relative(REPO_ROOT, VS_MASTERGO_FILE).split(path.sep).join('/'),
    };
    console.log(JSON.stringify(summary, null, 2));
    if (!passed) {
      throw new Error(`Baseline assertions failed: ${JSON.stringify(summary)}`);
    }
  } finally {
    if (page) {
      await page.close().catch(() => {});
    }
    if (browser) {
      // Over CDP this disconnects Playwright from the user's Chrome; it does
      // not terminate the existing Chrome process.
      await browser.close().catch(() => {});
    }
    await closeServer(server).catch(() => {});
  }
}

main().catch((error) => {
  console.error(error.stack || error.message || String(error));
  process.exitCode = 1;
});
