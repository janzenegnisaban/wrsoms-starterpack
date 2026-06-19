import KpiCard from './KpiCard';
import { formatCurrency } from '../utils/format';

const KPI_CONFIG = [
  {
    key: 'todaysSales',
    label: "Today's Sales",
    description: 'Completed & paid orders',
    iconClass: 'sales',
    variant: 'sales',
    format: formatCurrency,
    hero: true
  },
  {
    key: 'totalOrdersToday',
    label: 'Total Orders Today',
    description: 'All orders this shift',
    iconClass: 'orders',
    variant: 'orders',
    format: (v) => v.toString(),
    hero: true
  },
  {
    key: 'pendingOrders',
    label: 'Pending Orders',
    description: 'Need fulfillment',
    iconClass: 'pending',
    variant: 'pending',
    format: (v) => v.toString(),
    hero: false
  },
  {
    key: 'activeCustomers',
    label: 'Active Customers',
    description: 'Activity today',
    iconClass: 'customers',
    variant: 'customers',
    format: (v) => v.toString(),
    hero: false
  }
];

export default function KpiGrid({ kpis }) {
  return (
    <section className="dash-kpi-section" aria-label="Key performance indicators">
      <header className="dash-kpi-section-header">
        <h2 className="dash-kpi-section-title">Today&apos;s Performance</h2>
        <p className="dash-kpi-section-desc">Live snapshot of sales and operations</p>
      </header>
      <div className="kpi-grid">
        {KPI_CONFIG.map((config) => (
          <KpiCard
            key={config.key}
            label={config.label}
            description={config.description}
            iconClass={config.iconClass}
            variant={config.variant}
            hero={config.hero}
            data={kpis[config.key]}
            format={config.format}
          />
        ))}
      </div>
    </section>
  );
}
