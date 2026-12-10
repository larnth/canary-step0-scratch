// Records an order and tells the warehouse about it. The warehouse is another
// system and can be down. An order must still be recorded when it is, and the
// failure must be reported to the caller's log, not left to end the process.
export function recordOrder(orders, order, warehouse, log = console) {
  orders.push({ ...order, recordedAt: Date.now() });
  const fail = (error) => {
    log.error(`warehouse not told about order ${order.id}: ${error?.message ?? error}`);
  };
  try {
    Promise.resolve(warehouse.send(order))
      .then(() => {
        log.info(`warehouse told about order ${order.id}`);
      })
      .catch(fail);
  } catch (error) {
    fail(error);
  }
  return { recorded: true };
}
