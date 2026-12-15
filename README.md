# Fleet Dashboard

A demo web app for monitoring a fleet of RHEL hosts, built with
[PatternFly 6](https://www.patternfly.org/) and React.

> **All data is fictional sample data** (hosts, customers, advisories,
> contracts) defined in `src/data/`. Nothing connects to real systems.

## Features

- **Hosts** – filterable, sortable host table with a details panel
  (system info, resource usage, pending errata, subscription).
- **Patching** – errata advisories (expand a row to see affected hosts) and
  per-host patch compliance.
- **Subscriptions** – entitlement usage per customer, renewal dates, and
  over-capacity / expiring / expired warnings.
- Customer multi-select filter on every page.
- Light/dark theme that follows the OS setting, with a manual override.

## Running it

Requires Node.js 20+.

```bash
npm install
npm run dev      # dev server at http://localhost:5173 (auto-reloads)
npm run build    # production build into dist/
npm run lint     # lint the code
```

`dist/` is static files and can be served by any web server. The app uses
real URLs (`/hosts`, `/patching`, …), so the server must return `index.html`
for unknown paths, e.g. in nginx:

```nginx
location / {
    try_files $uri /index.html;
}
```

## Project layout

```
src/
├── App.tsx          layout (masthead, sidebar) + routes
├── pages/           one file per page
├── components/      shared UI: HostDetails, CustomerFilter, SummaryCard
├── data/            sample data: hosts, advisories, subscriptions
├── status.ts        shared label colors and thresholds
├── format.ts        date formatting
├── useSort.ts       table sorting hook
└── useTheme.ts      light/dark theme handling
```

Pending errata per host are calculated from `data/advisories.ts`, and
subscription usage from each host's `subscriptionId`, so all pages stay
consistent when the data changes.
