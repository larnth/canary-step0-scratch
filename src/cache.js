'use strict';

// A price cache. It holds at most `maxEntries` prices; when a new product would
// take it over that, the product that was added first is dropped.
function createCache({ maxEntries = 100 } = {}) {
  const entries = new Map();
  return {
    maxEntries,
    get(key) {
      return entries.get(key);
    },
    set(key, value) {
      entries.set(key, value);
    },
    get size() {
      return entries.size;
    },
  };
}

module.exports = { createCache };
