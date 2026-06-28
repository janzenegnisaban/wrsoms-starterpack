import { useState, useEffect } from 'react';
import { useShift } from '../context/ShiftContext';
import { formatCurrencyDecimal } from '../utils/format';
import { getExpectedCash } from '../utils/shiftOrders';

export default function EndShiftLogoutModal({ open, error, onCancel, onConfirm }) {
  const { currentShift } = useShift();
  const [closingCash, setClosingCash] = useState('');

  const expectedCash = currentShift ? getExpectedCash(currentShift) : 0;

  useEffect(() => {
    if (open) {
      setClosingCash(String(expectedCash));
    }
  }, [open, expectedCash]);

  if (!open) return null;

  function handleSubmit(e) {
    e.preventDefault();
    onConfirm(closingCash);
  }

  const hasOrders = (currentShift?.orderCount ?? 0) > 0;

  return (
    <div className="end-shift-overlay" role="dialog" aria-modal="true" aria-label="End shift and log out">
      <div className="end-shift-modal">
        <header className="end-shift-head">
          <h2>End Shift &amp; Log Out</h2>
          <button type="button" className="end-shift-close" onClick={onCancel} aria-label="Cancel">
            ×
          </button>
        </header>

        <form className="end-shift-form" onSubmit={handleSubmit}>
          <p className="end-shift-desc">
            Logging out closes your shift and downloads a PDF report with all transactions
            {hasOrders ? ' from this session' : ' (empty if no sales were recorded)'}.
          </p>

          {currentShift && (
            <div className="end-shift-stats">
              <div><span>Shift</span><strong>{currentShift.id}</strong></div>
              <div><span>Orders</span><strong>{currentShift.orderCount ?? 0}</strong></div>
              <div><span>Sales</span><strong>{formatCurrencyDecimal(currentShift.totalSales ?? 0)}</strong></div>
              <div><span>Expected in drawer</span><strong>{formatCurrencyDecimal(expectedCash)}</strong></div>
            </div>
          )}

          <label className="mod-field">
            <span>Closing cash count</span>
            <input
              type="number"
              className="aura-input"
              min="0"
              step="0.01"
              value={closingCash}
              onChange={(e) => setClosingCash(e.target.value)}
              autoFocus
              required
            />
          </label>

          {error && <p className="end-shift-error">{error}</p>}

          <div className="end-shift-actions">
            <button type="button" className="mod-btn" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="mod-btn mod-btn-danger">
              End Shift, Download PDF &amp; Log Out
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
