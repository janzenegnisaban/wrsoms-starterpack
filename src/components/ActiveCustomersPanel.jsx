import DashboardSection from './DashboardSection';
import { formatCurrency, getInitials } from '../utils/format';

export default function ActiveCustomersPanel({ customers, totalActive }) {
  const maxSpent = Math.max(...customers.map((c) => c.totalSpent), 1);

  return (
    <DashboardSection
      id="active-customers"
      title="Active Customers"
      description="Repeat buyers and accounts active today"
      icon="customers"
      variant="customers"
      badge={totalActive}
      badgeVariant="info"
      footer={
        <span className="dash-panel-footer-note">
          Top spenders highlighted by bar
        </span>
      }
    >
      {customers.length === 0 ? (
        <div className="dash-empty">
          <span className="dash-empty-icon">—</span>
          <p>No active customers today</p>
        </div>
      ) : (
        <ul className="customer-list">
          {customers.map((customer) => {
            const spendPct = Math.round((customer.totalSpent / maxSpent) * 100);

            return (
              <li key={customer.name} className="customer-item">
                <div className="customer-avatar">{getInitials(customer.name)}</div>
                <div className="customer-body">
                  <div className="customer-row">
                    <span className="customer-name">{customer.name}</span>
                    <span className="customer-spent">{formatCurrency(customer.totalSpent)}</span>
                  </div>
                  <div className="customer-row customer-meta">
                    <span>
                      {customer.orders} order{customer.orders > 1 ? 's' : ''} · {customer.lastOrder}
                    </span>
                  </div>
                  <div className="customer-spend-bar">
                    <div className="customer-spend-fill" style={{ width: `${spendPct}%` }} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardSection>
  );
}
