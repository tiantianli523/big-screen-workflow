import assert from 'node:assert/strict';
import test from 'node:test';
import { toolchainStatus } from '../../src/utils/toolchain';

test('template test runner executes TypeScript', () => {
  assert.equal(toolchainStatus(), 'ready');
});
