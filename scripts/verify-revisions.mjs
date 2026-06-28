/**
 * Validates core logic from today's revisions (sales, orders, customers).
 * Run: node scripts/verify-revisions.mjs
 */

function applyOrderDiscount(subtotal, { type, value }) {
  const base = Math.max(0, Number(subtotal) || 0);
  let discountAmount = 0;
  if (type === 'fixed') {
    discountAmount = Math.min(Math.max(0, Number(value) || 0), base);
  } else if (type === 'percent') {
    const pct = Math.min(100, Math.max(0, Number(value) || 0));
    discountAmount = Math.min(Math.round((base * pct) / 100 * 100) / 100, base);
  }
  return { subtotal: base, discountAmount, total: Math.round((base - discountAmount) * 100) / 100 };
}

function matchesQueue(order, queue) {
  if (queue === 'all') return true;
  if (queue === 'waiting') {
    return order.type === 'walk_in' && (order.status === 'pending' || order.status === 'processing');
  }
  if (queue === 'delivery') {
    return order.type === 'delivery' && order.status !== 'delivered' && order.status !== 'cancelled';
  }
  if (queue === 'pickup') {
    return order.type === 'pickup' && order.status !== 'delivered' && order.status !== 'cancelled';
  }
  if (queue === 'history') {
    return order.status === 'delivered' || order.status === 'cancelled';
  }
  return true;
}

function deliveryValid(orderType, isRegistered, address) {
  return orderType !== 'delivery' || (isRegistered && Boolean(address?.trim()));
}

function searchCustomers(customers, query) {
  const q = query.trim().toLowerCase();
  if (!q) return customers;
  return customers.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      (c.nickname ?? '').toLowerCase().includes(q) ||
      c.phone.includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.address.toLowerCase().includes(q)
  );
}

let passed = 0;
let failed = 0;

function assert(cond, msg) {
  if (cond) {
    passed += 1;
    console.log(`PASS: ${msg}`);
  } else {
    failed += 1;
    console.error(`FAIL: ${msg}`);
  }
}

// Sales / discounts
assert(applyOrderDiscount(200, { type: 'fixed', value: 25 }).total === 175, 'fixed discount');
assert(applyOrderDiscount(200, { type: 'percent', value: 10 }).total === 180, 'percent discount');
assert(applyOrderDiscount(50, { type: 'fixed', value: 999 }).total === 0, 'discount capped at subtotal');

// Orders queues
let o = { type: 'walk_in', status: 'pending' };
assert(matchesQueue(o, 'waiting'), 'walk-in pending in waiting');
o = { type: 'walk_in', status: 'delivered' };
assert(matchesQueue(o, 'history'), 'delivered in history');
assert(!matchesQueue(o, 'waiting'), 'delivered not in waiting');

// Delivery validation
assert(!deliveryValid('delivery', false, 'addr'), 'delivery needs registered customer');
assert(deliveryValid('delivery', true, '123 St'), 'delivery with address ok');

// Customers search
const customers = [
  { name: 'Maria', nickname: 'Mare', phone: '0917', email: 'm@x.com', address: 'Manila' }
];
assert(searchCustomers(customers, 'mare').length === 1, 'search nickname');
assert(searchCustomers(customers, 'manila').length === 1, 'search address');

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
