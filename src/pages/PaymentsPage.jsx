import { useMemo, useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { useShift } from '../context/ShiftContext';
import { PAYMENT_METHODS } from '../data/mockServices';
import { filterOrdersByShift, filterPaymentsByShift } from '../utils/shiftOrders';
import { formatCurrencyDecimal } from '../utils/format';
import ModuleHeader from '../components/ModuleHeader';
import {
  GCASH_RECEIPT_REF_HINT,
  GCASH_RECEIPT_REF_LABEL,
  GCASH_RECEIPT_REF_PLACEHOLDER,
  isValidGcashReference,
  normalizeGcashReference
} from '../utils/gcashReference';

function formatDate(iso) {
  return new Date(iso).toLocaleString('en-PH', {
    month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit'
  });
}

export default function PaymentsPage() {
  const { payments, orders, completeSalePayment } = useAppData();
  const { user, logActivity } = useAuth();
  const { currentShift, isShiftOpen } = useShift();
  const [methodFilter, setMethodFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ orderId: '', amount: '', method: 'cash', customerName: '', gcashReference: '' });

  const shiftOrders = useMemo(
    () => filterOrdersByShift(orders, currentShift?.id),
    [orders, currentShift?.id]
  );

  const shiftPayments = useMemo(
    () => filterPaymentsByShift(payments, orders, currentShift?.id),
    [payments, orders, currentShift?.id]
  );

  const unpaidOrders = shiftOrders.filter((o) => o.status !== 'cancelled' && o.paymentMethod === 'credit');

  const filtered = shiftPayments.filter((p) =>
    methodFilter === 'all' ? true : p.method === methodFilter
  );

  const cashTotal = shiftPayments.filter((p) => p.method === 'cash').reduce((s, p) => s + p.amount, 0);
  const gcashTotal = shiftPayments.filter((p) => p.method === 'gcash').reduce((s, p) => s + p.amount, 0);

  function handleRecord(e) {
    e.preventDefault();
    if (!form.amount || !form.customerName) return;
    if (form.method === 'gcash' && !isValidGcashReference(form.gcashReference)) return;

    const gcashRef = form.method === 'gcash' ? normalizeGcashReference(form.gcashReference) : undefined;

    completeSalePayment({
      orderId: form.orderId || 'MANUAL',
      customerName: form.customerName,
      amount: Number(form.amount),
      method: form.method,
      recordedBy: user?.name ?? 'Staff',
      shiftId: currentShift?.id ?? null,
      gcashReference: gcashRef
    });
    logActivity(`Recorded ${form.method} payment: ₱${form.amount} — ${form.customerName}`);
    setShowForm(false);
    setForm({ orderId: '', amount: '', method: 'cash', customerName: '', gcashReference: '' });
  }

  return (
    <main className="main aura-page mod-page">
      <ModuleHeader
        badge="Payments"
        title="Payment Tracking"
        description={
          isShiftOpen && currentShift
            ? `Payments collected during shift ${currentShift.id}`
            : 'Open a shift to track payments for this session'
        }
        action={
          <button type="button" className="mod-btn mod-btn-primary" onClick={() => setShowForm(true)}>
            + Record Payment
          </button>
        }
      />

      <div className="mod-stat-row">
        <div className="mod-stat-card">
          <span className="mod-stat-label">Cash Collected</span>
          <span className="mod-stat-value">{formatCurrencyDecimal(cashTotal)}</span>
        </div>
        <div className="mod-stat-card">
          <span className="mod-stat-label">GCash Collected</span>
          <span className="mod-stat-value">{formatCurrencyDecimal(gcashTotal)}</span>
        </div>
        <div className="mod-stat-card">
          <span className="mod-stat-label">Credit (Outstanding)</span>
          <span className="mod-stat-value">{unpaidOrders.length} orders</span>
        </div>
      </div>

      <div className="mod-filters">
        <div className="mod-chips">
          <button type="button" className={`mod-chip${methodFilter === 'all' ? ' active' : ''}`} onClick={() => setMethodFilter('all')}>All</button>
          {PAYMENT_METHODS.map((m) => (
            <button key={m.id} type="button" className={`mod-chip${methodFilter === m.id ? ' active' : ''}`} onClick={() => setMethodFilter(m.id)}>{m.label}</button>
          ))}
        </div>
      </div>

      {showForm && (
        <form className="mod-form-card" onSubmit={handleRecord}>
          <h2 className="mod-form-title">Record Payment</h2>
          <div className="mod-form-grid">
            <label className="mod-field">
              <span>Customer Name *</span>
              <input className="aura-input" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} required />
            </label>
            <label className="mod-field">
              <span>Order ID</span>
              <select className="aura-input" value={form.orderId} onChange={(e) => {
                const o = shiftOrders.find((x) => x.id === e.target.value);
                setForm({ ...form, orderId: e.target.value, customerName: o?.customerName ?? form.customerName, amount: o ? String(o.total) : form.amount });
              }}>
                <option value="">Manual entry</option>
                {shiftOrders.map((o) => (
                  <option key={o.id} value={o.id}>{o.id} — {o.customerName}</option>
                ))}
              </select>
            </label>
            <label className="mod-field">
              <span>Amount *</span>
              <input type="number" className="aura-input" min="1" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
            </label>
            <label className="mod-field">
              <span>Method</span>
              <select className="aura-input" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
                {PAYMENT_METHODS.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
            </label>
            {form.method === 'gcash' && (
              <label className="mod-field mod-field--full">
                <span>{GCASH_RECEIPT_REF_LABEL} *</span>
                <input
                  className="aura-input"
                  placeholder={GCASH_RECEIPT_REF_PLACEHOLDER}
                  value={form.gcashReference}
                  onChange={(e) => setForm({ ...form, gcashReference: e.target.value })}
                  required
                />
                <span className="mod-field-hint">{GCASH_RECEIPT_REF_HINT}</span>
              </label>
            )}
          </div>
          <div className="mod-form-actions">
            <button type="button" className="mod-btn" onClick={() => setShowForm(false)}>Cancel</button>
            <button type="submit" className="mod-btn mod-btn-primary">Save Payment</button>
          </div>
        </form>
      )}

      <div className="mod-table-wrap">
        <h2 className="mod-section-title">Payment History</h2>
        <table className="mod-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Order</th>
              <th>Customer</th>
              <th>Method</th>
              <th>Amount</th>
              <th>Receipt ref</th>
              <th>Recorded By</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.orderId}</td>
                <td>{p.customerName}</td>
                <td><span className={`mod-tag mod-tag--${p.method}`}>{p.method.toUpperCase()}</span></td>
                <td>{formatCurrencyDecimal(p.amount)}</td>
                <td>{p.gcashReference || '—'}</td>
                <td>{p.recordedBy}</td>
                <td>{formatDate(p.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="mod-empty">
            {!isShiftOpen
              ? 'No active shift. Payments appear here once a shift is open.'
              : 'No payments recorded this shift yet.'}
          </p>
        )}
      </div>
    </main>
  );
}
