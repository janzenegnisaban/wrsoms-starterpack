function TrendIcon({ direction }) {
  if (direction === 'up') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <polyline points="18 15 12 9 6 15" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function KpiIcon({ iconClass }) {
  const props = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2 };

  switch (iconClass) {
    case 'sales':
      return (
        <svg {...props}>
          <line x1="12" y1="1" x2="12" y2="23" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      );
    case 'orders':
      return (
        <svg {...props}>
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      );
    case 'pending':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case 'customers':
      return (
        <svg {...props}>
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    default:
      return null;
  }
}

export default function KpiCard({ label, description, iconClass, variant, hero, data, format }) {
  const trendClass = data.trendDirection === 'up' ? 'up' : 'down';
  const trendPrefix = data.trendDirection === 'up' ? '+' : '';

  return (
    <article className={`kpi-card kpi-card--${variant}${hero ? ' kpi-card--hero' : ''}`}>
      <div className="kpi-card-accent" aria-hidden="true" />
      <div className="kpi-header">
        <div className={`kpi-icon ${iconClass}`}>
          <KpiIcon iconClass={iconClass} />
        </div>
        <span className={`kpi-trend ${trendClass}`}>
          <TrendIcon direction={data.trendDirection} />
          {trendPrefix}
          {Math.abs(data.trend)}%
        </span>
      </div>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{format(data.value)}</div>
      {description && <p className="kpi-desc">{description}</p>}
      <div className="kpi-sub">{data.subtitle}</div>
    </article>
  );
}
