import { MOCK_LOW_STOCK_ALERTS } from '../data/mockData';

function isActiveOrder(order) {
  return order.status !== 'cancelled';
}

function isPendingFulfillment(order) {
  return order.status === 'pending' || order.status === 'processing';
}

function belongsToShift(order, shift) {
  if (!shift?.id) return false;
  return order.shiftId === shift.id;
}

function formatRelativeTime(iso) {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (diffMs < 0) return 'Just now';
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs > 1 ? 's' : ''} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
}

function formatItemsSummary(items = []) {
  if (!items.length) return '—';
  return items.map((i) => `${i.qty ?? 1}× ${i.name}`).join(', ');
}

function trendMeta(current, previous) {
  if (previous === 0 && current === 0) {
    return { trend: 0, trendDirection: 'up', subtitle: 'Same as previous shift' };
  }
  if (previous === 0) {
    return { trend: 100, trendDirection: 'up', subtitle: 'Up from previous shift' };
  }
  const change = ((current - previous) / previous) * 100;
  const rounded = Math.round(Math.abs(change) * 10) / 10;
  return {
    trend: rounded,
    trendDirection: change >= 0 ? 'up' : 'down',
    subtitle: change >= 0 ? 'Up vs previous shift' : 'Down vs previous shift'
  };
}

function isRefillOrder(order) {
  if ((order.gallonCountRefilled ?? 0) > 0) return true;
  return (order.items ?? []).some((i) => /refill/i.test(i.name ?? ''));
}

function isNewJugOrder(order) {
  return (order.items ?? []).some(
    (i) => /jug|bottle/i.test(i.name ?? '') && !/refill/i.test(i.name ?? '')
  );
}

function countGallons(order) {
  if (order.gallonCountRefilled > 0) return order.gallonCountRefilled;
  return (order.items ?? []).reduce((sum, item) => {
    if (/refill|gal|gallon|jug|bottle/i.test(item.name ?? '')) {
      return sum + (item.qty ?? 1);
    }
    return sum;
  }, 0);
}

function formatPeakHour(hour24) {
  if (hour24 === 0) return '12:00 AM';
  if (hour24 === 12) return '12:00 PM';
  if (hour24 < 12) return `${hour24}:00 AM`;
  return `${hour24 - 12}:00 PM`;
}

function formatHourLabel(hour24) {
  if (hour24 === 0) return '12AM';
  if (hour24 === 12) return '12PM';
  if (hour24 < 12) return `${hour24}AM`;
  return `${hour24 - 12}PM`;
}

function buildHourlySales(shiftOrders, shiftOpenedAt) {
  const openHour = shiftOpenedAt ? new Date(shiftOpenedAt).getHours() : 6;
  const nowHour = new Date().getHours();
  const startHour = Math.min(openHour, nowHour);
  const endHour = Math.max(openHour, nowHour, 17);
  const buckets = [];

  for (let h = startHour; h <= endHour; h += 1) {
    buckets.push({ hour24: h, hour: formatHourLabel(h), amount: 0 });
  }

  shiftOrders.forEach((order) => {
    const hour = new Date(order.createdAt).getHours();
    const bucket = buckets.find((b) => b.hour24 === hour);
    if (bucket) bucket.amount += order.total ?? 0;
  });

  return buckets.map(({ hour, amount }) => ({ hour, amount }));
}

function findTopProduct(orders) {
  const counts = new Map();
  orders.forEach((order) => {
    (order.items ?? []).forEach((item) => {
      const key = item.name ?? 'Unknown';
      counts.set(key, (counts.get(key) ?? 0) + (item.qty ?? 1));
    });
  });
  if (counts.size === 0) return '—';
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
}

function orderPriority(order) {
  if (order.type === 'delivery') return 'urgent';
  const ageMs = Date.now() - new Date(order.createdAt).getTime();
  if (ageMs > 45 * 60 * 1000) return 'urgent';
  return 'standard';
}

function buildActiveCustomers(shiftOrders) {
  const byCustomer = new Map();

  shiftOrders.forEach((order) => {
    const key = order.customerId ?? order.customerName;
    const existing = byCustomer.get(key) ?? {
      name: order.customerName,
      orders: 0,
      lastOrder: 'This shift',
      totalSpent: 0
    };
    existing.orders += 1;
    existing.totalSpent += order.total ?? 0;
    byCustomer.set(key, existing);
  });

  return [...byCustomer.values()]
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, 8);
}

function formatCurrencySubtitle(amount) {
  return `₱${amount.toLocaleString('en-PH', { maximumFractionDigits: 0 })}`;
}

