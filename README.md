# Water Station POS — Dashboard

White-label water station point-of-sale dashboard built with **React**, **Vite**, and **Electron** (desktop executable).

## Quick Start

### Install dependencies

```bash
npm install
```

### Run in browser (development)

```bash
npm run dev
```

Open `http://localhost:5173`

### Run as desktop app (development)

```bash
npm run electron:dev
```

Starts Vite dev server and opens the Electron window.

### Build Windows executable

```bash
npm run electron:build:win
```

Installer output goes to the `release/` folder.

## Documentation

See **[documentation.md](./documentation.md)** for a full explanation of each dashboard tab, business logic, formulas, and data flow.

## Dashboard Sections

| Section | Description |
|---------|-------------|
| **Today's Sales** | Total revenue for the current day with trend vs yesterday |
| **Total Orders Today** | Order count breakdown (refill vs new jug) |
| **Pending Orders** | Orders awaiting fulfillment with priority |
| **Active Customers** | Customers with activity today |
| **Low Stock Alerts** | Inventory items below minimum threshold |
| **Quick Business Overview** | Gallons sold, avg order, hourly sales chart |

## White-Label Customization

**Brand & station** — `src/config/whiteLabel.js`:

```js
export const WHITE_LABEL_CONFIG = {
  brandName: 'Your Brand Name',
  stationName: 'Branch Name',
  currency: 'PHP',
  currencySymbol: '₱'
};
```

**Colors** — `src/index.css` → `:root` CSS variables.

**Mock data** — `src/data/mockData.js` (replace with API later).

## Project Structure

```
WRSOMS/
├── documentation.md       # Tab explanations & business logic
├── electron/
│   └── main.cjs           # Electron main process
├── src/
│   ├── components/        # UI components
│   ├── config/            # White-label settings
│   ├── data/              # Mock data
│   ├── pages/             # Dashboard page
│   ├── utils/             # Formatters
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
└── vite.config.js
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Vite dev server (browser) |
| `npm run build` | Production web build → `dist/` |
| `npm run electron:dev` | Desktop app in dev mode |
| `npm run electron:build:win` | Windows `.exe` installer |

## Next Steps

- Connect `src/data/mockData.js` to a real API or local database
- Enable remaining sidebar modules (Orders, Customers, Inventory, Reports, Settings)
- Add app icon at `public/icon.ico` for branded installer
