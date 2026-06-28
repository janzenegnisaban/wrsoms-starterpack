import BarChart from './charts/BarChart';
import HorizontalBarChart from './charts/HorizontalBarChart';

function findPeakLabel(data) {
  if (!data?.length) return null;
  const peak = data.reduce((best, entry) =>
    (entry.amount ?? 0) > (best.amount ?? 0) ? entry : best
  );
  return peak.amount > 0 ? peak.label : null;
}

export default function ReportsCharts({ charts, period }) {
  const revenueData =
    period === 'month' ? charts.weeklyTrend : charts.revenueTrend;
  const revenueTitle =
    period === 'month'
      ? 'Revenue (last 4 weeks)'
      : period === 'today'
        ? 'Revenue (last 7 days)'
        : 'Revenue (last 7 days)';

  const primaryTrend =
    period === 'today' ? charts.hourlyToday : revenueData;
  const primaryTitle = period === 'today' ? 'Hourly sales today' : revenueTitle;

  return (
    <section className="mod-section mod-reports-charts" aria-label="Sales charts">
      <div className="mod-reports-chart-grid">
        <article className="mod-reports-chart-panel">
          <header className="chart-block-header">
            <h3 className="chart-block-title">{primaryTitle}</h3>
            <span className="chart-block-hint">Hover bars for amount</span>
          </header>
          <BarChart data={primaryTrend} peakLabel={findPeakLabel(primaryTrend)} />
        </article>

        <article className="mod-reports-chart-panel">
          <header className="chart-block-header">
            <h3 className="chart-block-title">Orders by status</h3>
          </header>
          <HorizontalBarChart data={charts.statusBreakdown} />
        </article>

        <article className="mod-reports-chart-panel">
          <header className="chart-block-header">
            <h3 className="chart-block-title">Payment mix</h3>
          </header>
          <HorizontalBarChart
            data={charts.paymentMix}
            valueIsCurrency
          />
        </article>

        <article className="mod-reports-chart-panel">
          <header className="chart-block-header">
            <h3 className="chart-block-title">Order channels</h3>
          </header>
          <HorizontalBarChart data={charts.channelMix} />
        </article>
      </div>
    </section>
  );
}
