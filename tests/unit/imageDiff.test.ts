import assert from 'node:assert/strict';
import test from 'node:test';
import { PNG } from 'pngjs';
import { comparePngImages } from '../../scripts/lib/image-diff';

function image(red: number, green: number, blue: number, alpha = 255, width = 1, height = 1): Buffer {
  const png = new PNG({ width, height });
  for (let index = 0; index < png.data.length; index += 4) {
    png.data[index] = red; png.data[index + 1] = green; png.data[index + 2] = blue; png.data[index + 3] = alpha;
  }
  return PNG.sync.write(png);
}

test('transparent and translucent design backgrounds do not create false differences', () => {
  assert.equal(comparePngImages(image(0, 0, 0, 0), image(20, 30, 60)).ratio, 0);
  assert.equal(comparePngImages(image(35, 99, 228, 127), image(0, 14, 56)).ratio, 0);
});

test('opaque design pixels measure real color differences', () => {
  const result = comparePngImages(image(255, 0, 0), image(0, 0, 255));
  assert.equal(result.ratio, 1);
  assert.ok(result.diff.length > 0);
});

test('renderer edge normalization keeps the center of the design', () => {
  const design = new PNG({ width: 5, height: 1 });
  design.data.fill(255);
  for (let x = 0; x < 5; x += 1) {
    design.data[x * 4] = x === 2 ? 255 : 0;
    design.data[x * 4 + 1] = 0;
    design.data[x * 4 + 2] = 0;
  }
  const result = comparePngImages(PNG.sync.write(design), image(255, 0, 0));
  assert.equal(result.ratio, 0);
});

test('only up to four pixels of observed renderer edge normalization is allowed', () => {
  assert.doesNotThrow(() => comparePngImages(image(0, 0, 0, 255, 5, 5), image(0, 0, 0, 255, 1, 1)));
  assert.throws(() => comparePngImages(image(0, 0, 0, 255, 6, 6), image(0, 0, 0, 255, 1, 1)), /4px/);
});

