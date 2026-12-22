# HRMS White

Static build of the HRMS web app (exported from the "HRMS WHITE COLORED" Claude artifact).
The whole backend runs in the browser: a Postgres engine (PGlite, `pg-wasm.js` + `pg-fs.js`)
and the HRMS API (`hrms-backend.js`) run inside a Web Worker (`hrms-worker.js`).

## No login
The app signs itself in as the demo user on load (see `$9()` in `assets/index-BTtVVDjW.js`)
and sends `#/login` straight to `#/dashboard`, so there is no login screen while the data loads.

## Run locally
Any static server works, for example:

```
npx serve .
# or
python3 -m http.server 8080
```

The first load downloads about 45 MB and seeds the database into the browser (IndexedDB),
so it takes a minute or two. Later loads are fast.

## Required data file
`hrms-data.json` (about 16 MB: database schema and seed data) must sit next to `index.html`.
Without it the database can't start, sign-in fails and the login page shows.

## Files
| File | What it is |
|---|---|
| `index.html`, `assets/` | App shell, main React bundle, CSS, fonts, images |
| `hrms-worker.js` | Worker that boots the database and serves API requests |
| `hrms-backend.js` | HRMS API (runs in the worker) |
| `pg-wasm.js`, `pg-fs.js` | Postgres engine for the browser |
| `hrms-data.json` | Schema + seed data (add this file) |
| `hx.js`, `hx.css`, `hx-*.js` | Recruitment, Onboarding, Assets and Admin Expenses modules |
| `ui-pattern.js/.css`, `add-employee.js` | Shared UI layer and the Add Employee form |
