# Project guidance

## Stack

- Node.js with Express 4 and `body-parser` for the HTTP server and JSON request bodies.
- Browser UI built with HTML, CSS, and vanilla JavaScript; API calls use `XMLHttpRequest`.
- Persistence is a local JSON file at `data/db.json`, accessed through `lib/store.js`.
- There is no frontend build step or test framework configured in `package.json`.

## Module map

- `server.js`, `config.js`: Express setup, static UI, route mounting, shop and business configuration.
- `public/`: POS and operational screens (`index.html`, `js/app.js`, `css/style.css`).
- `routes/`: HTTP endpoints for products/coupons, orders, customers/settlements, dashboard/pricing/reports/export.
- `lib/`: order and inventory logic; pricing, coupons, and tax; customer ledger; reports and invoice rendering; date utilities; JSON storage and audit log.
- `data/db.json`: current local products, customers, orders, settlements, and audit log.

## Commands

- `npm start` - runs `node server.js` and starts the HTTP server (port 3000 unless `PORT` is set).
- `npm test` - currently a placeholder that prints an error and exits with status 1; no test suite is configured.

## Change rules

- Write **characterization tests** before changing behaviour.
- Change only the module the ticket is about.
- Tests never touch `data/db.json`.
- Add no dependencies.
