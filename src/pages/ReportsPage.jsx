import { useAppData } from '../context/AppDataContext';
import { formatCurrency, formatCurrencyDecimal } from '../utils/format';
import ModuleHeader from '../components/ModuleHeader';
import ShiftPanel from '../components/ShiftPanel';

export default function ReportsPage() {
  const { reportData, orders } = useAppData();
  const { daily, weekly, monthly, orderSummary } = reportData;

  const reports = [
    { id: 'daily', title: 'Daily Sales Report', period: 'Today', count: daily.count, total: daily.total },
    { id: 'weekly', title: 'Weekly Sales Report', period: 'Last 7 days', count: weekly.count, total: weekly.total },
    { id: 'monthly', title: 'Monthly Sales Report', period: 'Last 30 days', count: monthly.count, total: monthly.total }
  ];

  return (
    <main className="main aura-page mod-page">
      <ModuleHeader
        badge="Reports"
        title="Business Reports"
        description="Evaluate sales performance and monitor growth"
      />

      <ShiftPanel />

      <div className="mod-report-grid">
        {reports.map((r) => (
          <article key={r.id} className="mod-report-card">
            <h2 className="mod-report-title">{r.title}</h2>
            <span className="mod-report-period">{r.period}</span>
            <div className="mod-report-stats">
              <div>
                <span className="mod-stat-label">Orders</span>
                <span className="mod-report-value">{r.count}</span>
              </div>
              <div>
                <span className="mod-stat-label">Revenue</span>
                <span className="mod-report-value mod-report-revenue">{formatCurrency(r.total)}</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      <section className="mod-section">
        <h2 className="mod-section-title">Order Summary Report</h2>
        <div className="mod-summary-grid">
          <div className="mod-summary-item"><span>Pending</span><strong>{orderSummary.pending}</strong></div>
          <div className="mod-summary-item"><span>Processing</span><strong>{orderSummary.processing}</strong></div>
          <div className="mod-summary-item"><span>Delivered</span><strong>{orderSummary.delivered}</strong></div>
          <div className="mod-summary-item"><span>Cancelled</span><strong>{orderSummary.cancelled}</strong></div>
          <div className="mod-summary-item"><span>Walk-in</span><strong>{orderSummary.walkIn}</strong></div>
          <div className="mod-summary-item"><span>Delivery</span><strong>{orderSummary.delivery}</strong></div>
        </div>
      </section>

      <section className="mod-section">
        <h2 className="mod-section-title">Recent Orders</h2>
        <div className="mod-table-wrap">
          <table className="mod-table mod-table-compact">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 8).map((o) => (
                <tr key={o.id}>
                  <td>{o.id}</td>
                  <td>{o.customerName}</td>
                  <td>{o.status}</td>
                  <td>{formatCurrencyDecimal(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
