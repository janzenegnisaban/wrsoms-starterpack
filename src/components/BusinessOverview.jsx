import DashboardSection from './DashboardSection';
import { formatCurrencyDecimal } from '../utils/format';
import HourlyChart from './HourlyChart';

const STAT_GROUPS = [
  {
    label: 'Volume',
    stats: [
      { key: 'gallonsSold', label: 'Gallons Sold', format: (o) => o.gallonsSold },
      { key: 'avgOrder', label: 'Avg Order', format: (o) => formatCurrencyDecimal(o.avgOrderValue) },
      { key: 'refillRate', label: 'Refill Rate', format: (o) => `${o.refillRate}%` }
    ]
  },
  {
    label: 'Channel',
    stats: [
      { key: 'deliveries', label: 'Deliveries', format: (o) => o.deliveryOrders },
      { key: 'walkins', label: 'Walk-ins', format: (o) => o.walkInOrders },
      { key: 'topProduct', label: 'Top Product', format: (o) => o.topProduct, wide: true }
    ]
  }
];

export default function BusinessOverview({ overview, hourlySales }) {
  const peakHour = overview.peakHour;

  return (
    <DashboardSection
      id="business-overview"
      title="Quick Business Overview"
      description="Operational metrics and sales rhythm for today"
      icon="overview"
      variant="overview"
      badge="Today"
      badgeVariant="primary"
      wide
      footer={
        <span className="dash-panel-footer-note">
          Peak hour: <strong>{peakHour}</strong>
        </span>
      }
    >
      <div className="overview-groups">
        {STAT_GROUPS.map((group) => (
          <div key={group.label} className="overview-group">
            <h3 className="overview-group-label">{group.label}</h3>
            <div className="overview-group-grid">
              {group.stats.map((stat) => (
                <div
                  key={stat.key}
                  className={`overview-stat-card${stat.wide ? ' overview-stat-card--wide' : ''}`}
                >
                  <span className="overview-stat-label">{stat.label}</span>
                  <span className="overview-stat-value">{stat.format(overview)}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className="overview-group overview-group--peak">
          <h3 className="overview-group-label">Peak</h3>
          <div className="overview-peak-card">
            <span className="overview-peak-time">{peakHour}</span>
            <span className="overview-peak-label">Busiest hour</span>
          </div>
        </div>
      </div>

      <div className="chart-block">
        <div className="chart-block-header">
          <h3 className="chart-block-title">Hourly Sales</h3>
          <span className="chart-block-hint">Hover bars for amount</span>
        </div>
        <HourlyChart data={hourlySales} peakHour={peakHour} />
      </div>
    </DashboardSection>
  );
}
