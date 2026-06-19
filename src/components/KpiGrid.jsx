import KpiCard from './KpiCard';
import { formatCurrency } from '../utils/format';

const KPI_CONFIG = [
  {
    key: 'todaysSales',
    label: 'Shift Sales',
    description: 'Paid orders this shift',
    iconClass: 'sales',
    variant: 'sales',
    format: formatCurrency,
    hero: true
  },
  {
    key: 'totalOrdersToday',
    label: 'Orders This Shift',
    description: 'Since drawer opened',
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
    description: 'This shift',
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
        <h2 className="dash-kpi-section-title">Shift Performance</h2>
        <p className="dash-kpi-section-desc">Counts from when the cash drawer was opened</p>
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
