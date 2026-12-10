import test from 'node:test';
import assert from 'node:assert/strict';
import { createCache } from '../../src/orders/cache.js';

test('returns what was stored', () => {
  const cache = createCache({ maxEntries: 3 });
  cache.set('tea', 250);
  assert.equal(cache.get('tea'), 250);
  assert.equal(cache.get('coffee'), undefined);
  assert.equal(cache.size, 1);
});
