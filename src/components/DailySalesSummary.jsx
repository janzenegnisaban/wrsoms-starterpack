import { formatCurrency, formatCurrencyDecimal, formatOrderType, formatTableDateTime } from '../utils/format';

export default function DailySalesSummary({ daily }) {
  const todayOrders = [...(daily.orders ?? [])]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 8);

  return (
    <section className="dash-daily-section" aria-label="Today's sales summary">
      <header className="dash-daily-header">
        <h2 className="dash-daily-title">Today&apos;s Sales</h2>
        <p className="dash-daily-desc">Calendar-day totals — all shifts combined</p>
      </header>

      <div className="dash-daily-kpis">
        <div className="dash-daily-kpi">
          <span className="dash-daily-kpi-label">Orders</span>
          <strong className="dash-daily-kpi-value">{daily.count}</strong>
        </div>
        <div className="dash-daily-kpi dash-daily-kpi--revenue">
          <span className="dash-daily-kpi-label">Revenue</span>
          <strong className="dash-daily-kpi-value">{formatCurrency(daily.total)}</strong>
        </div>
        <div className="dash-daily-kpi">
          <span className="dash-daily-kpi-label">Cash</span>
          <strong className="dash-daily-kpi-value">{formatCurrencyDecimal(daily.cashTotal ?? 0)}</strong>
        </div>
        <div className="dash-daily-kpi">
          <span className="dash-daily-kpi-label">GCash</span>
          <strong className="dash-daily-kpi-value">{formatCurrencyDecimal(daily.gcashTotal ?? 0)}</strong>
        </div>
        {(daily.discountTotal ?? 0) > 0 && (
          <div className="dash-daily-kpi dash-daily-kpi--discount">
            <span className="dash-daily-kpi-label">Discounts</span>
            <strong className="dash-daily-kpi-value dash-daily-kpi-value--discount">
              -{formatCurrencyDecimal(daily.discountTotal)}
            </strong>
          </div>
        )}
      </div>

      {todayOrders.length > 0 ? (
        <div className="dash-daily-table-wrap">
          <h3 className="dash-daily-table-title">Recent transactions today</h3>
          <div className="mod-table-wrap mod-table-wrap--flush">
            <table className="dash-daily-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Type</th>
                  <th>Pay</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {todayOrders.map((o) => {
                  const when = formatTableDateTime(o.createdAt);
                  const hasDiscount = (o.discountAmount ?? 0) > 0;
                  return (
                    <tr key={o.id}>
                      <td><span className="mod-datetime-time">{when.time}</span></td>
                      <td><strong>{o.id}</strong></td>
                      <td>{o.customerName}</td>
                      <td><span className="mod-tag mod-tag--compact">{formatOrderType(o.type)}</span></td>
                      <td>
                        <span className={`mod-tag mod-tag--compact mod-tag--${o.paymentMethod ?? 'cash'}`}>
                          {(o.paymentMethod ?? 'cash').toUpperCase()}
                        </span>
                      </td>
                      <td className="mod-num-cell">
                        {hasDiscount && (
                          <span className="dash-daily-discount-line">
                            -{formatCurrencyDecimal(o.discountAmount)}
                          </span>
                        )}
                        <strong>{formatCurrencyDecimal(o.total)}</strong>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <p className="dash-daily-empty">No sales recorded today yet.</p>
      )}
    </section>
  );
}
