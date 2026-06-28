import DashboardSection from './DashboardSection';
import { formatCurrency } from '../utils/format';

export default function PendingOrdersPanel({ orders }) {
  const urgentCount = orders.filter((o) => o.priority === 'urgent').length;

  return (
    <DashboardSection
      id="pending-orders"
      title="Pending Orders"
      description="Orders waiting to be filled or delivered"
      icon="pending"
      variant="pending"
      badge={orders.length}
      badgeVariant="warning"
      footer={
        urgentCount > 0 ? (
          <span className="dash-panel-footer-note">
            {urgentCount} urgent · sorted by priority
          </span>
        ) : null
      }
    >
      {orders.length === 0 ? (
        <div className="dash-empty">
          <span className="dash-empty-icon">✓</span>
          <p>All caught up — no pending orders</p>
        </div>
      ) : (
        <ul className="pending-list">
          {orders.map((order) => (
            <li
              key={order.id}
              className={`pending-item pending-item--clickable${order.priority === 'urgent' ? ' pending-item--urgent' : ''}`}
              onClick={() => window.dispatchEvent(new CustomEvent('navigate-orders'))}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  window.dispatchEvent(new CustomEvent('navigate-orders'));
                }
              }}
              role="button"
              tabIndex={0}
            >
              <div className="pending-item-top">
                <span className="pending-id">{order.id}</span>
                {order.priority === 'urgent' && (
                  <span className="pending-urgent-tag">Urgent</span>
                )}
                <span className="pending-time">{order.time}</span>
              </div>
              <div className="pending-item-main">
                <span className="pending-customer">{order.customer}</span>
                <span className="pending-amount">{formatCurrency(order.amount)}</span>
              </div>
              <p className="pending-items">{order.items}</p>
            </li>
          ))}
        </ul>
      )}
    </DashboardSection>
  );
}
