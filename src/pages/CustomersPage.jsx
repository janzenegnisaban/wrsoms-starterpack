import { useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import ModuleHeader from '../components/ModuleHeader';
import { truncateText } from '../utils/format';

const EMPTY_FORM = { name: '', nickname: '', gallonCount: '1', phone: '', email: '', address: '', notes: '' };

export default function CustomersPage() {
  const { customers, addCustomer, updateCustomer, searchCustomers } = useAppData();
  const { logActivity } = useAuth();
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const list = query ? searchCustomers(query) : customers;

  function openAdd() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(true);
  }

  function openEdit(customer) {
    setForm({
      name: customer.name,
      nickname: customer.nickname ?? '',
      gallonCount: String(customer.gallonCount ?? 1),
      phone: customer.phone,
      email: customer.email,
      address: customer.address,
      notes: customer.notes
    });
    setEditingId(customer.id);
    setShowForm(true);
  }

  function startNewRefill(customer) {
    window.dispatchEvent(
      new CustomEvent('start-order-with-customer', {
        detail: { customer, orderType: 'pickup' }
      })
    );
    logActivity(`Started refill for ${customer.nickname || customer.name}`);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.nickname.trim() || Number(form.gallonCount) < 1) return;

    const payload = { ...form, gallonCount: Number(form.gallonCount) };

    if (editingId) {
      updateCustomer(editingId, payload);
      logActivity(`Updated customer: ${form.nickname.trim()} (${form.name})`);
    } else {
      addCustomer(payload);
      logActivity(`Added customer: ${form.nickname.trim()} (${form.name})`);
    }
    setShowForm(false);
    setForm(EMPTY_FORM);
    setEditingId(null);
  }

  return (
    <main className="main aura-page mod-page">
      <ModuleHeader
        badge="Customers"
        title="Customer Database"
        description="Customer records with gallon nicknames, contact details, and delivery addresses"
        action={
          <button type="button" className="mod-btn mod-btn-primary" onClick={openAdd}>
            + Add Customer
          </button>
        }
      />

      <div className="mod-toolbar">
        <input
          type="search"
          className="aura-input mod-search"
          placeholder="Search by gallon nickname, name, phone, email, or address..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <span className="mod-count">{list.length} customers</span>
      </div>

      {showForm && (
        <form className="mod-form-card" onSubmit={handleSubmit}>
          <h2 className="mod-form-title">{editingId ? 'Edit Customer' : 'Add Customer'}</h2>
          <div className="mod-form-grid">
            <label className="mod-field">
              <span>Gallon Nickname *</span>
              <input
                className="aura-input"
                value={form.nickname}
                onChange={(e) => setForm({ ...form, nickname: e.target.value })}
                placeholder="Name written on the jug"
                required
              />
            </label>
            <label className="mod-field">
              <span>Full Name *</span>
              <input className="aura-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </label>
            <label className="mod-field">
              <span>Registered Gallons *</span>
              <input
                type="number"
                className="aura-input"
                min="1"
                value={form.gallonCount}
                onChange={(e) => setForm({ ...form, gallonCount: e.target.value })}
                required
              />
              <span className="mod-field-hint">How many jugs this customer owns — caps refill quantity at checkout</span>
            </label>
            <label className="mod-field">
              <span>Phone</span>
              <input className="aura-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </label>
            <label className="mod-field">
              <span>Email</span>
              <input type="email" className="aura-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </label>
            <label className="mod-field mod-field-wide">
              <span>Delivery Address</span>
              <input className="aura-input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </label>
            <label className="mod-field mod-field-wide">
              <span>Notes</span>
              <input className="aura-input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </label>
          </div>
          <div className="mod-form-actions">
            <button type="button" className="mod-btn" onClick={() => setShowForm(false)}>Cancel</button>
            <button type="submit" className="mod-btn mod-btn-primary">{editingId ? 'Save Changes' : 'Add Customer'}</button>
          </div>
        </form>
      )}

      <div className="mod-table-wrap mod-customers-table-wrap">
        <table className="mod-table mod-customers-table">
          <thead>
            <tr>
              <th>Gallon Nickname</th>
              <th>Full Name</th>
              <th>Gallons</th>
              <th>Contact</th>
              <th>Delivery Address</th>
              <th>Notes</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.id}>
                <td>
                  <strong className="mod-nickname">{c.nickname || '—'}</strong>
                </td>
                <td>
                  <strong>{c.name}</strong>
                  <span className="mod-table-sub">{c.id}</span>
                </td>
                <td className="mod-num-cell"><strong>{c.gallonCount ?? 1}</strong></td>
                <td className="mod-contact-cell">
                  {c.phone ? <div className="mod-contact-line">{c.phone}</div> : null}
                  {c.email ? <div className="mod-table-sub mod-contact-line">{c.email}</div> : null}
                  {!c.phone && !c.email && <span className="mod-table-muted">—</span>}
                </td>
                <td className="mod-address-cell" title={c.address || undefined}>
                  {c.address ? truncateText(c.address, 52) : <span className="mod-table-muted">—</span>}
                </td>
                <td className="mod-notes-cell" title={c.notes || undefined}>
                  {c.notes ? truncateText(c.notes, 36) : <span className="mod-table-muted">—</span>}
                </td>
                <td className="mod-actions-cell">
                  <button type="button" className="mod-btn mod-btn-sm mod-btn-primary" onClick={() => startNewRefill(c)}>
                    New Refill
                  </button>
                  <button type="button" className="mod-btn mod-btn-sm" onClick={() => openEdit(c)}>Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="mod-empty">No customers found.</p>}
      </div>
    </main>
  );
}
