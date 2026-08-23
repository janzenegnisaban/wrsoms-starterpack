import { useAuth } from '../../context/AuthContext';
import { useShift } from '../../context/ShiftContext';
import { useLogoutFlow } from '../../context/LogoutFlowContext';
import { WHITE_LABEL_CONFIG } from '../../config/whiteLabel';
import { getNavItemsForRole } from '../../config/navigation';

function NavIcon({ type }) {
  const p = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2 };

  switch (type) {
    case 'grid':
      return (
        <svg {...p}>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      );
    case 'pos':
      return (
        <svg {...p}>
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
        </svg>
      );
    case 'cart':
      return (
        <svg {...p}>
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
      );
    case 'users':
      return (
        <svg {...p}>
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
        </svg>
      );
    case 'pay':
      return (
        <svg {...p}>
          <line x1="12" y1="1" x2="12" y2="23" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      );
    case 'chart':
      return (
        <svg {...p}>
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      );
    case 'tag':
      return (
        <svg {...p}>
          <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
          <line x1="7" y1="7" x2="7.01" y2="7" />
        </svg>
      );
    case 'settings':
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
        </svg>
      );
    default:
      return null;
  }
}

export default function AuraSidebar({ activePage, onNavigate, mobileOpen = false, onClose }) {
  const { user } = useAuth();
  const { isShiftOpen, currentShift } = useShift();
  const { requestLogout } = useLogoutFlow();
  const navItems = getNavItemsForRole(user?.role ?? 'staff');

  function handleNav(page) {
    onNavigate(page);
    onClose?.();
  }

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="aura-nav-backdrop"
          aria-label="Close menu"
          onClick={onClose}
        />
      )}
      <aside className={`aura-sidebar${mobileOpen ? ' aura-sidebar--open' : ''}`}>
        <div className="aura-brand">
          <div className="aura-brand-mark">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
            </svg>
          </div>
          <div className="aura-brand-text">
            <span className="aura-brand-name">{WHITE_LABEL_CONFIG.brandName}</span>
            <span className="aura-brand-sub">Water Station POS</span>
          </div>
        </div>

        <nav className="aura-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`aura-nav-item${activePage === item.id ? ' active' : ''}`}
              onClick={() => handleNav(item.id)}
            >
              <span className="aura-nav-icon">
                <NavIcon type={item.icon} />
              </span>
              <span className="aura-nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="aura-sidebar-foot">
          <div className="aura-station-pill">
            <span className="aura-station-dot" />
            {WHITE_LABEL_CONFIG.stationName}
          </div>
          {isShiftOpen && (
            <p className="aura-sidebar-shift">{currentShift?.id ?? 'Shift open'}</p>
          )}
          <button
            type="button"
            className="aura-sidebar-logout"
            onClick={requestLogout}
            title="End shift, download PDF report, and log out"
          >
            Log out
          </button>
        </div>
      </aside>
    </>
  );
}
