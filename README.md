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
| `hrms-extra.json`, `hrms-extra2.json`, `hrms-extra3.json` | Extra demo data loaded next to `hrms-data.json` (the second one adds 3 companies with their branches and departments, the third fills empty employee records) |
| `hx-org.js`, `hx-org.css` | Settings > HRMS Masters > Organization Chart |
| `hx.js`, `hx.css`, `hx-*.js/.css` | Recruitment, Onboarding, Assets, Admin Expenses, Facilities, Calendar, Contact book, Employees bars and company menus |
| `hx-payq.*`, `hx-export.*` | Quarterly payroll and salary slips; Export button and preview of every list |
| `hx-pay.*`, `hx-paydash.*`, `hx-sel.*`, `hx-files.*`, `hx-tree.js`, `hx-dd.*` | Dropdown lists, payroll dashboard, selection bar, document menus and the department lists |
| `ui-pattern.js/.css`, `add-employee.js` | Shared UI layer and the Add Employee form |


## Data

`hrms-data.json` is the demo database from the artifact (6 companies, plus 3 from `hrms-extra2.json`, 318 employees, attendance, payroll, loans, leave, medical). It is all demo data — `example.com` emails and `DEMO-` ID numbers. The app loads it into an in-browser Postgres on first open and auto signs in, so no login is needed.

## Rules for collaborators (and their Claude)

Read this before pushing any change.

1. **Never delete or replace `hrms-data.json`.** The artifact may not include it. Without it the app cannot start. When copying files from the artifact, copy only the app files and leave `hrms-data.json` as it is.
2. **Do not push straight to `main`.** `main` is the live site (Vercel deploys it automatically). Push to a new branch (for example `update/<your-name>-<short-change>`) and open a pull request. Aryan reviews and merges it.
3. **Copy files one by one.** Don't wipe the folder or use `git rm -r`. Add or overwrite only the files that changed in the artifact.
4. **Test before the pull request.** Run `npx serve .`, open the localhost link, and check that the app signs in by itself and the Employees page shows data.
5. **Describe the change** in the pull request: what changed, which page, and the artifact version it came from.
