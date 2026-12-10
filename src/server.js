'use strict';

const http = require('node:http');
const { profileResponse } = require('./profile');
const { recordOrder } = require('./notify');
const { createCache } = require('./cache');
const { activeDrills } = require('./drill');

const orders = [];
const prices = createCache({ maxEntries: 1000 });
const warehouse = {
  send(order) {
    if (activeDrills().includes('warehouse-down')) return Promise.reject(new Error('warehouse unreachable'));
    return Promise.resolve({ accepted: order.id });
  },
};

function handle(request) {
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname === '/health') return { status: 200, body: { ok: true, prices: prices.size, orders: orders.length } };
  if (url.pathname === '/profile') {
    const name = request.headers['x-user'];
    return profileResponse({ user: name ? { name } : undefined });
  }
  if (url.pathname === '/order') return { status: 200, body: recordOrder(orders, { id: url.searchParams.get('id') ?? 'none' }, warehouse) };
  if (url.pathname === '/price') {
    const product = url.searchParams.get('product') ?? 'none';
    if (prices.get(product) === undefined) prices.set(product, product.length * 100);
    return { status: 200, body: { product, cents: prices.get(product) } };
  }
  return { status: 404, body: { error: 'not found' } };
}

const server = http.createServer((request, response) => {
  const answer = handle(request);
  response.writeHead(answer.status, { 'content-type': 'application/json' });
  response.end(JSON.stringify(answer.body));
});

function runDrills() {
  const active = activeDrills();
  if (active.includes('no-user')) handle({ url: '/profile', headers: {} });
  if (active.includes('warehouse-down')) handle({ url: `/order?id=drill-${Date.now()}`, headers: {} });
  if (active.includes('cache-flood')) for (let i = 0; i < 5000; i += 1) handle({ url: `/price?product=drill-${Date.now()}-${i}`, headers: {} });
}

if (require.main === module) {
  server.listen(Number(process.env.PORT ?? 8080), () => console.log('toy-orders listening'));
  setInterval(runDrills, 5000);
}

module.exports = { handle };
