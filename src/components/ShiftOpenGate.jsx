import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useShift } from '../context/ShiftContext';
import { WHITE_LABEL_CONFIG } from '../config/whiteLabel';
import { formatCurrencyDecimal } from '../utils/format';

export default function ShiftOpenGate({ children }) {
  const { user } = useAuth();
  const { currentShift, isShiftOpen, openShift } = useShift();
  const [startingCash, setStartingCash] = useState('500');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const shiftBelongsToUser =
    isShiftOpen &&
    (!currentShift?.openedByUserId || currentShift.openedByUserId === user?.id);

  if (shiftBelongsToUser) {
    return children;
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const cash = Number(startingCash);
    if (Number.isNaN(cash) || cash < 0) {
      setError('Enter a valid starting cash amount (0 or more).');
      setSubmitting(false);
      return;
    }

    const result = openShift(cash);
    if (!result.ok) {
      setError(result.error ?? 'Could not open shift.');
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
  }

  return (
    <div className="shift-gate-page">
      <div className="shift-gate-card">
        <div className="shift-gate-brand">
          <div className="aura-brand-mark">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
            </svg>
          </div>
          <h1>Open Cash Drawer</h1>
          <p>
            Welcome, <strong>{user?.name}</strong>. Count the cash in the drawer and enter the
            starting amount before using the POS.
          </p>
        </div>

        <form className="shift-gate-form" onSubmit={handleSubmit}>
          <label className="mod-field">
            <span>Starting cash in drawer</span>
            <input
              type="number"
              className="aura-input shift-gate-input"
              min="0"
              step="0.01"
              value={startingCash}
              onChange={(e) => setStartingCash(e.target.value)}
              autoFocus
              required
            />
          </label>
          <p className="shift-gate-hint">
            Preview: {formatCurrencyDecimal(Number(startingCash) || 0)}
          </p>
          {error && <p className="shift-gate-error">{error}</p>}
          <button
            type="submit"
            className="mod-btn mod-btn-primary shift-gate-submit"
            disabled={submitting}
          >
            {submitting ? 'Opening…' : 'Open Shift & Start POS'}
          </button>
        </form>

        <p className="shift-gate-foot">
          {WHITE_LABEL_CONFIG.brandName} · {WHITE_LABEL_CONFIG.stationName}
        </p>
      </div>
    </div>
  );
}
