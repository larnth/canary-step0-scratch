import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { activeDrills } from '../../src/orders/drill.js';

test('no drill runs unless its control file exists', () => {
  const folder = mkdtempSync(join(tmpdir(), 'drill-'));
  assert.deepEqual(activeDrills(folder), []);
  writeFileSync(join(folder, 'cache-flood'), '');
  assert.deepEqual(activeDrills(folder), ['cache-flood']);
});

test('the repository ships with every drill off', () => {
  assert.deepEqual(activeDrills(), []);
});
