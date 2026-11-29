# StockTrack Demo
Lightweight React + TypeScript inventory manager. No server or account required.

## Features
- Product creation, editing, deletion, search and SKU validation
- Quantity tracking and configurable low-stock thresholds
- Stock-status filtering and summary counters
- Stock movement history with timestamps, including deleted products
- CSV export of the currently filtered inventory
- Local storage persistence, including migration of existing phase-one products

## Run locally
Requires Node.js 18 or newer.

```sh
npm install
npm run dev
npm test
npm run build
```

Data is browser-specific and is not synchronized across devices. Clearing browser storage removes inventory. Movement history begins with phase two; historical phase-one movements cannot be reconstructed.
