export function getExpectedCash(shift) {
  if (!shift) return 0;
  const cashSales = shift.cashSales ?? shift.totalSales ?? 0;
  return (shift.startingCash ?? 0) + cashSales;
}

export function filterOrdersByShift(orders, shiftId) {
  if (!shiftId) return [];
  return orders.filter((order) => order.shiftId === shiftId);
}

export function filterPaymentsByShift(payments, orders, shiftId) {
  if (!shiftId) return [];
  const shiftOrderIds = new Set(
    filterOrdersByShift(orders, shiftId).map((order) => order.id)
  );
  return payments.filter(
    (payment) => payment.shiftId === shiftId || shiftOrderIds.has(payment.orderId)
  );
}
