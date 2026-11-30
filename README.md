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

## Phase 3: data transfer
Download the CSV template, fill in Name, SKU, Quantity and Minimum stock, then select the CSV and confirm import. Matching SKUs are updated case-insensitively with absolute quantities; new SKUs are added. Invalid files are rejected before changes are made. CSV is a reporting/import format; use JSON backups for exact recovery, including movement history. Restore replaces all current inventory after confirmation. Stock adjustment amount controls how many units the plus/minus buttons change. Files are processed locally (10 MB limit).

## Phase 4: organization and valuation
Assign a category and optional supplier to products. Create, edit or delete supplier records (deletion unassigns products). Prices are optional, non-negative USD values stored as integer cents. Inventory cost and potential sales value show totals for priced stock, with missing-price counts; potential sales value is not realized revenue. CSV supports optional category, supplier name and USD price columns. Older CSV files preserve existing optional metadata. JSON backups preserve supplier contacts, product prices and history.

## Phase 5: browser release checks
Added Chromium end-to-end tests covering inventory CRUD, validation, search and filtering, stock history, persistence, suppliers, valuation, filtered CSV, import and backup restoration. A 360 px viewport test checks page overflow and keyboard focus. Edit actions have unique accessible names; scrollable tables are keyboard focusable; errors appear in a persistent live region. Run `npm run build`, `npx playwright install chromium` and `npm run test:e2e`. These automated checks do not constitute a full accessibility audit or a live deployment.
