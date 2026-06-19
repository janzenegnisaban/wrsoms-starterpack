import { useState } from 'react';
import { getInitialDashboardData } from '../data/mockData';
import { formatTodayDate } from '../utils/format';
import Topbar from '../components/Topbar';
import KpiGrid from '../components/KpiGrid';
import PendingOrdersPanel from '../components/PendingOrdersPanel';
import LowStockPanel from '../components/LowStockPanel';
import ActiveCustomersPanel from '../components/ActiveCustomersPanel';
import BusinessOverview from '../components/BusinessOverview';

export default function Dashboard() {
  const [data, setData] = useState(getInitialDashboardData);
  const [refreshing, setRefreshing] = useState(false);

  function handleRefresh() {
    setRefreshing(true);

    setTimeout(() => {
      setData((prev) => ({
        ...prev,
        kpis: {
          ...prev.kpis,
          todaysSales: {
            ...prev.kpis.todaysSales,
            value: prev.kpis.todaysSales.value + Math.floor(Math.random() * 500)
          },
          totalOrdersToday: {
            ...prev.kpis.totalOrdersToday,
            value: prev.kpis.totalOrdersToday.value + Math.floor(Math.random() * 3)
          }
        }
      }));
      setRefreshing(false);
    }, 600);
  }

  return (
    <main className="main aura-page">
      <Topbar
        dateDisplay={formatTodayDate()}
        refreshing={refreshing}
        onRefresh={handleRefresh}
      />

      <div className="dashboard-sections">
        <KpiGrid kpis={data.kpis} />

        <section className="dash-panels-section" aria-label="Operations overview">
          <header className="dash-panels-section-header">
            <h2 className="dash-panels-section-title">Operations</h2>
            <p className="dash-panels-section-desc">Water station metrics and daily operations overview</p>
          </header>

          <div className="dash-panels-grid">
            <PendingOrdersPanel orders={data.pendingOrders} />
            <LowStockPanel items={data.lowStockAlerts} />
            <BusinessOverview
              overview={data.businessOverview}
              hourlySales={data.hourlySales}
            />
            <ActiveCustomersPanel
              customers={data.activeCustomers}
              totalActive={data.kpis.activeCustomers.value}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
