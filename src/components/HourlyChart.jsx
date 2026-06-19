import { formatCurrency } from '../utils/format';

function hourNumber(str) {
  const match = str.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : null;
}

export default function HourlyChart({ data, peakHour }) {
  const maxAmount = Math.max(...data.map((s) => s.amount));
  const peakNum = hourNumber(peakHour);

  return (
    <div className="chart-container">
      {data.map((entry) => {
        const heightPct = Math.round((entry.amount / maxAmount) * 100);
        const isPeak = peakNum != null && hourNumber(entry.hour) === peakNum;

        return (
          <div key={entry.hour} className="chart-bar-group">
            <div
              className={`chart-bar${isPeak ? ' chart-bar--peak' : ''}`}
              style={{ height: `${Math.max(heightPct, 4)}%` }}
              data-value={formatCurrency(entry.amount)}
              title={`${entry.hour}: ${formatCurrency(entry.amount)}`}
            />
            <span className={`chart-label${isPeak ? ' chart-label--peak' : ''}`}>{entry.hour}</span>
          </div>
        );
      })}
    </div>
  );
}