export function buildDashboardData(orders = [], { currentShift = null, previousShift = null } = {}) {
  const activeOrders = orders.filter(isActiveOrder);
  const shiftOrders = currentShift
    ? activeOrders.filter((o) => belongsToShift(o, currentShift))
    : [];
  const prevShiftOrders = previousShift
    ? activeOrders.filter((o) => belongsToShift(o, previousShift))
    : [];

  const shiftSales = shiftOrders.reduce((s, o) => s + (o.total ?? 0), 0);
  const prevShiftSales = prevShiftOrders.reduce((s, o) => s + (o.total ?? 0), 0);
  const salesTrend = trendMeta(shiftSales, prevShiftSales);

  const shiftCount = shiftOrders.length;
  const prevShiftCount = prevShiftOrders.length;
  const ordersTrend = trendMeta(shiftCount, prevShiftCount);

  const pendingList = shiftOrders
    .filter(isPendingFulfillment)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((order) => ({
      id: order.id,
      customer: order.customerNickname?.trim()
        ? `${order.customerNickname} (${order.customerName})`
        : order.customerName,
      items: formatItemsSummary(order.items),
      amount: order.total ?? 0,
      time: formatRelativeTime(order.createdAt),
      priority: orderPriority(order)
    }));

  const pendingCount = pendingList.length;
  const urgentPending = pendingList.filter((o) => o.priority === 'urgent').length;
  const prevPending = prevShiftOrders.filter(isPendingFulfillment).length;
  const pendingTrend = trendMeta(pendingCount, prevPending);

  const activeCustomerCount = new Set(
    shiftOrders.map((o) => o.customerId ?? o.customerName)
  ).size;
  const prevActive = new Set(
    prevShiftOrders.map((o) => o.customerId ?? o.customerName)
  ).size;
  const customersTrend = trendMeta(activeCustomerCount, prevActive.size);

  const refillCount = shiftOrders.filter(isRefillOrder).length;
  const newJugCount = shiftOrders.filter(isNewJugOrder).length;
  const gallonsSold = shiftOrders.reduce((s, o) => s + countGallons(o), 0);
  const avgOrderValue = shiftCount > 0 ? shiftSales / shiftCount : 0;
  const refillRate = shiftCount > 0 ? Math.round((refillCount / shiftCount) * 100) : 0;

  const hourlySales = buildHourlySales(shiftOrders, currentShift?.openedAt);
  const peakBucket = hourlySales.reduce(
    (best, entry) => (entry.amount > best.amount ? entry : best),
    { hour24: null, amount: 0 }
  );
  const peakHour =
    peakBucket.amount > 0 && peakBucket.hour24 != null
      ? formatPeakHour(peakBucket.hour24)
      : '—';

  const shiftLabel = currentShift?.id ?? 'No shift';

  return {
    shiftLabel,
    kpis: {
      todaysSales: {
        value: shiftSales,
        trend: salesTrend.trend,
        trendDirection: salesTrend.trendDirection,
        subtitle:
          prevShiftSales > 0
            ? `vs previous shift (${formatCurrencySubtitle(prevShiftSales)})`
            : shiftSales > 0
              ? 'First sales this shift'
              : 'No sales yet this shift'
      },
      totalOrdersToday: {
        value: shiftCount,
        trend: ordersTrend.trend,
        trendDirection: ordersTrend.trendDirection,
        subtitle:
          shiftCount > 0
            ? `${refillCount} refill · ${newJugCount} new jug`
            : 'No orders yet this shift'
      },
      pendingOrders: {
        value: pendingCount,
        trend: pendingTrend.trend,
        trendDirection: pendingTrend.trendDirection,
        subtitle:
          pendingCount > 0
            ? `${urgentPending} urgent · ${pendingCount - urgentPending} standard`
            : 'Queue is clear'
      },
      activeCustomers: {
        value: activeCustomerCount,
        trend: customersTrend.trend,
        trendDirection: customersTrend.trendDirection,
        subtitle:
          activeCustomerCount > 0
            ? `${activeCustomerCount} unique this shift`
            : 'No customer activity this shift'
      }
    },
    pendingOrders: pendingList,
    lowStockAlerts: MOCK_LOW_STOCK_ALERTS,
    activeCustomers: buildActiveCustomers(shiftOrders),
    businessOverview: {
      gallonsSold,
      avgOrderValue,
      refillRate,
      deliveryOrders: shiftOrders.filter((o) => o.type === 'delivery').length,
      walkInOrders: shiftOrders.filter((o) => o.type === 'walk_in').length,
      topProduct: findTopProduct(shiftOrders),
      peakHour
    },
    hourlySales
  };
}
