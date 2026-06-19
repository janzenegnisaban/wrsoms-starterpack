# Water Station POS — Documentation

Reference for the dashboard UI: what each section does, how it behaves, and which React file implements it.

---

## Contents

- [Overview](#overview)
- [Screen layout](#screen-layout)
- [Navigation tabs](#navigation-tabs)
- [Dashboard sections](#dashboard-sections)
- [React components](#react-components)
- [Configuration](#configuration)
- [Shared behavior](#shared-behavior)
- [Project structure](#project-structure)

---

## Overview

| | |
|---|---|
| **Purpose** | White-label water station point-of-sale |
| **Stack** | React · Vite · Electron |
| **Design** | Flat touch-friendly UI (`src/aura.css`) |
| **Layout** | Nav · 60% workspace · 40% Current Order (on Dashboard & Services) |
| **Auth** | Login required — admin / staff roles |
| **Branding** | White-label via `src/config/whiteLabel.js` |

---

## Core modules

### Customers — `CustomersPage.jsx`
| Feature | Status |
|---------|--------|
| Add Customer | ✓ |
| Edit Customer Information | ✓ |
| Gallon Nickname (name on jug) | ✓ |
| Registered Gallons (count on account) | ✓ |
| Customer List | ✓ |
| Contact Details (phone, email) | ✓ |
| Delivery Address | ✓ |
| Customer Search (nickname, name, phone) | ✓ |
| New Refill (start order from customer row) | ✓ |

### Orders — `OrdersPage.jsx`
| Feature | Status |
|---------|--------|
| Create New Order | ✓ via Current Order panel (gallon refill workflow) |
| Gallon Refill Qty & Price | ✓ in Current Order panel |
| Walk-in Orders | ✓ |
| Delivery Orders | ✓ |
| Order Status (Pending, Processing, Delivered, Cancelled) | ✓ |
| Fulfillment queues (Waiting, Delivery, Pickup) | ✓ |
| Quick status actions (Start, Done, Delivered) | ✓ |
| Order History | ✓ |

### Payments — `PaymentsPage.jsx`
| Feature | Status |
|---------|--------|
| Cash Payments | ✓ |
| GCash Payments | ✓ |
| Payment Recording | ✓ |
| Payment History | ✓ |

### Reports — `ReportsPage.jsx`
| Feature | Status |
|---------|--------|
| Daily Sales Report | ✓ |
| Weekly Sales Report | ✓ |
| Monthly Sales Report | ✓ |
| Order Summary Report | ✓ |

### Security — `LoginPage.jsx` · `SettingsPage.jsx`

| Account | Username | Password | Role |
|---------|----------|----------|------|
| **Owner 1** | `owner1` | `owner123` | Owner (full access) |
| **Staff 1** | `staff1` | `staff123` | Staff |
| **Staff 2** | `staff2` | `staff123` | Staff |
| **Staff 3** | `staff3` | `staff123` | Staff |

| Feature | Status |
|---------|--------|
| Owner Account | ✓ |
| Staff Accounts (×3) | ✓ |
| Username & Password Login | ✓ |
| Owner Change Password (Settings) | ✓ owner only |
| User Activity Tracking | ✓ |

---

## POS features

| Area | Description |
|------|-------------|
| **Service tiles** | Refill, jug, bottle, and add-on products |
| **Current Order** | Always-visible right panel on Dashboard & Services |
| **Order types** | Walk-in · Delivery · Refill Pickup |
| **Payments** | Cash · GCash · Credit |
| **Dashboard** | Today's Sales, Orders, Stock, Customers |
| **Categories** | Refills · New Jugs · Bottles · Add-ons |

### Current Order — gallon refill workflow

Used on **Dashboard** and **Services** (right 40% panel).

1. Staff searches by **gallon nickname**, **customer name**, or **phone** (Enter selects first match).
2. **Customer summary** shows registered gallons, phone, and delivery address.
3. Staff sets **refill quantity** (or **Refill all**) and **price per gallon** (default ₱40).
4. Staff chooses **Walk-in**, **Delivery**, or **Pickup**.
5. For **Delivery**: address shown + one-tap **Add delivery fee**.
6. Optional **Add other items** for bottles, new jug, etc.
7. **Payment** — cash only; enter received amount and change in footer.
8. **Receipt** — shown after each completed order (print or open drawer).
9. **Complete Order** → confirm summary → order saved.

### Shift, drawer & reports — `ReportsPage` · `ShiftPanel`

| Action | Description |
|--------|-------------|
| **Open Shift & Drawer** | Start shift with starting cash; drawer opens |
| **Open Drawer** | Manual drawer open during shift |
| **Close Shift & Download Report** | Count closing cash, close shift, download CSV |
| **Download Daily Report** | CSV of today's sales summary |
| **Past shifts** | Re-download closed shift reports |

Receipts print via browser or Electron print dialog. Cash drawer uses Electron signal when running as desktop app (simulated until hardware is connected).

**Walk-in customer:** use “Switch to walk-in customer” for anonymous sales.

### Customers — New Refill

From **Customers** page, **New Refill** on any row opens **Services** with that customer pre-loaded in Current Order.

### Orders — fulfillment queues

| Queue | Shows |
|-------|--------|
| **All** | Every order |
| **Waiting** | Walk-in orders pending or processing |
| **Delivery** | Active delivery orders |
| **Pickup** | Active pickup orders |

Quick actions: **Start** → **Done** / **Delivered** / **Picked up** based on order type.

---

## Screen layout

Desktop uses a **60% dashboard / 40% current order** split (after the left nav).

```
┌────────┬────────────────────────────────────┬──────────────────────────┐
│        │  Dashboard section (60%)           │  Current Order (40%)     │
│  Nav   │  KPIs · panels · charts            │  Customer · services     │
│        │                                    │  Cart · computed total   │
└────────┴────────────────────────────────────┴──────────────────────────┘
```

CSS variables: `--layout-dashboard: 60%` · `--layout-order: 40%` in `src/index.css`.

---

## Navigation tabs

| Tab | Description |
|:----|:------------|
| **Dashboard** | KPIs, alerts, daily overview |
| **Services** | Water service tiles → add to order |
| **Orders** | Track status, walk-in & delivery, history |
| **Customers** | Database, add/edit, search |
| **Payments** | Cash, GCash, record & history |
| **Reports** | Daily, weekly, monthly, order summary |
| **Settings** | Users, roles, activity log, logout |

---

## Dashboard sections

### Today's Sales

| | |
|---|---|
| **Shows** | Total revenue today, trend % vs yesterday, comparison subtitle |
| **Logic** | Sum paid/completed orders for the current calendar day |
| **Trend** | `(today − yesterday) ÷ yesterday × 100` |
| **Component** | `KpiCard` via `KpiGrid` |

---

### Total Orders Today

| | |
|---|---|
| **Shows** | Order count, trend %, refill vs new-jug split |
| **Logic** | Count orders where `created_at` is today |
| **Subtitle** | `{refill_count} refill · {new_jug_count} new jug` |
| **Component** | `KpiCard` via `KpiGrid` |

---

### Pending Orders

| | |
|---|---|
| **Shows** | Badge count, customer, items, amount, wait time, priority |
| **Logic** | `status = pending` · urgent sorted before standard |
| **Priority** | Urgent = bulk, institutional, or long wait |
| **Component** | `PendingOrdersPanel` |

---

### Active Customers

| | |
|---|---|
| **Shows** | Badge total, name, order count, last order, total spent |
| **Logic** | Customers with an order today or within active window (~7 days) |
| **Component** | `ActiveCustomersPanel` + `KpiCard` (count) |

---

### Low Stock Alerts

| | |
|---|---|
| **Shows** | Badge count, item name, current/min qty, bar, status label |
| **Logic** | Alert when `current ≤ minimum` |
| **Status** | **CRITICAL** — below 50% of min · **LOW** — at/below min |
| **Component** | `LowStockPanel` |

---

### Quick Business Overview

| | |
|---|---|
| **Shows** | Gallons sold, avg order, refill rate, deliveries, walk-ins, top product, peak hour |
| **Chart** | Hourly sales bars scaled to the busiest hour; hover shows amount |
| **Period** | Today |
| **Component** | `BusinessOverview` · `HourlyChart` |

---

## React components

```
App
├── Sidebar
└── Dashboard
    ├── Topbar
    ├── KpiGrid
    │   └── KpiCard × 4
    └── panels-grid
        ├── PendingOrdersPanel
        ├── LowStockPanel
        ├── BusinessOverview
        │   └── HourlyChart
        └── ActiveCustomersPanel
```

| Component | Path | Role |
|:----------|:-----|:-----|
| `App` | `src/App.jsx` | Root shell; applies brand to window title |
| `Sidebar` | `src/components/Sidebar.jsx` | Logo, navigation, station footer |
| `Dashboard` | `src/pages/Dashboard.jsx` | State, refresh, composes all sections |
| `Topbar` | `src/components/Topbar.jsx` | Title, date, refresh, user badge |
| `KpiGrid` | `src/components/KpiGrid.jsx` | Layout for four KPI cards |
| `KpiCard` | `src/components/KpiCard.jsx` | One metric with icon, value, trend |
| `PendingOrdersPanel` | `src/components/PendingOrdersPanel.jsx` | Pending order list |
| `LowStockPanel` | `src/components/LowStockPanel.jsx` | Inventory alerts |
| `ActiveCustomersPanel` | `src/components/ActiveCustomersPanel.jsx` | Active customer list |
| `BusinessOverview` | `src/components/BusinessOverview.jsx` | Stat grid + chart wrapper |
| `HourlyChart` | `src/components/HourlyChart.jsx` | Hourly sales bar chart |

### Supporting files

| File | Role |
|:-----|:-----|
| `src/data/mockData.js` | Sample KPIs, orders, stock, customers, chart data |
| `src/config/whiteLabel.js` | Brand name, station, currency |
| `src/utils/format.js` | Currency, initials, date helpers |
| `src/index.css` | Theme variables and layout styles |
| `electron/main.cjs` | Desktop window (dev + production) |

---

## Configuration

**Brand** — edit `src/config/whiteLabel.js`:

```js
export const WHITE_LABEL_CONFIG = {
  brandName: 'AquaFlow POS',
  stationName: 'Main Branch',
  currency: 'PHP',
  currencySymbol: '₱'
};
```

**Theme** — edit CSS variables in `src/index.css` (`--brand-primary`, `--bg-sidebar`, etc.).

**Mock data** — edit `src/data/mockData.js` until a real API is connected.

---

## Shared behavior

### Refresh

1. Button shows spinner and disables for 600ms.
2. Mock update: sales + random(0–499), orders + random(0–2).
3. KPI cards re-render.

In production, refresh should re-fetch all dashboard data from the API.

### Formatting

| Helper | Output example |
|:-------|:---------------|
| `formatCurrency` | ₱18,450 |
| `formatCurrencyDecimal` | ₱212.07 |
| `formatTodayDate` | Wednesday, June 17, 2026 |
| `getInitials` | Maria Santos → MS |

Locale: `en-PH` · Symbol from `currencySymbol`.

### Data flow

```
mockData.js  →  Dashboard.jsx (useState)  →  child components
                      ↑
                handleRefresh()
```

Replace `getInitialDashboardData()` with an API service (e.g. `src/services/dashboardApi.js`) when the backend is ready.

---

## Project structure

```
WRSOMS/
├── documentation.md      ← this file
├── README.md             ← install & run commands
├── electron/main.cjs
├── src/
│   ├── components/
│   ├── config/whiteLabel.js
│   ├── data/mockData.js
│   ├── pages/Dashboard.jsx
│   ├── utils/format.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
└── vite.config.js
```

For dev and build commands, see [README.md](./README.md).
