import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatReportDate } from './exportReport';
import { getPaymentsForPeriod } from './businessReports';

function formatMoney(amount, symbol = '₱') {
  const n = Number(amount) || 0;
  return `${symbol}${n.toFixed(2)}`;
}

function orderTypeLabel(type) {
  if (type === 'walk_in') return 'Walk-in';
  if (type === 'delivery') return 'Delivery';
  if (type === 'pickup') return 'Pickup';
  return type ?? '—';
}

function createReportDoc(title, brand, periodLabel) {
  const brandName = brand.brandName ?? 'POS';
  const stationName = brand.stationName ?? '';
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 16;

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(title, pageWidth / 2, y, { align: 'center' });
  y += 7;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(brandName, pageWidth / 2, y, { align: 'center' });
  y += 5;
  if (stationName) {
    doc.text(stationName, pageWidth / 2, y, { align: 'center' });
    y += 5;
  }
  doc.setFontSize(9);
  doc.setTextColor(80);
  doc.text(`${periodLabel} · Generated ${formatReportDate(new Date().toISOString())}`, pageWidth / 2, y, {
    align: 'center'
  });
  doc.setTextColor(0);
  y += 10;

  return { doc, startY: y, symbol: brand.currencySymbol ?? '₱' };
}

function addSummaryTable(doc, startY, symbol, rows) {
  autoTable(doc, {
    startY,
    theme: 'plain',
    styles: { fontSize: 9, cellPadding: 1.5 },
    body: rows,
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 52 },
      1: { cellWidth: 'auto' }
    }
  });
  return doc.lastAutoTable.finalY + 8;
}

function addOrdersTable(doc, startY, symbol, orders) {
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Orders', 14, startY);
  startY += 4;

  if (!orders.length) {
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.text('No orders in this period.', 14, startY + 4);
    return startY + 12;
  }

  autoTable(doc, {
    startY,
    head: [['Order', 'Customer', 'Type', 'Payment', 'Subtotal', 'Discount', 'Total', 'Status']],
    body: orders.map((o) => [
      o.id,
      o.customerName,
      orderTypeLabel(o.type),
      o.paymentMethod ?? 'cash',
      formatMoney(o.subtotal ?? o.total, symbol),
      formatMoney(o.discountAmount ?? 0, symbol),
      formatMoney(o.total, symbol),
      o.status
    ]),
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [30, 136, 229], textColor: 255, fontStyle: 'bold' },
    margin: { left: 14, right: 14 }
  });

  return doc.lastAutoTable.finalY + 8;
}

function downloadSalesPdf({
  filename,
  title,
  periodLabel,
  reportData,
  orders,
  payments,
  brand,
  metricKey,
  periodKey
}) {
  const { doc, startY, symbol } = createReportDoc(title, brand, periodLabel);
  const metric = reportData[metricKey];
  const periodOrders = reportData.periodOrders[periodKey];
  const periodPayments = getPaymentsForPeriod(payments, periodKey);

  let y = addSummaryTable(doc, startY, symbol, [
    ['Orders', String(metric.count)],
    ['Revenue', formatMoney(metric.total, symbol)],
    ['Discounts Given', formatMoney(metric.discountTotal ?? 0, symbol)],
    ['Cash Collected', formatMoney(metric.cashTotal ?? 0, symbol)],
    ['GCash Collected', formatMoney(metric.gcashTotal ?? 0, symbol)],
    ['Growth', `${metric.growthPct ?? 0}%`]
  ]);

  y = addOrdersTable(doc, y, symbol, periodOrders);

  if (periodPayments.length > 0) {
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Payments', 14, y);
    y += 4;

    autoTable(doc, {
      startY: y,
      head: [['Payment', 'Order', 'Customer', 'Amount', 'Method']],
      body: periodPayments.map((p) => [
        p.id,
        p.orderId ?? '—',
        p.customerName,
        formatMoney(p.amount, symbol),
        p.method ?? 'cash'
      ]),
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [55, 71, 79], textColor: 255, fontStyle: 'bold' },
      margin: { left: 14, right: 14 }
    });
  }

  doc.save(filename);
}

export function downloadDailySalesPdf(reportData, orders, payments, brand) {
  const date = new Date().toISOString().slice(0, 10);
  downloadSalesPdf({
    filename: `daily-report-${date}.pdf`,
    title: 'Daily Sales Report',
    periodLabel: `Today (${date})`,
    reportData,
    orders,
    payments,
    brand,
    metricKey: 'daily',
    periodKey: 'today'
  });
}

export function downloadWeeklySalesPdf(reportData, orders, payments, brand) {
  const date = new Date().toISOString().slice(0, 10);
  downloadSalesPdf({
    filename: `weekly-report-${date}.pdf`,
    title: 'Weekly Sales Report',
    periodLabel: 'Last 7 days',
    reportData,
    orders,
    payments,
    brand,
    metricKey: 'weekly',
    periodKey: 'week'
  });
}

export function downloadMonthlySalesPdf(reportData, orders, payments, brand) {
  const date = new Date().toISOString().slice(0, 10);
  downloadSalesPdf({
    filename: `monthly-report-${date}.pdf`,
    title: 'Monthly Sales Report',
    periodLabel: 'Last 30 days',
    reportData,
    orders,
    payments,
    brand,
    metricKey: 'monthly',
    periodKey: 'month'
  });
}

export function downloadOrderSummaryPdf(reportData, orders, brand) {
  const date = new Date().toISOString().slice(0, 10);
  const { doc, startY, symbol } = createReportDoc('Order Summary Report', brand, 'All time');
  const s = reportData.orderSummary;
  const salesOrders = orders.filter((o) => o.status !== 'cancelled');

  let y = addSummaryTable(doc, startY, symbol, [
    ['Pending', String(s.pending)],
    ['Processing', String(s.processing)],
    ['Delivered', String(s.delivered)],
    ['Cancelled', String(s.cancelled)],
    ['Walk-in', String(s.walkIn)],
    ['Delivery', String(s.delivery)],
    ['Pickup', String(s.pickup)],
    ['Total active', String(s.totalOrders)]
  ]);

  addOrdersTable(doc, y, symbol, salesOrders);
  doc.save(`order-summary-${date}.pdf`);
}
