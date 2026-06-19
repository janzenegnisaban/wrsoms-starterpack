import { useMemo, useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { ORDER_STATUSES, getStatusMeta } from '../data/mockOrders';
import { formatCurrencyDecimal } from '../utils/format';
import ModuleHeader from '../components/ModuleHeader';

const QUEUE_TABS = [
  { id: 'all', label: 'All' },
  { id: 'waiting', label: 'Waiting' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'pickup', label: 'Pickup' }
];

function formatDate(iso) {
  return new Date(iso).toLocaleString('en-PH', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
  });
}

function truncateAddress(address, max = 36) {
  if (!address) return '';
  return address.length > max ? `${address.slice(0, max)}…` : address;
}

function matchesQueue(order, queue) {
  if (queue === 'all') return true;
  if (queue === 'waiting') {
    return order.type === 'walk_in' && (order.status === 'pending' || order.status === 'processing');
  }
  if (queue === 'delivery') {
    return order.type === 'delivery' && order.status !== 'delivered' && order.status !== 'cancelled';
  }
  if (queue === 'pickup') {
    return order.type === 'pickup' && order.status !== 'delivered' && order.status !== 'cancelled';
  }
  return true;
}

function getQuickAction(order) {
  if (order.status === 'cancelled' || order.status === 'delivered') return null;

  if (order.status === 'pending') {
    return { label: 'Start', nextStatus: 'processing' };
  }

  if (order.status === 'processing') {
    if (order.type === 'walk_in') return { label: 'Done', nextStatus: 'delivered' };
    if (order.type === 'delivery') return { label: 'Delivered', nextStatus: 'delivered' };
    if (order.type === 'pickup') return { label: 'Picked up', nextStatus: 'delivered' };
  }

  return null;
}

export default function OrdersPage() {
  const { orders, updateOrderStatus } = useAppData();
  const { logActivity } = useAuth();
  const [queue, setQueue] = useState('all');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const queueCounts = useMemo(() => {
    const counts = { all: orders.length, waiting: 0, delivery: 0, pickup: 0 };
    orders.forEach((o) => {
      if (matchesQueue(o, 'waiting')) counts.waiting += 1;
      if (matchesQueue(o, 'delivery')) counts.delivery += 1;
      if (matchesQueue(o, 'pickup')) counts.pickup += 1;
    });
    return counts;
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (!matchesQueue(o, queue)) return false;
      if (filter !== 'all' && o.status !== filter) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        (o.customerNickname ?? '').toLowerCase().includes(q)
      );
    });
  }, [orders, queue, filter, search]);

  function handleStatusChange(orderId, status) {
    updateOrderStatus(orderId, status);
    logActivity(`Order ${orderId} → ${status}`);
  }

  function handleQuickAction(order) {
    const action = getQuickAction(order);
    if (!action) return;
    handleStatusChange(order.id, action.nextStatus);
  }

  return (
    <main className="main aura-page mod-page">
      <ModuleHeader
        badge="Orders"
        title="Order Management"
        description="Track waiting customers, deliveries, and pickup refills"
        action={
          <button type="button" className="mod-btn mod-btn-primary" onClick={() => window.dispatchEvent(new CustomEvent('navigate-pos'))}>
            + Create New Order
          </button>
        }
      />

      <div className="mod-toolbar">
        <input
          type="search"
          className="aura-input mod-search"
          placeholder="Search order ID, nickname, or customer name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="mod-filters">
        <div className="mod-filter-group">
          <span className="mod-filter-label">Queue</span>
          <div className="mod-chips">
            {QUEUE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`mod-chip mod-chip-badge${queue === tab.id ? ' active' : ''}`}
                onClick={() => setQueue(tab.id)}
              >
                {tab.label}
                <span className="mod-chip-count">{queueCounts[tab.id]}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="mod-filter-group">
          <span className="mod-filter-label">Status</span>
          <div className="mod-chips">
            <button type="button" className={`mod-chip${filter === 'all' ? ' active' : ''}`} onClick={() => setFilter('all')}>All</button>
            {ORDER_STATUSES.map((s) => (
              <button key={s.id} type="button" className={`mod-chip${filter === s.id ? ' active' : ''}`} onClick={() => setFilter(s.id)}>{s.label}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="mod-table-wrap">
        <table className="mod-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Refills</th>
              <th>Type</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th>Date</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => {
              const meta = getStatusMeta(o.status);
              const quickAction = getQuickAction(o);
              return (
                <tr key={o.id}>
                  <td><strong>{o.id}</strong></td>
                  <td>
                    <strong>{o.customerNickname || o.customerName}</strong>
                    {o.customerNickname && o.customerNickname !== o.customerName && (
                      <span className="mod-table-sub">{o.customerName}</span>
                    )}
                    {o.type === 'delivery' && o.address && (
                      <span className="mod-table-sub mod-table-address">{truncateAddress(o.address)}</span>
                    )}
                  </td>
                  <td>{o.gallonCountRefilled ? o.gallonCountRefilled : '—'}</td>
                  <td><span className="mod-tag">{o.type.replace('_', ' ')}</span></td>
                  <td>{o.items.map((i) => i.name).join(', ')}</td>
                  <td>{formatCurrencyDecimal(o.total)}</td>
                  <td>
                    <select
                      className={`mod-select mod-status mod-status--${meta.color}`}
                      value={o.status}
                      onChange={(e) => handleStatusChange(o.id, e.target.value)}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s.id} value={s.id}>{s.label}</option>
                      ))}
                    </select>
                  </td>
                  <td>{formatDate(o.createdAt)}</td>
                  <td>
                    {quickAction && (
                      <button
                        type="button"
                        className="mod-btn mod-btn-sm mod-btn-quick"
                        onClick={() => handleQuickAction(o)}
                      >
                        {quickAction.label}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="mod-empty">No orders match filters.</p>}
      </div>

      <section className="mod-section">
        <h2 className="mod-section-title">Order History</h2>
        <p className="mod-section-desc">{orders.length} total orders recorded</p>
      </section>
    </main>
  );
}
