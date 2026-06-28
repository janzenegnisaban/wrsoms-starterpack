import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatReportDate } from './exportReport';
import { getExpectedCash } from './shiftOrders';

function formatMoney(amount, symbol = '₱') {
  const n = Number(amount) || 0;
  return `${symbol}${n.toFixed(2)}`;
}

function formatItems(items = []) {
  if (!items.length) return '—';
  return items.map((i) => `${i.qty ?? 1}× ${i.name}`).join(', ');
}

function getShiftOrders(shift, orders = []) {
  return orders
    .filter((o) => o.shiftId === shift.id)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}

function getShiftPayments(shift, shiftOrders, payments = []) {
  const orderIds = new Set(shiftOrders.map((o) => o.id));
  return payments
    .filter((p) => p.shiftId === shift.id || orderIds.has(p.orderId))
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}

function orderTypeLabel(type) {
  if (type === 'walk_in') return 'Walk-in';
  if (type === 'delivery') return 'Delivery';
  if (type === 'pickup') return 'Pickup';
  return type ?? '—';
}

export function downloadShiftPdf(shift, orders = [], payments = [], brand = {}) {
  const brandName = brand.brandName ?? 'POS';
  const stationName = brand.stationName ?? '';
  const symbol = brand.currencySymbol ?? '₱';

  const shiftOrders = getShiftOrders(shift, orders);
  const shiftPayments = getShiftPayments(shift, shiftOrders, payments);
  const expectedCash = getExpectedCash(shift);
  const cashSales = shift.cashSales ?? shift.totalSales ?? 0;
  const gcashSales = shift.gcashSales ?? 0;
  const closingCash = shift.closingCash ?? 0;
  const overShort = shift.closedAt ? closingCash - expectedCash : null;

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 16;

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('End of Shift Report', pageWidth / 2, y, { align: 'center' });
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
  doc.text(`Generated ${formatReportDate(new Date().toISOString())}`, pageWidth / 2, y, {
    align: 'center'
  });
  doc.setTextColor(0);
  y += 10;

  autoTable(doc, {
    startY: y,
    theme: 'plain',
    styles: { fontSize: 9, cellPadding: 1.5 },
    body: [
      ['Shift ID', shift.id],
      ['Opened', formatReportDate(shift.openedAt)],
      ['Opened By', shift.openedBy ?? '—'],
      ['Closed', shift.closedAt ? formatReportDate(shift.closedAt) : 'Open'],
      ['Closed By', shift.closedBy ?? '—'],
      ['Starting Cash', formatMoney(shift.startingCash, symbol)],
      ['Total Sales', formatMoney(shift.totalSales, symbol)],
      ['Cash Sales', formatMoney(cashSales, symbol)],
      ['GCash Sales', formatMoney(gcashSales, symbol)],
      ['Orders', String(shift.orderCount ?? shiftOrders.length)],
      ['Drawer Opens', String(shift.drawerOpens ?? 0)],
      ['Expected in Drawer', formatMoney(expectedCash, symbol)],
      ['Closing Cash Count', shift.closedAt ? formatMoney(closingCash, symbol) : '—'],
      [
        'Over / Short',
        overShort !== null
          ? `${overShort >= 0 ? '+' : ''}${formatMoney(overShort, symbol)}`
          : '—'
      ]
    ],
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 52 },
      1: { cellWidth: 'auto' }
    }
  });

  y = doc.lastAutoTable.finalY + 8;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Transactions', 14, y);
  y += 4;

  if (shiftOrders.length === 0) {
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.text('No orders recorded for this shift.', 14, y + 4);
  } else {
    autoTable(doc, {
      startY: y,
      head: [
        [
          '#',
          'Time',
          'Order',
          'Customer',
          'Items Ordered',
          'Total',
          'Payment',
          'Received',
          'Change',
          'Type'
        ]
      ],
      body: shiftOrders.map((o, idx) => {
        const tendered = o.amountTendered;
        const change = o.changeDue;
        const methodLabel = o.paymentMethod === 'gcash' ? 'GCash' : 'Cash';
        return [
          idx + 1,
          new Date(o.createdAt).toLocaleTimeString('en-PH', {
            hour: 'numeric',
            minute: '2-digit'
          }),
          o.id,
          o.customerNickname?.trim()
            ? `${o.customerName} (${o.customerNickname})`
            : o.customerName,
          formatItems(o.items),
          formatMoney(o.total, symbol),
          methodLabel,
          tendered != null && tendered > 0 ? formatMoney(tendered, symbol) : '—',
          change != null && change > 0 ? formatMoney(change, symbol) : '—',
          orderTypeLabel(o.type)
        ];
      }),
      styles: { fontSize: 7.5, cellPadding: 2, overflow: 'linebreak' },
      headStyles: { fillColor: [30, 136, 229], textColor: 255, fontStyle: 'bold' },
      columnStyles: {
        0: { cellWidth: 8 },
        1: { cellWidth: 16 },
        2: { cellWidth: 22 },
        3: { cellWidth: 28 },
        4: { cellWidth: 42 },
        5: { cellWidth: 18, halign: 'right' },
        6: { cellWidth: 18, halign: 'right' },
        7: { cellWidth: 16, halign: 'right' },
        8: { cellWidth: 18 }
      },
      margin: { left: 14, right: 14 }
    });

    y = doc.lastAutoTable.finalY + 8;
  }

  if (shiftPayments.length > 0) {
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Payment Records', 14, y);
    y += 4;

    autoTable(doc, {
      startY: y,
      head: [['Payment ID', 'Order', 'Customer', 'Amount', 'Method', 'Receipt ref', 'Recorded By', 'Time']],
      body: shiftPayments.map((p) => [
        p.id,
        p.orderId ?? '—',
        p.customerName,
        formatMoney(p.amount, symbol),
        p.method ?? 'cash',
        p.gcashReference ?? '—',
        p.recordedBy ?? '—',
        new Date(p.createdAt).toLocaleTimeString('en-PH', {
          hour: 'numeric',
          minute: '2-digit'
        })
      ]),
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [55, 71, 79], textColor: 255, fontStyle: 'bold' },
      margin: { left: 14, right: 14 }
    });
  }

  const date = new Date(shift.openedAt).toISOString().slice(0, 10);
  doc.save(`shift-report-${shift.id}-${date}.pdf`);
}
