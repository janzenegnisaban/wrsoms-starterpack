import { useEffect, useState } from 'react';
import { WHITE_LABEL_CONFIG } from './config/whiteLabel';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppDataProvider } from './context/AppDataContext';
import { ServicesProvider } from './context/ServicesContext';
import { OrderProvider } from './context/OrderContext';
import AuraSidebar from './components/aura/AuraSidebar';
import AuraLayout from './components/aura/AuraLayout';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import ServiceCatalog from './pages/ServiceCatalog';
import CustomersPage from './pages/CustomersPage';
import OrdersPage from './pages/OrdersPage';
import PaymentsPage from './pages/PaymentsPage';
import ReportsPage from './pages/ReportsPage';
import PricingPage from './pages/PricingPage';
import SettingsPage from './pages/SettingsPage';
import OrderPreloadListener from './components/OrderPreloadListener';
import ShiftOpenGate from './components/ShiftOpenGate';
import { ShiftProvider } from './context/ShiftContext';
import { LogoutFlowProvider } from './context/LogoutFlowContext';
import { isPageAllowed, getDefaultPageForRole } from './config/navigation';
import RequireRole from './components/RequireRole';
import { ROLES } from './config/roles';

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  pos: 'Sales',
  orders: 'Orders',
  customers: 'Customers',
  payments: 'Payments',
  reports: 'Reports',
  pricing: 'Pricing',
  settings: 'Settings'
};

const PAGES_WITH_ORDER_PANEL = ['dashboard', 'pos'];

function AppShell() {
  const { user } = useAuth();
  const [page, setPage] = useState('dashboard');
  const [navOpen, setNavOpen] = useState(false);
  const [orderPanelOpen, setOrderPanelOpen] = useState(false);

  useEffect(() => {
    document.title = `${PAGE_TITLES[page] ?? 'POS'} — ${WHITE_LABEL_CONFIG.brandName}`;
  }, [page]);

  useEffect(() => {
    function goToPos() {
      setPage('pos');
      setOrderPanelOpen(true);
    }
    function goToOrders() {
      setPage('orders');
    }
    window.addEventListener('navigate-pos', goToPos);
    window.addEventListener('navigate-orders', goToOrders);
    return () => {
      window.removeEventListener('navigate-pos', goToPos);
      window.removeEventListener('navigate-orders', goToOrders);
    };
  }, []);

  useEffect(() => {
    setOrderPanelOpen(false);
    setNavOpen(false);
  }, [page]);

  useEffect(() => {
    if (!user?.role) return;
    if (!isPageAllowed(user.role, page)) {
      setPage(getDefaultPageForRole(user.role));
    }
  }, [user?.role, page]);

  function handleNavigate(nextPage) {
    setPage(nextPage);
    setNavOpen(false);
  }

  if (!user) {
    return <LoginPage />;
  }

  const showOrderPanel = PAGES_WITH_ORDER_PANEL.includes(page);

  return (
    <LogoutFlowProvider>
      <ShiftOpenGate>
        <div className="aura-app">
          <OrderPreloadListener onNavigateToPos={() => {
            setPage('pos');
            setOrderPanelOpen(true);
          }} />
          <AuraSidebar
            activePage={page}
            onNavigate={handleNavigate}
            mobileOpen={navOpen}
            onClose={() => setNavOpen(false)}
          />
          <AuraLayout
            showOrderPanel={showOrderPanel}
            pageTitle={PAGE_TITLES[page] ?? 'POS'}
            orderPanelOpen={orderPanelOpen}
            onToggleOrderPanel={() => setOrderPanelOpen((open) => !open)}
            onOpenNav={() => setNavOpen(true)}
          >
            {page === 'dashboard' && <Dashboard />}
            {page === 'pos' && <ServiceCatalog />}
            {page === 'customers' && <CustomersPage />}
            {page === 'orders' && <OrdersPage />}
            {page === 'payments' && (
              <RequireRole roles={[ROLES.ADMIN]}>
                <PaymentsPage />
              </RequireRole>
            )}
            {page === 'reports' && (
              <RequireRole roles={[ROLES.ADMIN]}>
                <ReportsPage />
              </RequireRole>
            )}
            {page === 'pricing' && (
              <RequireRole roles={[ROLES.ADMIN]}>
                <PricingPage />
              </RequireRole>
            )}
            {page === 'settings' && (
              <RequireRole roles={[ROLES.ADMIN]}>
                <SettingsPage />
              </RequireRole>
            )}
          </AuraLayout>
        </div>
      </ShiftOpenGate>
    </LogoutFlowProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ShiftProvider>
        <AppDataProvider>
          <ServicesProvider>
            <OrderProvider>
              <AppShell />
            </OrderProvider>
          </ServicesProvider>
        </AppDataProvider>
      </ShiftProvider>
    </AuthProvider>
  );
}
