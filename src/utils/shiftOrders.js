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
