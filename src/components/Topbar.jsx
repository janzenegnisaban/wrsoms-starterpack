import { getInitials } from '../utils/format';
import { roleLabel } from '../config/roles';

export default function Topbar({ dateDisplay, shiftDisplay, userName, userRole, refreshing, onRefresh }) {
  const roleDisplay = roleLabel(userRole);

  return (
    <header className="topbar aura-dash-head">
      <div className="topbar-left">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">{dateDisplay}</p>
        {shiftDisplay && <p className="page-shift-meta">{shiftDisplay}</p>}
      </div>
      <div className="topbar-right">
        <button
          className={`btn-refresh aura-btn${refreshing ? ' spinning' : ''}`}
          onClick={onRefresh}
          disabled={refreshing}
          title="Refresh data"
          type="button"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="23 4 23 10 17 10" />
            <polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
          Refresh
        </button>
        <div className="user-badge">
          <div className="user-avatar">{getInitials(userName ?? roleDisplay)}</div>
          <span>{userName ?? roleDisplay}</span>
        </div>
      </div>
    </header>
  );
}
