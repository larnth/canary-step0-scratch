'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createCache } = require('../src/cache');

test('returns what was stored', () => {
  const cache = createCache({ maxEntries: 3 });
  cache.set('tea', 250);
  assert.equal(cache.get('tea'), 250);
  assert.equal(cache.get('coffee'), undefined);
  assert.equal(cache.size, 1);
});
