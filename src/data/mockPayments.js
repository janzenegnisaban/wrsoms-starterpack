export const INITIAL_PAYMENTS = [
  {
    id: 'PAY-501',
    orderId: 'ORD-1084',
    customerName: 'Ana Reyes',
    amount: 90,
    method: 'gcash',
    recordedBy: 'Maria Reyes',
    createdAt: '2026-06-17T11:05:00'
  },
  {
    id: 'PAY-500',
    orderId: 'ORD-1083',
    customerName: 'Green Café',
    amount: 160,
    method: 'credit',
    recordedBy: 'System Admin',
    createdAt: '2026-06-16T16:25:00'
  },
  {
    id: 'PAY-499',
    orderId: 'ORD-1082',
    customerName: 'Walk-in Customer',
    amount: 40,
    method: 'cash',
    recordedBy: 'Maria Reyes',
    createdAt: '2026-06-16T10:20:00'
  },
  {
    id: 'PAY-498',
    orderId: 'ORD-1081',
    customerName: 'Maria Santos',
    amount: 120,
    method: 'cash',
    recordedBy: 'Maria Reyes',
    createdAt: '2026-06-15T09:30:00'
  },
  {
    id: 'PAY-497',
    orderId: 'ORD-1080',
    customerName: 'Juan Dela Cruz',
    amount: 350,
    method: 'gcash',
    recordedBy: 'System Admin',
    createdAt: '2026-06-14T14:00:00'
  }
];

export function createPaymentId() {
  return `PAY-${String(Date.now()).slice(-4)}`;
}
