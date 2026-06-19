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
    const order = shiftOrders.find((o) => o.id === p.orderId);
    return order || shiftOrders.some((o) => o.customerName === p.customerName);
  });

  const expectedCash = (shift.startingCash ?? 0) + (shift.totalSales ?? 0);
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
    ['Order Count', shift.orderCount ?? 0],
    ['Drawer Opens', shift.drawerOpens ?? 0],
    ['Expected Cash', expectedCash],
    ['Closing Cash', closingCash || '—'],
    ['Over/Short', shift.closedAt ? overShort : '—'],
    [],
    ['Orders'],
    ['Order ID', 'Customer', 'Nickname', 'Type', 'Refills', 'Total', 'Received', 'Change', 'Status', 'Date']
  ];

  const orderRows = shiftOrders.map((o) => [
    o.id,
    o.customerName,
    o.customerNickname ?? '',
    o.type,
    o.gallonCountRefilled ?? '',
    o.total,
    o.amountTendered ?? '',
    o.changeDue ?? '',
    o.status,
    formatReportDate(o.createdAt)
  ]);

  const paymentHeader = [[], ['Payments'], ['Payment ID', 'Order', 'Customer', 'Amount', 'Method', 'Date']];
  const paymentRows = shiftPayments.map((p) => [
    p.id,
    p.orderId ?? '',
    p.customerName,
    p.amount,
    p.method,
    formatReportDate(p.createdAt)
  ]);

  return [...header, ...orderRows, ...paymentHeader, ...paymentRows];
}

export function downloadShiftReport(shift, orders, payments) {
  const date = new Date(shift.openedAt).toISOString().slice(0, 10);
  downloadCsv(`shift-report-${shift.id}-${date}.csv`, buildShiftReportRows(shift, orders, payments));
}

export function buildDailyReportRows(reportData, orders, brandName) {
  const today = new Date().toISOString().slice(0, 10);
  const todayOrders = orders.filter((o) => o.createdAt.startsWith(today));

  return [
    ['Daily Sales Report'],
    ['Brand', brandName],
    ['Date', today],
    [],
    ['Summary'],
    ['Metric', 'Value'],
    ['Orders Today', reportData.daily.count],
    ['Revenue Today', reportData.daily.total],
    ['Weekly Orders', reportData.weekly.count],
    ['Weekly Revenue', reportData.weekly.total],
    [],
    ['Today Orders'],
    ['Order ID', 'Customer', 'Type', 'Total', 'Status'],
    ...todayOrders.map((o) => [o.id, o.customerName, o.type, o.total, o.status])
  ];
}

export function downloadDailyReport(reportData, orders, brandName) {
  const date = new Date().toISOString().slice(0, 10);
  downloadCsv(`daily-report-${date}.csv`, buildDailyReportRows(reportData, orders, brandName));
}
