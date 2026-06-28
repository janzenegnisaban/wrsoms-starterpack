import { useState } from 'react';
import { useShift } from '../context/ShiftContext';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrencyDecimal } from '../utils/format';
import { downloadDailyReport } from '../utils/exportReport';
import { getExpectedCash } from '../utils/shiftOrders';
import { WHITE_LABEL_CONFIG } from '../config/whiteLabel';

export default function ShiftPanel() {
  const {
    currentShift,
    shiftHistory,
    isShiftOpen,
    closeShiftAndDownloadReport,
    kickDrawer,
    downloadClosedShiftReport
  } = useShift();
  const { orders, payments, reportData } = useAppData();
  const { logActivity } = useAuth();
  const [closingCash, setClosingCash] = useState('');
  const [message, setMessage] = useState(null);

  function handleCloseShift() {
    const result = closeShiftAndDownloadReport(Number(closingCash), orders, payments);
    if (!result.ok) {
      setMessage(result.error);
      return;
    }
    setClosingCash('');
    setMessage(`Shift ${result.shift.id} closed. PDF report downloaded.`);
  }

  function handleDownloadDaily() {
    downloadDailyReport(reportData, orders, payments, WHITE_LABEL_CONFIG.brandName);
    logActivity('Downloaded daily sales report');
    setMessage('Daily CSV report downloaded.');
  }

  const expectedCash = isShiftOpen ? getExpectedCash(currentShift) : 0;
  const cashSales = isShiftOpen ? (currentShift.cashSales ?? currentShift.totalSales ?? 0) : 0;
  const gcashSales = isShiftOpen ? (currentShift.gcashSales ?? 0) : 0;

  return (
    <section className="mod-section mod-shift-panel">
      <div className="mod-shift-head">
        <div>
          <h2 className="mod-section-title">Shift &amp; Cash Drawer</h2>
          <p className="mod-section-desc">
            Shifts start at login with your starting cash count. You can also close a shift from
            Reports, or log out to end the shift and download the PDF automatically.
          </p>
        </div>
        {isShiftOpen && (
          <span className="mod-shift-badge mod-shift-badge--open">Shift open</span>
        )}
      </div>

      {message && <p className="mod-shift-msg">{message}</p>}

      {isShiftOpen ? (
        <div className="mod-shift-open">
          <div className="mod-shift-stats">
            <div><span>Shift ID</span><strong>{currentShift.id}</strong></div>
            <div><span>Opened by</span><strong>{currentShift.openedBy}</strong></div>
            <div><span>Orders</span><strong>{currentShift.orderCount ?? 0}</strong></div>
            <div><span>Sales</span><strong>{formatCurrencyDecimal(currentShift.totalSales ?? 0)}</strong></div>
            <div><span>Cash sales</span><strong>{formatCurrencyDecimal(cashSales)}</strong></div>
            <div><span>GCash sales</span><strong>{formatCurrencyDecimal(gcashSales)}</strong></div>
            <div><span>Starting cash</span><strong>{formatCurrencyDecimal(currentShift.startingCash ?? 0)}</strong></div>
            <div><span>Expected in drawer</span><strong>{formatCurrencyDecimal(expectedCash)}</strong></div>
            <div><span>Drawer opens</span><strong>{currentShift.drawerOpens ?? 0}</strong></div>
          </div>

          <div className="mod-shift-actions">
            <button type="button" className="mod-btn mod-btn-primary" onClick={() => kickDrawer('manual')}>
              Open Drawer
            </button>
            <button type="button" className="mod-btn" onClick={handleDownloadDaily}>
              Download Daily CSV
            </button>
          </div>

          <div className="mod-shift-close-form">
            <label className="mod-field">
              <span>Closing cash count</span>
              <input
                type="number"
                className="aura-input"
                min="0"
                step="0.01"
                placeholder={String(expectedCash)}
                value={closingCash}
                onChange={(e) => setClosingCash(e.target.value)}
              />
            </label>
            <button type="button" className="mod-btn mod-btn-danger" onClick={handleCloseShift}>
              Close Shift &amp; Download PDF
            </button>
          </div>
        </div>
      ) : (
        <div className="mod-shift-closed">
          <p className="mod-section-desc">
            No active shift. Sign in and enter starting drawer cash to begin, or close a shift above
            if you just finished one.
          </p>
          <div className="mod-shift-actions">
            <button type="button" className="mod-btn" onClick={handleDownloadDaily}>
              Download Daily CSV
            </button>
          </div>
        </div>
      )}

      {shiftHistory.length > 0 && (
        <div className="mod-shift-history">
          <h3 className="mod-shift-history-title">Past shifts</h3>
          <ul className="mod-shift-history-list">
            {shiftHistory.slice(0, 5).map((s) => (
              <li key={s.id}>
                <div>
                  <strong>{s.id}</strong>
                  <span className="mod-table-sub">
                    {new Date(s.openedAt).toLocaleDateString('en-PH')} · {s.orderCount} orders · {formatCurrencyDecimal(s.totalSales)}
                  </span>
                </div>
                <button
                  type="button"
                  className="mod-btn mod-btn-sm"
                  onClick={() => downloadClosedShiftReport(s, orders, payments)}
                >
                  PDF
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
