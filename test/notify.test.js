'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { recordOrder } = require('../src/notify');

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
