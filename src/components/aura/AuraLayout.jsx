import AuraOrderPanel from './AuraOrderPanel';

export default function AuraLayout({
  children,
  showOrderPanel = true,
  pageTitle = 'POS',
  orderPanelOpen = false,
  onToggleOrderPanel,
  onOpenNav
}) {
  return (
    <div className="aura-shell">
      <header className="aura-mobile-bar" aria-label="Mobile navigation">
        <button
          type="button"
          className="aura-mobile-bar-btn"
          onClick={onOpenNav}
          aria-label="Open menu"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <span className="aura-mobile-bar-title">{pageTitle}</span>
        {showOrderPanel ? (
          <button
            type="button"
            className={`aura-mobile-bar-btn aura-mobile-bar-order${orderPanelOpen ? ' active' : ''}`}
            onClick={onToggleOrderPanel}
            aria-label={orderPanelOpen ? 'Close current order' : 'Open current order'}
            aria-expanded={orderPanelOpen}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
          </button>
        ) : (
          <span className="aura-mobile-bar-spacer" aria-hidden="true" />
        )}
      </header>

      <div className="aura-body">
        <div className={`aura-workspace${showOrderPanel ? '' : ' aura-workspace--full'}`}>
          {children}
        </div>
        {showOrderPanel && (
          <>
            {orderPanelOpen && (
              <button
                type="button"
                className="aura-order-backdrop"
                aria-label="Close current order"
                onClick={onToggleOrderPanel}
              />
            )}
            <AuraOrderPanel mobileOpen={orderPanelOpen} onCloseMobile={onToggleOrderPanel} />
          </>
        )}
      </div>

      {showOrderPanel && !orderPanelOpen && (
        <button
          type="button"
          className="aura-order-fab"
          onClick={onToggleOrderPanel}
          aria-label="Open current order"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          <span>Order</span>
        </button>
      )}
    </div>
  );
}
