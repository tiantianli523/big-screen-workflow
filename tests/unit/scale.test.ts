import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateScale, calculateStageScale } from '../../src/utils/scale';

test('uses the smaller ratio to contain the design', () => {
  assert.equal(calculateScale(1920, 1080), 1);
  assert.equal(calculateScale(3840, 1080), 1);
  assert.equal(calculateScale(1920, 2160), 1);
  assert.equal(calculateScale(960, 540), 0.5);
  assert.equal(calculateScale(1280, 1080), 2 / 3);
});

test('rejects invalid viewport sizes', () => {
  assert.throws(() => calculateScale(0, 1080), /positive/);
  assert.throws(() => calculateScale(Number.NaN, 1080), /positive/);
});

test('cover uses the larger ratio to fill and crop the viewport', () => {
  assert.equal(calculateScale(3840, 1080, 'cover'), 2);
  assert.equal(calculateScale(1920, 2160, 'cover'), 2);
  assert.equal(calculateScale(960, 540, 'cover'), 0.5);
});

test('stretch fills both axes independently without centering or cropping', () => {
  assert.deepEqual(calculateStageScale(2560, 1200, 'stretch'), { scaleX: 4 / 3, scaleY: 10 / 9 });
  assert.deepEqual(calculateStageScale(1920, 1080, 'stretch'), { scaleX: 1, scaleY: 1 });
});
