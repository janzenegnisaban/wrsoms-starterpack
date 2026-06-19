const SECTION_ICONS = {
  pending: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  stock: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  customers: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  overview: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  )
};

export default function DashboardSection({
  id,
  title,
  description,
  icon,
  badge,
  badgeVariant = 'default',
  variant,
  wide = false,
  children,
  footer
}) {
  return (
    <article
      id={id}
      className={`dash-panel dash-panel--${variant}${wide ? ' dash-panel--wide' : ''}`}
    >
      <header className="dash-panel-header">
        <div className="dash-panel-header-left">
          {icon && (
            <div className={`dash-panel-icon dash-panel-icon--${variant}`}>
              {SECTION_ICONS[icon]}
            </div>
          )}
          <div>
            <h2 className="dash-panel-title">{title}</h2>
            {description && <p className="dash-panel-desc">{description}</p>}
          </div>
        </div>
        {badge != null && (
          <span className={`dash-badge dash-badge--${badgeVariant}`}>{badge}</span>
        )}
      </header>
      <div className="dash-panel-body">{children}</div>
      {footer && <footer className="dash-panel-footer">{footer}</footer>}
    </article>
  );
}
