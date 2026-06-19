export async function openCashDrawer(reason = 'manual') {
  if (window.posAPI?.openDrawer) {
    try {
      await window.posAPI.openDrawer(reason);
      return { ok: true, source: 'electron' };
    } catch {
      return { ok: false, source: 'electron' };
    }
  }
  return { ok: true, source: 'simulated', reason };
}

export async function printReceiptHtml(html) {
  if (window.posAPI?.printReceipt) {
    try {
      await window.posAPI.printReceipt(html);
      return { ok: true, source: 'electron' };
    } catch {
      /* fall through to browser print */
    }
  }

  const printWindow = window.open('', '_blank', 'width=320,height=640');
  if (!printWindow) return { ok: false };

  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
  printWindow.close();
  return { ok: true, source: 'browser' };
}

export function buildReceiptHtml(receipt, brand) {
  const lines = receipt.items
    .map(
      (item) =>
        `<tr><td>${item.qty}× ${item.name}</td><td style="text-align:right">${brand.currencySymbol}${(item.qty * item.price).toFixed(2)}</td></tr>`
    )
    .join('');

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Receipt ${receipt.orderId}</title>
<style>
  body { font-family: 'Courier New', monospace; font-size: 12px; width: 280px; margin: 0 auto; padding: 12px; color: #111; }
  h1 { font-size: 14px; text-align: center; margin: 0 0 4px; }
  .sub { text-align: center; font-size: 11px; margin-bottom: 12px; }
  table { width: 100%; border-collapse: collapse; }
  td { padding: 4px 0; vertical-align: top; }
  .divider { border-top: 1px dashed #333; margin: 8px 0; }
  .total-row td { font-weight: bold; font-size: 14px; padding-top: 8px; }
  .meta { font-size: 11px; line-height: 1.5; }
  .thanks { text-align: center; margin-top: 12px; font-size: 11px; }
</style></head><body>
  <h1>${brand.brandName}</h1>
  <div class="sub">${brand.stationName}<br>${receipt.timestamp}</div>
  <div class="meta">
    Order: <strong>${receipt.orderId}</strong><br>
    Customer: ${receipt.customerLabel}<br>
    Type: ${receipt.orderType}<br>
    Staff: ${receipt.staffName}
  </div>
  <div class="divider"></div>
  <table>${lines}</table>
  <div class="divider"></div>
  <table>
    <tr class="total-row"><td>TOTAL</td><td style="text-align:right">${brand.currencySymbol}${receipt.total.toFixed(2)}</td></tr>
    <tr><td>Received</td><td style="text-align:right">${brand.currencySymbol}${receipt.amountTendered.toFixed(2)}</td></tr>
    <tr><td>Change</td><td style="text-align:right">${brand.currencySymbol}${Math.max(0, receipt.changeDue).toFixed(2)}</td></tr>
  </table>
  <div class="thanks">Thank you — please come again!</div>
</body></html>`;
}
