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
| Create New Order | ✓ via Sales panel or **+ Create New Order** button |
| Walk-in Orders | ✓ Waiting queue |
| Delivery Orders | ✓ Delivery queue; checkout requires registered customer + address |
| Order Status (Pending, Processing, Delivered, Cancelled) | ✓ dropdown + quick actions |
| Status audit trail | ✓ `statusUpdatedAt` + `statusHistory[]` on each change |
| Fulfillment queues (Waiting, Delivery, Pickup) | ✓ |
| Order History | ✓ **History** tab — delivered/cancelled orders for current shift |
| Staff-only access | ✓ Admin uses Reports for cross-period order data |

**Delivery checkout:** registered customer with a delivery address required; inline warning if missing.

**New Refill** from Customers preloads customer with order type **Pickup**.

**Dashboard:** pending order rows link to Orders page.

### Payments — `PaymentsPage.jsx`
| Feature | Status |
|---------|--------|
| Cash Payments | ✓ |
| GCash Payments | ✓ |
| Payment Recording | ✓ |
| Payment History | ✓ |

Shift expected drawer cash includes **cash sales only** — GCash collections are tracked separately and do not affect over/short.

### Reports — `ReportsPage.jsx`
| Feature | Status |
|---------|--------|
| Daily Sales Report | ✓ |
| Weekly Sales Report | ✓ |
| Monthly Sales Report | ✓ |
| Order Summary Report | ✓ |

Revenue includes all **non-cancelled** orders (including pending walk-in POS sales). Reports page includes dashboard-style charts (revenue trend, hourly sales, status, payment mix, channels), period selector (Today / 7 days / 30 days), and **CSV + PDF** export per report. Admin-only access.

### Security — `LoginPage.jsx` · `SettingsPage.jsx`

| Account | Username | Password | Role |
|---------|----------|----------|------|
| **Admin 1** | `admin1` | `admin123` | Admin (full access) |
| **Staff 1** | `staff1` | `staff123` | Staff |
| **Staff 2** | `staff2` | `staff123` | Staff |
| **Staff 3** | `staff3` | `staff123` | Staff |

| Feature | Status |
|---------|--------|
| Admin Account | ✓ |
| Staff Accounts (×3) | ✓ |
| Username & Password Login | ✓ |
| Admin Change Password (Settings) | ✓ admin only |
| User Activity Tracking | ✓ |

Passwords are **hashed locally** (PBKDF2) in browser storage. Activity log persists in `localStorage` and includes login, logout, and failed login attempts. Admin-only pages: **Payments**, **Reports**, **Settings**. Legacy `owner1` accounts auto-migrate to `admin1` on first load.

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
7. **Discount** — optional None, ₱ Off, or % Off before payment.
8. **Payment** — Cash or GCash at checkout. For GCash, staff must enter the **reference number from the customer's GCash receipt** (for owner verification in GCash transaction history). Manual recording also available on Payments page.
9. **Receipt** — shown after each completed order (print or open drawer).
10. **Complete Order** → confirm summary → order saved.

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

From **Customers** page, **New Refill** on any row opens **Sales** with that customer pre-loaded and order type set to **Pickup**.

### Orders — fulfillment queues

| Queue | Shows |
|-------|--------|
| **All** | Every order |
| **Waiting** | Walk-in orders pending or processing |
| **Delivery** | Active delivery orders |
| **Pickup** | Active pickup orders |
| **History** | Delivered and cancelled orders this shift |

Quick actions: **Start** → **Done** / **Delivered** / **Picked up** based on order type.

---

## Sales transactions

Track all sales transactions accurately — income record and daily activity.

| Checklist | Status | Where |
|-----------|--------|-------|
| **Record Sales** | ✓ | POS checkout (`AuraOrderPanel`) — order + payment saved on Complete Order |
| **View Sales History** | ✓ | **Reports** page — Sales History table filtered by Today / 7 days / 30 days (admin only) |
| **Daily Sales Summary** | ✓ | **Dashboard** — Today's Sales section (calendar day, all roles) |
| **Basic Discount Recording** | ✓ | POS checkout — fixed ₱ off or % off before payment |

### Order fields (persisted)

| Field | Description |
|-------|-------------|
| `subtotal` | Sum of line items before discount |
| `discountType` | `none` · `fixed` · `percent` |
| `discountValue` | Raw input (e.g. 10 for ₱10 or 10%) |
| `discountAmount` | Computed peso amount deducted |
| `total` | Amount charged (`subtotal − discountAmount`) |

Payment `amount` always matches `order.total`. Discount appears on receipt, CSV/PDF exports, and sales history.

### Discount rules (POS)

- **None** — no discount; `total = subtotal`
- **₱ Off** — fixed amount, capped at subtotal
- **% Off** — percentage 0–100, rounded to centavos, capped at subtotal

### Staff vs admin

| Role | Record sales | Daily summary | Full sales history |
|------|--------------|---------------|-------------------|
| Staff | POS | Dashboard — Today's Sales | — |
| Admin | POS | Dashboard — Today's Sales | Reports — Sales History |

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

### Shift Performance (KPI grid)

| | |
|---|---|
| **Shows** | Shift sales revenue, orders this shift, pending orders, active customers |
| **Logic** | Orders where `shiftId` matches the open drawer session |
| **Component** | `KpiGrid` · `KpiCard` |

---

### Today's Sales (calendar day)

| | |
|---|---|
| **Shows** | Order count, revenue, cash/GCash split, discounts given, recent transactions |
| **Logic** | All non-cancelled orders for the current calendar day (all shifts) |
| **Component** | `DailySalesSummary` |
| **Note** | Distinct from shift KPIs above — does not reset when drawer opens |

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
    ├── DailySalesSummary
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
