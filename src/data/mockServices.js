export const SERVICE_CATEGORIES = [
  { id: 'all', label: 'All Services' },
  { id: 'refill', label: 'Refills' },
  { id: 'jug', label: 'New Jugs' },
  { id: 'bottle', label: 'Bottles' },
  { id: 'addon', label: 'Add-ons' }
];

export const ORDER_TYPES = [
  { id: 'walk_in', label: 'Walk-in', icon: 'store' },
  { id: 'delivery', label: 'Delivery', icon: 'truck' },
  { id: 'pickup', label: 'Refill Pickup', icon: 'jug' }
];

export const PAYMENT_METHODS = [
  { id: 'cash', label: 'Cash' },
  { id: 'gcash', label: 'GCash' },
  { id: 'credit', label: 'Credit' }
];

export const MOCK_SERVICES = [
  { id: 'SVC-001', name: '5-Gal Refill', shortcut: 'R5', price: 40, unit: 'gal', category: 'refill', color: '#1e88e5' },
  { id: 'SVC-007', name: '5-Gal Refill (Bulk)', shortcut: 'R5B', price: 35, unit: 'gal', category: 'refill', color: '#1565c0' },
  { id: 'SVC-002', name: 'New 5-Gal Jug', shortcut: 'N5', price: 350, unit: 'pc', category: 'jug', color: '#00897b' },
  { id: 'SVC-006', name: 'Jug Deposit', shortcut: 'DEP', price: 100, unit: 'pc', category: 'jug', color: '#00695c' },
  { id: 'SVC-003', name: '1-Gal Bottle', shortcut: 'B1', price: 35, unit: 'pc', category: 'bottle', color: '#43a047' },
  { id: 'SVC-004', name: '3× 1-Gal Bottles', shortcut: 'B3', price: 90, unit: 'set', category: 'bottle', color: '#2e7d32' },
  { id: 'SVC-005', name: 'Delivery Fee', shortcut: 'DEL', price: 50, unit: 'trip', category: 'addon', color: '#fb8c00' },
  { id: 'SVC-008', name: 'Sanitizer Add-on', shortcut: 'SAN', price: 15, unit: 'pc', category: 'addon', color: '#f4511e' }
];

export const DEFAULT_REFILL_SERVICE = MOCK_SERVICES.find((s) => s.id === 'SVC-001');
export const DEFAULT_REFILL_PRICE = DEFAULT_REFILL_SERVICE?.price ?? 40;

export const REFILL_LINE_ID = 'customer-refill';

export const MOCK_CUSTOMERS = [
  { id: 'CUST-001', name: 'Maria Santos', nickname: 'Mare', phone: '0917-123-4567' },
  { id: 'CUST-002', name: 'Juan Dela Cruz', nickname: 'Jun-Jun', phone: '0918-234-5678' },
  { id: 'CUST-003', name: 'Green Café', nickname: 'Green Cafe', phone: '0927-345-6789' },
  { id: 'CUST-004', name: 'Barangay Hall', nickname: 'Brgy Hall', phone: '02-8123-4567' },
  { id: 'CUST-005', name: 'Ana Reyes', nickname: 'Ana R', phone: '0919-456-7890' }
];

export const WALK_IN_CUSTOMER = {
  id: 'walk-in',
  name: 'Walk-in Customer',
  phone: ''
};

export function findServiceByQuery(query, services = MOCK_SERVICES) {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  return services.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.shortcut.toLowerCase() === q ||
      s.id.toLowerCase().includes(q)
  );
}

export function findServiceByShortcut(shortcut, services = MOCK_SERVICES) {
  const q = shortcut.trim().toUpperCase();
  return services.find((s) => s.shortcut.toUpperCase() === q) ?? null;
}

export function findCustomersByQuery(query) {
  const q = query.trim().toLowerCase();
  if (!q) return MOCK_CUSTOMERS.slice(0, 5);

  return MOCK_CUSTOMERS.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      (c.nickname ?? '').toLowerCase().includes(q) ||
      c.phone.includes(q)
  );
}

export function filterServicesByCategory(categoryId, services = MOCK_SERVICES) {
  if (!categoryId || categoryId === 'all') return services;
  return services.filter((s) => s.category === categoryId);
}

export function normalizeServicePrice(value, fallback = 0) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return fallback;
  return Math.round(parsed * 100) / 100;
}

export function mergeCatalogServices(stored) {
  const byId = new Map((Array.isArray(stored) ? stored : []).map((item) => [item.id, item]));
  return MOCK_SERVICES.map((seed) => {
    const existing = byId.get(seed.id);
    if (!existing) return { ...seed };
    return {
      ...seed,
      ...existing,
      id: seed.id,
      name: existing.name?.trim() || seed.name,
      shortcut: existing.shortcut?.trim() || seed.shortcut,
      unit: existing.unit?.trim() || seed.unit,
      category: seed.category,
      color: seed.color,
      price: normalizeServicePrice(existing.price, seed.price)
    };
  });
}

export function computeOrderTotals(items) {
  const itemCount = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.qty * item.price, 0);
  return { itemCount, subtotal, total: subtotal };
}
