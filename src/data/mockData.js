export const MOCK_DASHBOARD = {
  kpis: {
    todaysSales: {
      value: 18450.0,
      trend: 12.5,
      trendDirection: 'up',
      subtitle: 'vs yesterday (₱16,400)'
    },
    totalOrdersToday: {
      value: 87,
      trend: 8.3,
      trendDirection: 'up',
      subtitle: '42 refill · 45 new jug'
    },
    pendingOrders: {
      value: 6,
      trend: -2,
      trendDirection: 'down',
      subtitle: '2 urgent · 4 standard'
    },
    activeCustomers: {
      value: 34,
      trend: 5.1,
      trendDirection: 'up',
      subtitle: '12 new this week'
    }
  },

  pendingOrders: [
    { id: 'ORD-1087', customer: 'Maria Santos', items: '2× 5-Gal Refill', amount: 80, time: '12 min ago', priority: 'urgent' },
    { id: 'ORD-1086', customer: 'Juan Dela Cruz', items: '1× New 5-Gal Jug', amount: 350, time: '28 min ago', priority: 'standard' },
    { id: 'ORD-1085', customer: 'Barangay Hall', items: '5× 5-Gal Refill', amount: 200, time: '45 min ago', priority: 'urgent' },
    { id: 'ORD-1084', customer: 'Ana Reyes', items: '3× 1-Gal Bottles', amount: 90, time: '1 hr ago', priority: 'standard' },
    { id: 'ORD-1083', customer: 'Green Café', items: '4× 5-Gal Refill', amount: 160, time: '1.5 hr ago', priority: 'standard' },
    { id: 'ORD-1082', customer: 'Pedro Lim', items: '1× 5-Gal Refill', amount: 40, time: '2 hr ago', priority: 'standard' }
  ],

  lowStockAlerts: [
    { item: '5-Gallon Empty Jugs', current: 8, minimum: 20, unit: 'pcs', status: 'critical' },
    { item: '1-Gallon Bottles', current: 15, minimum: 30, unit: 'pcs', status: 'low' },
    { item: 'Bottle Caps (5-Gal)', current: 45, minimum: 100, unit: 'pcs', status: 'low' },
    { item: 'Sanitizer Solution', current: 2, minimum: 5, unit: 'L', status: 'critical' },
    { item: 'Filter Cartridges', current: 3, minimum: 6, unit: 'pcs', status: 'low' }
  ],

  activeCustomers: [
    { name: 'Maria Santos', orders: 3, lastOrder: 'Today', totalSpent: 1240 },
    { name: 'Green Café', orders: 2, lastOrder: 'Today', totalSpent: 3200 },
    { name: 'Barangay Hall', orders: 1, lastOrder: 'Today', totalSpent: 200 },
    { name: 'Ana Reyes', orders: 2, lastOrder: 'Today', totalSpent: 580 },
    { name: 'Juan Dela Cruz', orders: 1, lastOrder: 'Today', totalSpent: 350 },
    { name: 'Sari-Sari Store #12', orders: 4, lastOrder: 'Yesterday', totalSpent: 2100 },
    { name: 'Pedro Lim', orders: 1, lastOrder: 'Today', totalSpent: 40 }
  ],

  businessOverview: {
    gallonsSold: 156,
    avgOrderValue: 212.07,
    refillRate: 68,
    deliveryOrders: 12,
    walkInOrders: 75,
    topProduct: '5-Gal Refill',
    peakHour: '10:00 AM'
  },

  hourlySales: [
    { hour: '6AM', amount: 420 },
    { hour: '7AM', amount: 890 },
    { hour: '8AM', amount: 1450 },
    { hour: '9AM', amount: 2100 },
    { hour: '10AM', amount: 2850 },
    { hour: '11AM', amount: 2400 },
    { hour: '12PM', amount: 1980 },
    { hour: '1PM', amount: 1650 },
    { hour: '2PM', amount: 1420 },
    { hour: '3PM', amount: 1180 },
    { hour: '4PM', amount: 980 },
    { hour: '5PM', amount: 530 }
  ]
};

export function getInitialDashboardData() {
  return structuredClone(MOCK_DASHBOARD);
}
