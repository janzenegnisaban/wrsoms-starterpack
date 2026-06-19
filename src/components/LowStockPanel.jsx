import DashboardSection from './DashboardSection';

export default function LowStockPanel({ items }) {
  const criticalCount = items.filter((i) => i.status === 'critical').length;

  return (
    <DashboardSection
      id="low-stock"
      title="Low Stock Alerts"
      description="Items at or below minimum level"
      icon="stock"
      variant="stock"
      badge={items.length}
      badgeVariant="danger"
      footer={
        criticalCount > 0 ? (
          <span className="dash-panel-footer-note dash-panel-footer-note--danger">
            {criticalCount} critical — reorder soon
          </span>
        ) : null
      }
    >
      {items.length === 0 ? (
        <div className="dash-empty">
          <span className="dash-empty-icon">✓</span>
          <p>All stock levels are healthy</p>
        </div>
      ) : (
        <ul className="stock-list">
          {items.map((item) => {
            const pct = Math.min(100, Math.round((item.current / item.minimum) * 100));
            const isCritical = item.status === 'critical';

            return (
              <li key={item.item} className={`stock-item${isCritical ? ' stock-item--critical' : ''}`}>
                <div className="stock-item-header">
                  <span className="stock-item-name">{item.item}</span>
                  <span className={`stock-status stock-status--${item.status}`}>
                    {item.status}
                  </span>
                </div>
                <div className="stock-item-qty">
                  <span>{item.current}</span>
                  <span className="stock-item-sep">/</span>
                  <span>{item.minimum} {item.unit}</span>
                  <span className="stock-item-pct">{pct}%</span>
                </div>
                <div className="stock-bar-track">
                  <div
                    className={`stock-bar-fill stock-bar-fill--${item.status}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardSection>
  );
}
