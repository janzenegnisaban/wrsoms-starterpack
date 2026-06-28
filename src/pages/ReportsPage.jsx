import { useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatCurrencyDecimal, formatOrderType, formatTableDateTime } from '../utils/format';
import { WHITE_LABEL_CONFIG } from '../config/whiteLabel';
import {
  downloadDailyReport,
  downloadWeeklyReport,
  downloadMonthlyReport,
  downloadOrderSummaryReport
} from '../utils/exportReport';
import {
  downloadDailySalesPdf,
  downloadWeeklySalesPdf,
  downloadMonthlySalesPdf,
  downloadOrderSummaryPdf
} from '../utils/businessReportPdf';
import ModuleHeader from '../components/ModuleHeader';
import ShiftPanel from '../components/ShiftPanel';
import ReportsCharts from '../components/ReportsCharts';
import HorizontalBarChart from '../components/charts/HorizontalBarChart';
import OrderStatusBadge from '../components/OrderStatusBadge';
import { getOrdersForPeriod } from '../utils/businessReports';
import { formatReportDate } from '../utils/exportReport';

const PERIOD_TABS = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: '7 days' },
  { id: 'month', label: '30 days' }
];

function growthClass(pct) {
  if (pct > 0) return 'mod-report-growth--up';
  if (pct < 0) return 'mod-report-growth--down';
  return 'mod-report-growth--flat';
}

function growthLabel(pct, periodLabel) {
  const sign = pct > 0 ? '+' : '';
  return `${sign}${pct}% vs ${periodLabel}`;
}

