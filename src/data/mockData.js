/** Static inventory alerts — not derived from orders (no stock module yet). */
export const MOCK_LOW_STOCK_ALERTS = [
  { item: '5-Gallon Empty Jugs', current: 8, minimum: 20, unit: 'pcs', status: 'critical' },
  { item: '1-Gallon Bottles', current: 15, minimum: 30, unit: 'pcs', status: 'low' },
  { item: 'Bottle Caps (5-Gal)', current: 45, minimum: 100, unit: 'pcs', status: 'low' },
  { item: 'Sanitizer Solution', current: 2, minimum: 5, unit: 'L', status: 'critical' },
  { item: 'Filter Cartridges', current: 3, minimum: 6, unit: 'pcs', status: 'low' }
];
