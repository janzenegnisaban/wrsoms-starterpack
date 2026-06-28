import { useMemo, useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import { useShift } from '../context/ShiftContext';
import { useAuth } from '../context/AuthContext';
import { buildDashboardData } from '../utils/dashboardMetrics';
import { formatTodayDate } from '../utils/format';
import Topbar from '../components/Topbar';
import KpiGrid from '../components/KpiGrid';
import DailySalesSummary from '../components/DailySalesSummary';
import PendingOrdersPanel from '../components/PendingOrdersPanel';
import LowStockPanel from '../components/LowStockPanel';
import ActiveCustomersPanel from '../components/ActiveCustomersPanel';
import BusinessOverview from '../components/BusinessOverview';

function formatShiftOpened(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString('en-PH', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

export default function Dashboard() {
  const { orders, reportData } = useAppData();
  const { currentShift, shiftHistory } = useShift();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const previousShift = shiftHistory[0] ?? null;

  const data = useMemo(
    () => buildDashboardData(orders, { currentShift, previousShift }),
    [orders, currentShift, previousShift]
  );

  function handleRefresh() {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 400);
  }

  const shiftSubtitle = currentShift
    ? `${currentShift.id} · opened ${formatShiftOpened(currentShift.openedAt)}`
    : 'Open the drawer to start a shift';

  return (
    <main className="main aura-page">
      <Topbar
        dateDisplay={formatTodayDate()}
        shiftDisplay={shiftSubtitle}
        userName={user?.name}
        userRole={user?.role}
        refreshing={refreshing}
        onRefresh={handleRefresh}
      />

      <div className="dashboard-sections">
        <KpiGrid kpis={data.kpis} />

        <DailySalesSummary daily={reportData.daily} />

        <section className="dash-panels-section" aria-label="Operations overview">
          <header className="dash-panels-section-header">
            <h2 className="dash-panels-section-title">Operations</h2>
            <p className="dash-panels-section-desc">
              Live metrics for the current shift — resets when the drawer is opened
            </p>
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
