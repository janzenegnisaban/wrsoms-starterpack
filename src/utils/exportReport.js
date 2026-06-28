import { getExpectedCash } from './shiftOrders';
import { getPaymentsForPeriod } from './businessReports';

export function downloadCsv(filename, rows) {
  const csv = rows
    .map((row) =>
      row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')
    )
    .join('\n');

  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

export function formatReportDate(iso) {
  return new Date(iso).toLocaleString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

export function buildShiftReportRows(shift, orders = [], payments = []) {
  const shiftOrders = orders.filter((o) => o.shiftId === shift.id);
  const shiftPayments = payments.filter((p) => {
    if (p.shiftId === shift.id) return true;
    return shiftOrders.some((o) => o.id === p.orderId);
  });

  const expectedCash = getExpectedCash(shift);
  const cashSales = shift.cashSales ?? shift.totalSales ?? 0;
  const gcashSales = shift.gcashSales ?? 0;
  const closingCash = shift.closingCash ?? 0;
  const overShort = closingCash - expectedCash;

  const header = [
    ['Shift Report'],
    ['Shift ID', shift.id],
    ['Opened', formatReportDate(shift.openedAt)],
    ['Opened By', shift.openedBy],
    ['Closed', shift.closedAt ? formatReportDate(shift.closedAt) : 'Open'],
    ['Closed By', shift.closedBy ?? '—'],
    ['Starting Cash', shift.startingCash ?? 0],
    ['Total Sales', shift.totalSales ?? 0],
    ['Cash Sales', cashSales],
    ['GCash Sales', gcashSales],
    ['Order Count', shift.orderCount ?? 0],
    ['Drawer Opens', shift.drawerOpens ?? 0],
    ['Expected Cash', expectedCash],
    ['Closing Cash', closingCash || '—'],
    ['Over/Short', shift.closedAt ? overShort : '—'],
    [],
    ['Orders'],
    ['Order ID', 'Customer', 'Nickname', 'Type', 'Refills', 'Subtotal', 'Discount', 'Total', 'Payment Method', 'Received', 'Change', 'Status', 'Date']
  ];

  const orderRows = shiftOrders.map((o) => [
    o.id,
    o.customerName,
    o.customerNickname ?? '',
    o.type,
    o.gallonCountRefilled ?? '',
    o.subtotal ?? o.total,
    o.discountAmount ?? 0,
    o.total,
    o.paymentMethod ?? 'cash',
    o.amountTendered ?? '',
    o.changeDue ?? '',
    o.status,
    formatReportDate(o.createdAt)
  ]);

  const paymentHeader = [[], ['Payments'], ['Payment ID', 'Order', 'Customer', 'Amount', 'Method', 'Receipt ref', 'Date']];
  const paymentRows = shiftPayments.map((p) => [
    p.id,
    p.orderId ?? '',
    p.customerName,
    p.amount,
    p.method,
    p.gcashReference ?? '',
    formatReportDate(p.createdAt)
  ]);

  return [...header, ...orderRows, ...paymentHeader, ...paymentRows];
}

export function downloadShiftReport(shift, orders, payments) {
  const date = new Date(shift.openedAt).toISOString().slice(0, 10);
  downloadCsv(`shift-report-${shift.id}-${date}.csv`, buildShiftReportRows(shift, orders, payments));
}

function orderExportRow(o) {
  return [
    o.id,
    o.customerName,
    o.type,
    o.paymentMethod ?? 'cash',
    o.gcashReference ?? '',
    o.subtotal ?? o.total,
    o.discountAmount ?? 0,
    o.total,
    o.status,
    formatReportDate(o.createdAt)
  ];
}

const ORDER_COLUMNS = [
  'Order ID',
  'Customer',
  'Type',
  'Payment Method',
  'Receipt ref',
  'Subtotal',
  'Discount',
  'Total',
  'Status',
  'Date'
];

function summaryRows(reportData, label, metric) {
  const m = reportData[metric];
  return [
    [label],
    ['Brand', ''],
    ['Generated', formatReportDate(new Date().toISOString())],
    [],
    ['Summary'],
    ['Metric', 'Value'],
    ['Orders', m.count],
    ['Revenue', m.total],
    ['Discounts Given', m.discountTotal ?? 0],
    ['Cash Collected', m.cashTotal ?? 0],
    ['GCash Collected', m.gcashTotal ?? 0],
    ['Growth vs prior period', `${m.growthPct ?? 0}%`],
    []
  ];
}

export function buildDailyReportRows(reportData, orders, payments, brandName) {
  const periodOrders = reportData.periodOrders.today;
  const periodPayments = getPaymentsForPeriod(payments, 'today');
  const { cashTotal, gcashTotal } = reportData.daily;

  return [
    ['Daily Sales Report'],
    ['Brand', brandName],
    ['Date', new Date().toISOString().slice(0, 10)],
    [],
    ['Summary'],
    ['Metric', 'Value'],
    ['Orders Today', reportData.daily.count],
    ['Revenue Today', reportData.daily.total],
    ['Discounts Given', reportData.daily.discountTotal ?? 0],
    ['Cash Collected', cashTotal],
    ['GCash Collected', gcashTotal],
    ['Growth vs yesterday', `${reportData.daily.growthPct ?? 0}%`],
    [],
    ['Today Orders'],
    ORDER_COLUMNS,
    ...periodOrders.map(orderExportRow),
    [],
    ['Today Payments'],
    ['Payment ID', 'Order', 'Customer', 'Amount', 'Method', 'Receipt ref', 'Date'],
    ...periodPayments.map((p) => [
      p.id,
      p.orderId ?? '',
      p.customerName,
      p.amount,
      p.method,
      p.gcashReference ?? '',
      formatReportDate(p.createdAt)
    ])
  ];
}

export function buildWeeklyReportRows(reportData, orders, payments, brandName) {
  const periodOrders = reportData.periodOrders.week;
  const periodPayments = getPaymentsForPeriod(payments, 'week');

  return [
    ...summaryRows(reportData, 'Weekly Sales Report', 'weekly').map((row, i) =>
      i === 1 ? ['Brand', brandName] : row
    ),
    ['Period', 'Last 7 days'],
    [],
    ['Orders'],
    ORDER_COLUMNS,
    ...periodOrders.map(orderExportRow),
    [],
    ['Payments'],
    ['Payment ID', 'Order', 'Customer', 'Amount', 'Method', 'Receipt ref', 'Date'],
    ...periodPayments.map((p) => [
      p.id,
      p.orderId ?? '',
      p.customerName,
      p.amount,
      p.method,
      p.gcashReference ?? '',
      formatReportDate(p.createdAt)
    ])
  ];
}

export function buildMonthlyReportRows(reportData, orders, payments, brandName) {
  const periodOrders = reportData.periodOrders.month;
  const periodPayments = getPaymentsForPeriod(payments, 'month');

  return [
    ...summaryRows(reportData, 'Monthly Sales Report', 'monthly').map((row, i) =>
      i === 1 ? ['Brand', brandName] : row
    ),
    ['Period', 'Last 30 days'],
    [],
    ['Orders'],
    ORDER_COLUMNS,
    ...periodOrders.map(orderExportRow),
    [],
    ['Payments'],
    ['Payment ID', 'Order', 'Customer', 'Amount', 'Method', 'Receipt ref', 'Date'],
    ...periodPayments.map((p) => [
      p.id,
      p.orderId ?? '',
      p.customerName,
      p.amount,
      p.method,
      p.gcashReference ?? '',
      formatReportDate(p.createdAt)
    ])
  ];
}

export function buildOrderSummaryReportRows(reportData, orders, brandName) {
  const s = reportData.orderSummary;
  const salesOrders = orders.filter((o) => o.status !== 'cancelled');

  return [
    ['Order Summary Report'],
    ['Brand', brandName],
    ['Generated', formatReportDate(new Date().toISOString())],
    [],
    ['Status Counts'],
    ['Status', 'Count'],
    ['Pending', s.pending],
    ['Processing', s.processing],
    ['Delivered', s.delivered],
    ['Cancelled', s.cancelled],
    [],
    ['Channel Counts'],
    ['Type', 'Count'],
    ['Walk-in', s.walkIn],
    ['Delivery', s.delivery],
    ['Pickup', s.pickup],
    ['Total active orders', s.totalOrders],
    [],
    ['All Orders'],
    ORDER_COLUMNS,
    ...salesOrders.map(orderExportRow)
  ];
}

export function downloadDailyReport(reportData, orders, payments, brandName) {
  const date = new Date().toISOString().slice(0, 10);
  downloadCsv(
    `daily-report-${date}.csv`,
    buildDailyReportRows(reportData, orders, payments, brandName)
  );
}

export function downloadWeeklyReport(reportData, orders, payments, brandName) {
  const date = new Date().toISOString().slice(0, 10);
  downloadCsv(
    `weekly-report-${date}.csv`,
    buildWeeklyReportRows(reportData, orders, payments, brandName)
  );
}

export function downloadMonthlyReport(reportData, orders, payments, brandName) {
  const date = new Date().toISOString().slice(0, 10);
  downloadCsv(
    `monthly-report-${date}.csv`,
    buildMonthlyReportRows(reportData, orders, payments, brandName)
  );
}

export function downloadOrderSummaryReport(reportData, orders, brandName) {
  const date = new Date().toISOString().slice(0, 10);
  downloadCsv(
    `order-summary-${date}.csv`,
    buildOrderSummaryReportRows(reportData, orders, brandName)
  );
}
