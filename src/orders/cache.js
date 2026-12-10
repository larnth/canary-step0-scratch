// A price cache. It holds at most `maxEntries` prices; when a new product would
// take it over that, the product that was added first is dropped.
export function createCache({ maxEntries = 100 } = {}) {
  const entries = new Map();
  return {
    maxEntries,
    get(key) {
      return entries.get(key);
    },
    set(key, value) {
      if (!entries.has(key) && entries.size >= maxEntries) {
        const oldest = entries.keys().next();
        if (!oldest.done) entries.delete(oldest.value);
      }
      entries.set(key, value);
    },
    get size() {
      return entries.size;
    },
  };
}
