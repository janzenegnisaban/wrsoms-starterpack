import { formatCurrency } from '../../utils/format';

export default function BarChart({ data = [], formatValue = formatCurrency, peakLabel = null }) {
  const amounts = data.map((d) => d.amount ?? 0);
  const maxAmount = Math.max(...amounts, 1);

  return (
    <div className="chart-container">
      {data.map((entry) => {
        const amount = entry.amount ?? 0;
        const heightPct = Math.round((amount / maxAmount) * 100);
        const isPeak = peakLabel != null && entry.label === peakLabel;

        return (
          <div key={entry.label + (entry.sublabel ?? '')} className="chart-bar-group">
            <div
              className={`chart-bar${isPeak ? ' chart-bar--peak' : ''}`}
              style={{ height: `${Math.max(heightPct, amount > 0 ? 4 : 0)}%` }}
              data-value={formatValue(amount)}
              title={`${entry.label}${entry.sublabel ? ` (${entry.sublabel})` : ''}: ${formatValue(amount)}`}
            />
            <span className={`chart-label${isPeak ? ' chart-label--peak' : ''}`}>{entry.label}</span>
          </div>
        );
      })}
    </div>
  );
}