export default function ReportsPage() {
  const { reportData, orders, payments } = useAppData();
  const { logActivity } = useAuth();
  const [period, setPeriod] = useState('week');

  const { daily, weekly, monthly, orderSummary, charts } = reportData;
  const brandName = WHITE_LABEL_CONFIG.brandName;

  const reports = [
    {
      id: 'daily',
      periodKey: 'today',
      title: 'Daily Sales Report',
      period: 'Today',
      data: daily,
      growthRef: 'yesterday',
      downloadCsv: () => downloadDailyReport(reportData, orders, payments, brandName),
      downloadPdf: () => downloadDailySalesPdf(reportData, orders, payments, WHITE_LABEL_CONFIG),
      logCsv: 'Downloaded daily sales report (CSV)',
      logPdf: 'Downloaded daily sales report (PDF)'
    },
    {
      id: 'weekly',
      periodKey: 'week',
      title: 'Weekly Sales Report',
      period: 'Last 7 days',
      data: weekly,
      growthRef: 'prior week',
      downloadCsv: () => downloadWeeklyReport(reportData, orders, payments, brandName),
      downloadPdf: () => downloadWeeklySalesPdf(reportData, orders, payments, WHITE_LABEL_CONFIG),
      logCsv: 'Downloaded weekly sales report (CSV)',
      logPdf: 'Downloaded weekly sales report (PDF)'
    },
    {
      id: 'monthly',
      periodKey: 'month',
      title: 'Monthly Sales Report',
      period: 'Last 30 days',
      data: monthly,
      growthRef: 'prior 30 days',
      downloadCsv: () => downloadMonthlyReport(reportData, orders, payments, brandName),
      downloadPdf: () => downloadMonthlySalesPdf(reportData, orders, payments, WHITE_LABEL_CONFIG),
      logCsv: 'Downloaded monthly sales report (CSV)',
      logPdf: 'Downloaded monthly sales report (PDF)'
    }
  ];

  const highlightedReport =
    period === 'today' ? 'daily' : period === 'month' ? 'monthly' : 'weekly';

  const salesHistory = [...getOrdersForPeriod(reportData, period)].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  function handleExportCsv(report) {
    report.downloadCsv();
    logActivity(report.logCsv);
  }

  function handleExportPdf(report) {
    report.downloadPdf();
    logActivity(report.logPdf);
  }

  function handleOrderSummaryCsv() {
    downloadOrderSummaryReport(reportData, orders, brandName);
    logActivity('Downloaded order summary report (CSV)');
  }

  function handleOrderSummaryPdf() {
    downloadOrderSummaryPdf(reportData, orders, WHITE_LABEL_CONFIG);
    logActivity('Downloaded order summary report (PDF)');
  }

  return (
    <main className="main aura-page mod-page">
      <ModuleHeader
        badge="Reports"
        title="Business Reports"
        description="Evaluate sales performance and monitor growth"
      />

      <div className="mod-filters">
        <div className="mod-chips">
          {PERIOD_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`mod-chip${period === tab.id ? ' active' : ''}`}
              onClick={() => setPeriod(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <ReportsCharts charts={charts} period={period} />

      <div className="mod-report-grid">
        {reports.map((r) => (
          <article
            key={r.id}
            className={`mod-report-card${highlightedReport === r.id ? ' mod-report-card--active' : ''}`}
          >
            <h2 className="mod-report-title">{r.title}</h2>
            <span className="mod-report-period">{r.period}</span>
            <div className="mod-report-stats">
              <div>
                <span className="mod-stat-label">Orders</span>
                <span className="mod-report-value">{r.data.count}</span>
              </div>
              <div>
                <span className="mod-stat-label">Revenue</span>
                <span className="mod-report-value mod-report-revenue">{formatCurrency(r.data.total)}</span>
              </div>
            </div>
            <p className={`mod-report-growth ${growthClass(r.data.growthPct ?? 0)}`}>
              {growthLabel(r.data.growthPct ?? 0, r.growthRef)}
            </p>
            <div className="mod-report-pay-split">
              <span>Cash {formatCurrencyDecimal(r.data.cashTotal ?? 0)}</span>
              <span>GCash {formatCurrencyDecimal(r.data.gcashTotal ?? 0)}</span>
              {(r.data.discountTotal ?? 0) > 0 && (
                <span>Discounts -{formatCurrencyDecimal(r.data.discountTotal)}</span>
              )}
            </div>
            <div className="mod-report-actions">
              <button type="button" className="mod-btn mod-btn-sm" onClick={() => handleExportCsv(r)}>
                CSV
              </button>
              <button type="button" className="mod-btn mod-btn-sm mod-btn-primary" onClick={() => handleExportPdf(r)}>
                PDF
              </button>
            </div>
          </article>
        ))}
      </div>

      <section className="mod-section">
        <div className="mod-section-head-row">
          <h2 className="mod-section-title">Order Summary Report</h2>
          <div className="mod-report-actions">
            <button type="button" className="mod-btn mod-btn-sm" onClick={handleOrderSummaryCsv}>
              CSV
            </button>
            <button type="button" className="mod-btn mod-btn-sm mod-btn-primary" onClick={handleOrderSummaryPdf}>
              PDF
            </button>
          </div>
        </div>
        <div className="mod-summary-grid">
          <div className="mod-summary-item"><span>Pending</span><strong>{orderSummary.pending}</strong></div>
          <div className="mod-summary-item"><span>Processing</span><strong>{orderSummary.processing}</strong></div>
          <div className="mod-summary-item"><span>Delivered</span><strong>{orderSummary.delivered}</strong></div>
          <div className="mod-summary-item"><span>Cancelled</span><strong>{orderSummary.cancelled}</strong></div>
          <div className="mod-summary-item"><span>Walk-in</span><strong>{orderSummary.walkIn}</strong></div>
          <div className="mod-summary-item"><span>Delivery</span><strong>{orderSummary.delivery}</strong></div>
          <div className="mod-summary-item"><span>Pickup</span><strong>{orderSummary.pickup}</strong></div>
          <div className="mod-summary-item"><span>Total</span><strong>{orderSummary.totalOrders}</strong></div>
        </div>
        <div className="mod-reports-chart-panel" style={{ marginTop: 14 }}>
          <header className="chart-block-header">
            <h3 className="chart-block-title">Status overview</h3>
          </header>
          <HorizontalBarChart data={charts.statusBreakdown} />
        </div>
      </section>

      <section className="mod-section">
        <h2 className="mod-section-title">Sales History</h2>
        <p className="mod-section-desc">
          Transactions for the selected period ({PERIOD_TABS.find((t) => t.id === period)?.label})
        </p>
        <div className="mod-table-wrap mod-table-wrap--sticky mod-sales-history-wrap">
          <table className="mod-table mod-table-compact mod-sales-history-table">
            <thead>
              <tr>
                <th>Date/Time</th>
                <th>Order</th>
                <th>Customer</th>
                <th>Type</th>
                <th>Payment</th>
                <th>Subtotal</th>
                <th>Discount</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {salesHistory.length === 0 ? (
                <tr>
                  <td colSpan={9} className="mod-table-empty">
                    No sales in this period.
                  </td>
                </tr>
              ) : (
                salesHistory.map((o) => {
                  const when = formatTableDateTime(o.createdAt);
                  const hasDiscount = (o.discountAmount ?? 0) > 0;
                  return (
                  <tr key={o.id}>
                    <td className="mod-datetime-cell">
                      <span className="mod-datetime-date">{when.date}</span>
                      <span className="mod-datetime-time">{when.time}</span>
                    </td>
                    <td><strong>{o.id}</strong></td>
                    <td>{o.customerName}</td>
                    <td><span className="mod-tag mod-tag--compact">{formatOrderType(o.type)}</span></td>
                    <td>
                      <span className={`mod-tag mod-tag--compact mod-tag--${o.paymentMethod ?? 'cash'}`}>
                        {(o.paymentMethod ?? 'cash').toUpperCase()}
                      </span>
                    </td>
                    <td className="mod-num-cell">{formatCurrencyDecimal(o.subtotal ?? o.total)}</td>
                    <td className={`mod-num-cell${hasDiscount ? ' mod-discount-cell' : ''}`}>
                      {hasDiscount ? `-${formatCurrencyDecimal(o.discountAmount)}` : '—'}
                    </td>
                    <td className="mod-num-cell"><strong>{formatCurrencyDecimal(o.total)}</strong></td>
                    <td><OrderStatusBadge status={o.status} /></td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <ShiftPanel />
    </main>
  );
}
