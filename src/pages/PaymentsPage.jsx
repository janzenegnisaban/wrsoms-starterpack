import { useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { PAYMENT_METHODS } from '../data/mockServices';
import { formatCurrencyDecimal } from '../utils/format';
import ModuleHeader from '../components/ModuleHeader';

function formatDate(iso) {
  return new Date(iso).toLocaleString('en-PH', {
    month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit'
  });
}

export default function PaymentsPage() {
  const { payments, orders, recordPayment } = useAppData();
  const { user, logActivity } = useAuth();
  const [methodFilter, setMethodFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ orderId: '', amount: '', method: 'cash', customerName: '' });

  const unpaidOrders = orders.filter((o) => o.status !== 'cancelled' && o.paymentMethod === 'credit');

  const filtered = payments.filter((p) =>
    methodFilter === 'all' ? true : p.method === methodFilter
  );

  const cashTotal = payments.filter((p) => p.method === 'cash').reduce((s, p) => s + p.amount, 0);
  const gcashTotal = payments.filter((p) => p.method === 'gcash').reduce((s, p) => s + p.amount, 0);

  function handleRecord(e) {
    e.preventDefault();
    if (!form.amount || !form.customerName) return;

    recordPayment({
      orderId: form.orderId || 'MANUAL',
      customerName: form.customerName,
      amount: Number(form.amount),
      method: form.method,
      recordedBy: user?.name ?? 'Staff'
    });
    logActivity(`Recorded ${form.method} payment: ₱${form.amount} — ${form.customerName}`);
    setShowForm(false);
    setForm({ orderId: '', amount: '', method: 'cash', customerName: '' });
  }

  return (
    <main className="main aura-page mod-page">
      <ModuleHeader
        badge="Payments"
        title="Payment Tracking"
        description="Monitor cash, GCash collections and customer balances"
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
                const o = orders.find((x) => x.id === e.target.value);
                setForm({ ...form, orderId: e.target.value, customerName: o?.customerName ?? form.customerName, amount: o ? String(o.total) : form.amount });
              }}>
                <option value="">Manual entry</option>
                {orders.map((o) => (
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
                <td>{p.recordedBy}</td>
                <td>{formatDate(p.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
