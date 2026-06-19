import { formatCurrencyDecimal } from '../utils/format';

export default function ReceiptModal({ receipt, onClose, onPrint, onOpenDrawer }) {
  if (!receipt) return null;

  return (
    <div className="receipt-overlay" role="dialog" aria-modal="true" aria-label="Transaction receipt">
      <div className="receipt-modal">
        <header className="receipt-modal-head">
          <h2>Receipt</h2>
          <button type="button" className="receipt-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>

        <div className="receipt-paper" id="receipt-print-area">
          <div className="receipt-brand">
            <strong>{receipt.brandName}</strong>
            <span>{receipt.stationName}</span>
          </div>
          <p className="receipt-meta">{receipt.timestamp}</p>
          <dl className="receipt-details">
            <div><dt>Order</dt><dd>{receipt.orderId}</dd></div>
            <div><dt>Customer</dt><dd>{receipt.customerLabel}</dd></div>
            <div><dt>Type</dt><dd>{receipt.orderType}</dd></div>
            <div><dt>Staff</dt><dd>{receipt.staffName}</dd></div>
          </dl>

          <ul className="receipt-lines">
            {receipt.items.map((item, idx) => (
              <li key={idx}>
                <span>{item.qty}× {item.name}</span>
                <span>{formatCurrencyDecimal(item.qty * item.price)}</span>
              </li>
            ))}
          </ul>

          <div className="receipt-totals">
            <div className="receipt-total-row">
              <span>Total</span>
              <strong>{formatCurrencyDecimal(receipt.total)}</strong>
            </div>
            <div className="receipt-total-row">
              <span>Received</span>
              <span>{formatCurrencyDecimal(receipt.amountTendered)}</span>
            </div>
            <div className="receipt-total-row receipt-change">
              <span>Change</span>
              <strong>{formatCurrencyDecimal(Math.max(0, receipt.changeDue))}</strong>
            </div>
          </div>

          <p className="receipt-thanks">Thank you — please come again!</p>
        </div>

        <div className="receipt-actions">
          <button type="button" className="mod-btn" onClick={onOpenDrawer}>
            Open Drawer
          </button>
          <button type="button" className="mod-btn mod-btn-primary" onClick={onPrint}>
            Print Receipt
          </button>
          <button type="button" className="mod-btn" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
