export const ORDER_STATUSES = [
  { id: 'pending', label: 'Pending', color: 'warning' },
  { id: 'processing', label: 'Processing', color: 'info' },
  { id: 'delivered', label: 'Delivered', color: 'success' },
  { id: 'cancelled', label: 'Cancelled', color: 'danger' }
];

export function createOrderId() {
  return `ORD-${String(Date.now()).slice(-4)}`;
}

export function getStatusMeta(statusId) {
  return ORDER_STATUSES.find((s) => s.id === statusId) ?? ORDER_STATUSES[0];
}
