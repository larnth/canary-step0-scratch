import test from 'node:test';
import assert from 'node:assert/strict';
import { recordOrder } from '../../src/orders/notify.js';

test('records an order and tells the warehouse', async () => {
  const orders = [];
  const told = [];
  const lines = [];
  const warehouse = { send: async (order) => { told.push(order.id); } };
  const log = { info: (line) => lines.push(line), error: (line) => lines.push(line) };
  assert.deepEqual(recordOrder(orders, { id: 'a1' }, warehouse, log), { recorded: true });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(orders.length, 1);
  assert.deepEqual(told, ['a1']);
  assert.deepEqual(lines, ['warehouse told about order a1']);
});
