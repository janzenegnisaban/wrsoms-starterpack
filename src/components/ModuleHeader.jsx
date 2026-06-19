export default function ModuleHeader({ badge, title, description, action }) {
  return (
    <header className="mod-header">
      <div>
        {badge && <span className="aura-dash-badge">{badge}</span>}
        <h1 className="mod-title">{title}</h1>
        {description && <p className="mod-desc">{description}</p>}
      </div>
      {action && <div className="mod-header-action">{action}</div>}
    </header>
  );
}
