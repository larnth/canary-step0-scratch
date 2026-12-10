import assert from "node:assert/strict";
import { test } from "node:test";
import { stockResponse } from "../src/app.js";
import { availableStock } from "../src/stock.js";

test("reserving inventory removes it from available stock", () => {
  assert.equal(availableStock(5, 3), 2);
  assert.equal(availableStock(3, 3), 0);
  assert.equal(availableStock(5, 0), 5);
});

test("the stock endpoint reports current availability for the lab fixture", () => {
  assert.deepEqual(stockResponse("GET", "/stock"), {
    status: 200, body: { stock: 5, reserved: 3, available: 2 }
  });
});

test("health is good when the reservation calculation agrees with the known result", () => {
  assert.deepEqual(stockResponse("GET", "/healthz"), { status: 200, body: { status: "ok" } });
});

test("health fails when the running calculation disagrees with the known result", () => {
  const faultyCalculation = (stock, reserved) => stock + reserved;
  assert.deepEqual(stockResponse("GET", "/healthz", faultyCalculation), {
    status: 503, body: { status: "unhealthy", expectedAvailable: 2, available: 8 }
  });
});

test("unknown routes return 404 and writes to the stock endpoint return 405", () => {
  assert.equal(stockResponse("GET", "/other").status, 404);
  const write = stockResponse("POST", "/stock");
  assert.equal(write.status, 405);
  assert.equal(write.headers.allow, "GET");
});
