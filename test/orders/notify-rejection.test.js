import test from 'node:test';
import assert from 'node:assert/strict';
import { recordOrder } from '../../src/orders/notify.js';

test('a failed warehouse send is logged, not left unhandled', async () => {
  const unhandled = [];
  const onUnhandled = (e) => unhandled.push(e);
  const saved = process.listeners('unhandledRejection');
  process.removeAllListeners('unhandledRejection');
  process.on('unhandledRejection', onUnhandled);
  try {
    const orders = [];
    const errors = [];
    const log = { info() {}, error: (l) => errors.push(l) };
    const warehouse = { send: () => Promise.reject(new Error('warehouse unreachable')) };
    assert.deepEqual(recordOrder(orders, { id: 'a1' }, warehouse, log), { recorded: true });
    await new Promise((r) => setTimeout(r, 20));
    assert.equal(orders.length, 1);
    assert.deepEqual(unhandled, []);
    assert.equal(errors.length, 1);
  } finally {
    process.removeListener('unhandledRejection', onUnhandled);
    for (const l of saved) process.on('unhandledRejection', l);
  }
});
