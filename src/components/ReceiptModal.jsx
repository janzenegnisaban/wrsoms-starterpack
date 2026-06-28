import { formatCurrencyDecimal } from '../utils/format';
import { formatDiscountLabel } from '../utils/orderDiscount';

export default function ReceiptModal({ receipt, onClose, onPrint, onOpenDrawer }) {
  if (!receipt) return null;

  const isGcash = receipt.paymentMethod === 'gcash';
  const hasDiscount = (receipt.discountAmount ?? 0) > 0;
  const discountLabel = formatDiscountLabel(
    receipt.discountType,
    receipt.discountValue,
    receipt.discountAmount
  );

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
            {(hasDiscount || receipt.subtotal != null) && (
              <div className="receipt-total-row">
                <span>Subtotal</span>
                <span>{formatCurrencyDecimal(receipt.subtotal ?? receipt.total)}</span>
              </div>
            )}
            {hasDiscount && (
              <div className="receipt-total-row receipt-discount">
                <span>Discount{discountLabel ? ` (${discountLabel})` : ''}</span>
                <span>-{formatCurrencyDecimal(receipt.discountAmount)}</span>
              </div>
            )}
            <div className="receipt-total-row">
              <span>Total</span>
              <strong>{formatCurrencyDecimal(receipt.total)}</strong>
            </div>
            {isGcash ? (
              <>
                <div className="receipt-total-row">
                  <span>Paid via</span>
                  <strong>GCash</strong>
                </div>
                <div className="receipt-total-row">
                  <span>GCash receipt ref</span>
                  <strong>{receipt.gcashReference}</strong>
                </div>
              </>
            ) : (
              <>
                <div className="receipt-total-row">
                  <span>Received</span>
                  <span>{formatCurrencyDecimal(receipt.amountTendered ?? 0)}</span>
                </div>
                <div className="receipt-total-row receipt-change">
                  <span>Change</span>
                  <strong>{formatCurrencyDecimal(Math.max(0, receipt.changeDue ?? 0))}</strong>
                </div>
              </>
            )}
          </div>

          <p className="receipt-thanks">Thank you — please come again!</p>
        </div>

        <div className="receipt-actions">
          {onOpenDrawer && (
            <button type="button" className="mod-btn" onClick={onOpenDrawer}>
              Open Drawer
            </button>
          )}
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
