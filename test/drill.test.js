'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { activeDrills } = require('../src/drill');

test('no drill runs unless its control file exists', () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'drill-'));
  assert.deepEqual(activeDrills(folder), []);
  fs.writeFileSync(path.join(folder, 'cache-flood'), '');
  assert.deepEqual(activeDrills(folder), ['cache-flood']);
});

test('the repository ships with every drill off', () => {
  assert.deepEqual(activeDrills(), []);
});
