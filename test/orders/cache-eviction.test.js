import test from 'node:test';
import assert from 'node:assert/strict';
import { createCache } from '../../src/orders/cache.js';

test('cache evicts the first-added key at maxEntries', () => {
  const cache = createCache({ maxEntries: 3 });
  for (const k of ['a', 'b', 'c', 'd']) cache.set(k, 1);
  assert.equal(cache.size, 3);
  assert.equal(cache.get('a'), undefined);
  assert.equal(cache.get('d'), 1);
});
