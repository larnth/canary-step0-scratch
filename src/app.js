import { availableStock } from "./stock.js";

const stock = 5;
const reserved = 3;
const expectedAvailable = 2;

export function stockResponse(method, path, calculate = availableStock) {
  if (method !== "GET") {
    return { status: 405, headers: { allow: "GET" }, body: { error: "method not allowed" } };
  }

  if (path === "/stock") {
    return { status: 200, body: { stock, reserved, available: calculate(stock, reserved) } };
  }

  if (path === "/healthz") {
    const available = calculate(stock, reserved);
    if (available !== expectedAvailable) {
      return { status: 503, body: { status: "unhealthy", expectedAvailable, available } };
    }
    return { status: 200, body: { status: "ok" } };
  }

  return { status: 404, body: { error: "not found" } };
}
