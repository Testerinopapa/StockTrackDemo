# StockTrackDemo — proposed v1 release scope

**Objective:** Deliver a lightweight, browser-based inventory management application for small businesses to manage products, monitor stock, import and export records, and recover inventory data.

**Release baseline:** 29 November 2026. Phases 1–3 reflect the existing implementation at commit 092eca06b68d98f06942b2aaaabdc3eba5227032. Phase 4 and release checks are proposed additions, not previously approved requirements.

**Architecture:** React, TypeScript and Vite. Browser local storage; no server, account, paid API or database required. Inventory is specific to the browser, with JSON backup for recovery.

## Phase 1 — Core inventory

- [x] Create products with a name, SKU and starting quantity.
- [x] Edit and delete existing products, with deletion confirmation.
- [x] Search products by name or SKU and reject duplicate SKUs.
- [x] Increase and decrease quantities without allowing negative or invalid stock.
- [x] Persist inventory locally and preserve existing records during data migration.
- [x] Provide a responsive inventory dashboard with empty states.

## Phase 2 — Stock reporting

- [x] Display total products, total units, low-stock and out-of-stock counts.
- [x] Configure a low-stock threshold per product.
- [x] Filter inventory by stock status.
- [x] Record timestamped stock movements and retain history after deletion.
- [x] Export filtered inventory as CSV.

## Phase 3 — Data management

- [x] Download a CSV template and preview bulk imports before confirmation.
- [x] Validate CSV data, update matching SKUs and add new products.
- [x] Download a JSON backup containing products and movement history.
- [x] Validate and restore JSON backups with confirmation before replacement.
- [x] Adjust stock by a configurable number of units.

## Phase 4 — Product organization and financial overview (proposed)

- [ ] Add product categories and category-based filtering.
- [ ] Add supplier records and associate products with suppliers.
- [ ] Add validated purchase and selling prices, with a consistent currency.
- [ ] Display inventory cost valuation and potential sales value using current quantities and prices.

## Quality assurance and release

- [x] Provide automated inventory and data-transfer unit tests; Phase 3 CI passed.
- [x] Produce a successful TypeScript and Vite production build; Phase 3 CI passed.
- [ ] Complete end-to-end browser testing of core, reporting, import and recovery workflows, including new Phase 4 features.
- [ ] Verify mobile usability, keyboard navigation and accessible labels; resolve release-blocking issues.
- [ ] Deploy the production app to a public HTTPS URL and verify the live workflows.

## Acceptance and scope boundaries

A release is ready when every agreed checklist item is satisfied, relevant automated checks pass, and browser and deployment acceptance checks are recorded. Checked implementation items reflect source code evidence, not independent end-to-end verification. The checklist weights every item equally; its completion percentage is not an estimate of development effort or elapsed time.

User accounts, cloud synchronization, multi-user permissions, payment processing, barcode hardware, accounting integrations and multi-warehouse inventory are excluded from this proposed v1 scope.

## Evidence

- Phase 1: https://github.com/Testerinopapa/StockTrackDemo/commit/6869abcb46112cee08109674f13054b0cf10be4e
- Phase 2: https://github.com/Testerinopapa/StockTrackDemo/commit/d9bf9abf1b485c093ae33da3642d196489c6f551
- Phase 3: https://github.com/Testerinopapa/StockTrackDemo/commit/092eca06b68d98f06942b2aaaabdc3eba5227032
- Phase 3 CI: https://github.com/Testerinopapa/StockTrackDemo/actions/runs/46284435774
