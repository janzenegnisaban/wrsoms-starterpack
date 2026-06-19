export const ORDER_STATUSES = [
  { id: 'pending', label: 'Pending', color: 'warning' },
  { id: 'processing', label: 'Processing', color: 'info' },
  { id: 'delivered', label: 'Delivered', color: 'success' },
  { id: 'cancelled', label: 'Cancelled', color: 'danger' }
];

export const INITIAL_ORDERS = [
  {
    id: 'ORD-1087',
    customerId: 'CUST-001',
    customerName: 'Maria Santos',
    customerNickname: 'Mare',
    type: 'delivery',
    status: 'pending',
    items: [{ name: '2× 5-Gal Refill', qty: 2, price: 40 }],
    total: 80,
    paymentMethod: 'cash',
    createdAt: '2026-06-17T14:30:00',
    address: '123 Rizal St, Brgy. San Jose, Manila'
  },
  {
    id: 'ORD-1086',
    customerId: 'CUST-002',
    customerName: 'Juan Dela Cruz',
    customerNickname: 'Jun-Jun',
    type: 'walk_in',
    status: 'processing',
    items: [{ name: '1× New 5-Gal Jug', qty: 1, price: 350 }],
    total: 350,
    paymentMethod: 'gcash',
    createdAt: '2026-06-17T13:45:00',
    address: ''
  },
  {
    id: 'ORD-1085',
    customerId: 'CUST-004',
    customerName: 'Barangay Hall',
    customerNickname: 'Brgy Hall',
    type: 'delivery',
    status: 'pending',
    items: [{ name: '5× 5-Gal Refill', qty: 5, price: 40 }],
    total: 200,
    paymentMethod: 'credit',
    createdAt: '2026-06-17T12:00:00',
    address: 'Barangay Hall Compound, Pasig'
  },
  {
    id: 'ORD-1084',
    customerId: 'CUST-005',
    customerName: 'Ana Reyes',
    customerNickname: 'Ana R',
    type: 'pickup',
    status: 'delivered',
    items: [{ name: '3× 1-Gal Bottles', qty: 3, price: 30 }],
    total: 90,
    paymentMethod: 'gcash',
    createdAt: '2026-06-17T11:00:00',
    address: ''
  },
  {
    id: 'ORD-1083',
    customerId: 'CUST-003',
    customerName: 'Green Café',
    customerNickname: 'Green Cafe',
    type: 'delivery',
    status: 'delivered',
    items: [{ name: '4× 5-Gal Refill', qty: 4, price: 40 }],
    total: 160,
    paymentMethod: 'credit',
    createdAt: '2026-06-16T16:20:00',
    address: 'Unit 2, Commercial Bldg, Makati'
  },
  {
    id: 'ORD-1082',
    customerId: 'walk-in',
    customerName: 'Walk-in Customer',
    customerNickname: '',
    type: 'walk_in',
    status: 'cancelled',
    items: [{ name: '1× 5-Gal Refill', qty: 1, price: 40 }],
    total: 40,
    paymentMethod: 'cash',
    createdAt: '2026-06-16T10:15:00',
    address: ''
  }
];

export function createOrderId() {
  return `ORD-${String(Date.now()).slice(-4)}`;
}

export function getStatusMeta(statusId) {
  return ORDER_STATUSES.find((s) => s.id === statusId) ?? ORDER_STATUSES[0];
}
