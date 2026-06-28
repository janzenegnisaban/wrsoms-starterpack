function isSalesOrder(order) {
  return order.status !== 'cancelled';
}

function sumOrders(list) {
  return list.reduce((s, o) => s + (o.total ?? 0), 0);
}

function growthPct(current, previous) {
  if (previous === 0 && current === 0) return 0;
  if (previous === 0) return 100;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

function formatDayLabel(date) {
  return date.toLocaleDateString('en-PH', { weekday: 'short' });
}

function formatShortDate(date) {
  return date.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
}

function formatHourLabel(hour24) {
  if (hour24 === 0) return '12AM';
  if (hour24 === 12) return '12PM';
  if (hour24 < 12) return `${hour24}AM`;
  return `${hour24 - 12}PM`;
}

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function filterOrdersInRange(orders, startIso, endIso) {
  return orders.filter(
    (o) => isSalesOrder(o) && o.createdAt >= startIso && o.createdAt < endIso
  );
}

function filterPaymentsInRange(payments, startIso, endIso) {
  return payments.filter((p) => p.createdAt >= startIso && p.createdAt < endIso);
}

function paymentTotals(payments) {
  const cash = payments
    .filter((p) => p.method === 'cash')
    .reduce((s, p) => s + (p.amount ?? 0), 0);
  const gcash = payments
    .filter((p) => p.method === 'gcash')
    .reduce((s, p) => s + (p.amount ?? 0), 0);
  return { cashTotal: cash, gcashTotal: gcash };
}

function periodMetrics(orders, payments, startIso, endIso) {
  const periodOrders = filterOrdersInRange(orders, startIso, endIso);
  const periodPayments = filterPaymentsInRange(payments, startIso, endIso);
  const { cashTotal, gcashTotal } = paymentTotals(periodPayments);
  const discountTotal = periodOrders.reduce((s, o) => s + (o.discountAmount ?? 0), 0);
  return {
    count: periodOrders.length,
    total: sumOrders(periodOrders),
    discountTotal,
    orders: periodOrders,
    cashTotal,
    gcashTotal
  };
}

export function buildDailyRevenueTrend(orders, days = 7) {
  const salesOrders = orders.filter(isSalesOrder);
  const buckets = [];

  for (let i = days - 1; i >= 0; i -= 1) {
    const day = startOfDay(new Date());
    day.setDate(day.getDate() - i);
    const next = new Date(day);
    next.setDate(next.getDate() + 1);
    const startIso = day.toISOString();
    const endIso = next.toISOString();
    const dayOrders = salesOrders.filter(
      (o) => o.createdAt >= startIso && o.createdAt < endIso
    );
    buckets.push({
      label: i === 0 ? 'Today' : formatDayLabel(day),
      sublabel: formatShortDate(day),
      amount: sumOrders(dayOrders)
    });
  }

  return buckets;
}

export function buildWeeklyRevenueTrend(orders, weeks = 4) {
  const salesOrders = orders.filter(isSalesOrder);
  const buckets = [];

  for (let i = weeks - 1; i >= 0; i -= 1) {
    const end = startOfDay(new Date());
    end.setDate(end.getDate() - i * 7);
    const start = new Date(end);
    start.setDate(start.getDate() - 7);
    const startIso = start.toISOString();
    const endIso = end.toISOString();
    const weekOrders = salesOrders.filter(
      (o) => o.createdAt >= startIso && o.createdAt < endIso
    );
    buckets.push({
      label: i === 0 ? 'This wk' : `Wk -${i}`,
      sublabel: formatShortDate(start),
      amount: sumOrders(weekOrders)
    });
  }

  return buckets;
}

export function buildHourlySalesToday(orders) {
  const today = new Date().toISOString().slice(0, 10);
  const todayOrders = orders.filter(
    (o) => isSalesOrder(o) && o.createdAt.startsWith(today)
  );
  const startHour = 6;
  const endHour = Math.max(new Date().getHours(), 17);
  const buckets = [];

  for (let h = startHour; h <= endHour; h += 1) {
    buckets.push({ hour24: h, hour: formatHourLabel(h), amount: 0 });
  }

  todayOrders.forEach((order) => {
    const hour = new Date(order.createdAt).getHours();
    const bucket = buckets.find((b) => b.hour24 === hour);
    if (bucket) bucket.amount += order.total ?? 0;
  });

  return buckets.map(({ hour, amount }) => ({ label: hour, amount }));
}

function buildStatusBreakdown(orders) {
  const salesOrders = orders.filter(isSalesOrder);
  return [
    { label: 'Pending', value: salesOrders.filter((o) => o.status === 'pending').length, color: '#ffb74d' },
    { label: 'Processing', value: salesOrders.filter((o) => o.status === 'processing').length, color: '#64b5f6' },
    { label: 'Delivered', value: salesOrders.filter((o) => o.status === 'delivered').length, color: '#81c784' },
    { label: 'Cancelled', value: orders.filter((o) => o.status === 'cancelled').length, color: '#e57373' }
  ];
}

function buildChannelMix(orders) {
  const salesOrders = orders.filter(isSalesOrder);
  return [
    { label: 'Walk-in', value: salesOrders.filter((o) => o.type === 'walk_in').length, color: '#5c6bc0' },
    { label: 'Delivery', value: salesOrders.filter((o) => o.type === 'delivery').length, color: '#26a69a' },
    { label: 'Pickup', value: salesOrders.filter((o) => o.type === 'pickup').length, color: '#ab47bc' }
  ];
}

function buildPaymentMix(payments) {
  const { cashTotal, gcashTotal } = paymentTotals(payments);
  return [
    { label: 'Cash', value: cashTotal, color: '#43a047' },
    { label: 'GCash', value: gcashTotal, color: '#1e88e5' }
  ];
}

export function buildBusinessReportMetrics(orders = [], payments = []) {
  const now = new Date();
  const todayStart = startOfDay(now).toISOString();
  const tomorrow = new Date(startOfDay(now));
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowIso = tomorrow.toISOString();

  const weekStart = new Date(now - 7 * 86400000).toISOString();
  const prevWeekStart = new Date(now - 14 * 86400000).toISOString();

  const monthStart = new Date(now - 30 * 86400000).toISOString();
  const prevMonthStart = new Date(now - 60 * 86400000).toISOString();

  const yesterdayStart = new Date(startOfDay(now));
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);
  const yesterdayIso = yesterdayStart.toISOString();

  const daily = periodMetrics(orders, payments, todayStart, tomorrowIso);
  const yesterday = periodMetrics(orders, payments, yesterdayIso, todayStart);
  const weekly = periodMetrics(orders, payments, weekStart, tomorrowIso);
  const prevWeekly = periodMetrics(orders, payments, prevWeekStart, weekStart);
  const monthly = periodMetrics(orders, payments, monthStart, tomorrowIso);
  const prevMonthly = periodMetrics(orders, payments, prevMonthStart, monthStart);

  const salesOrders = orders.filter(isSalesOrder);

  return {
    daily: { ...daily, growthPct: growthPct(daily.total, yesterday.total) },
    weekly: { ...weekly, growthPct: growthPct(weekly.total, prevWeekly.total) },
    monthly: { ...monthly, growthPct: growthPct(monthly.total, prevMonthly.total) },
    orderSummary: {
      pending: salesOrders.filter((o) => o.status === 'pending').length,
      processing: salesOrders.filter((o) => o.status === 'processing').length,
      delivered: salesOrders.filter((o) => o.status === 'delivered').length,
      cancelled: orders.filter((o) => o.status === 'cancelled').length,
      walkIn: salesOrders.filter((o) => o.type === 'walk_in').length,
      delivery: salesOrders.filter((o) => o.type === 'delivery').length,
      pickup: salesOrders.filter((o) => o.type === 'pickup').length,
      totalOrders: salesOrders.length,
      cashRevenue: paymentTotals(payments).cashTotal,
      gcashRevenue: paymentTotals(payments).gcashTotal
    },
    charts: {
      revenueTrend: buildDailyRevenueTrend(orders, 7),
      weeklyTrend: buildWeeklyRevenueTrend(orders, 4),
      hourlyToday: buildHourlySalesToday(orders),
      statusBreakdown: buildStatusBreakdown(orders),
      paymentMix: buildPaymentMix(payments),
      channelMix: buildChannelMix(orders)
    },
    periodOrders: {
      today: daily.orders,
      week: weekly.orders,
      month: monthly.orders
    }
  };
}

export function getOrdersForPeriod(reportData, period) {
  if (period === 'today') return reportData.periodOrders.today;
  if (period === 'month') return reportData.periodOrders.month;
  return reportData.periodOrders.week;
}

export function getPaymentsForPeriod(payments, period) {
  const now = new Date();
  const tomorrow = new Date(startOfDay(now));
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowIso = tomorrow.toISOString();

  if (period === 'today') {
    const todayStart = startOfDay(now).toISOString();
    return filterPaymentsInRange(payments, todayStart, tomorrowIso);
  }
  if (period === 'month') {
    const monthStart = new Date(now - 30 * 86400000).toISOString();
    return filterPaymentsInRange(payments, monthStart, tomorrowIso);
  }
  const weekStart = new Date(now - 7 * 86400000).toISOString();
  return filterPaymentsInRange(payments, weekStart, tomorrowIso);
}
