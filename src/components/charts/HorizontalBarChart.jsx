import { formatCurrencyDecimal } from '../../utils/format';

export default function HorizontalBarChart({
  data = [],
  maxValue,
  formatValue,
  valueIsCurrency = false
}) {
  const peak = maxValue ?? Math.max(...data.map((d) => d.value ?? 0), 1);
  const fmt =
    formatValue ??
    ((v) => (valueIsCurrency ? formatCurrencyDecimal(v) : String(v)));

  return (
    <div className="report-hbar-list">
      {data.map((entry) => {
        const value = entry.value ?? 0;
        const widthPct = peak > 0 ? Math.round((value / peak) * 100) : 0;
        return (
          <div key={entry.label} className="report-hbar-row">
            <span className="report-hbar-label">{entry.label}</span>
            <div className="report-hbar-track">
              <div
                className="report-hbar-fill"
                style={{
                  width: `${Math.max(widthPct, value > 0 ? 4 : 0)}%`,
                  backgroundColor: entry.color ?? 'var(--aura-primary)'
                }}
              />
            </div>
            <span className="report-hbar-value">{fmt(value)}</span>
          </div>
        );
      })}
      {data.length === 0 && <p className="mod-empty">No data for this period.</p>}
    </div>
  );
}
