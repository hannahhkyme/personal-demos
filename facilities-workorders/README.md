# Facilities Work Orders

Internal maintenance request tracker for Northwind Properties facilities. Requesters file work orders; the dispatcher assigns technicians and tracks them to completion.

All data is synthetic demo data, seeded in `src/data/seed.js` and kept in the browser's `localStorage`. Use **Reset demo data** in the footer to start over.

## Run it

```sh
npm install
npm run dev            # http://localhost:5173
npm run build && npm start   # production build on $PORT (default 4173)
```

## Where things live

| Path | What |
| --- | --- |
| `src/pages/` | Dashboard, work-order list, detail, new request, technicians |
| `src/lib/store.js` | Work-order storage and mutations |
| `src/lib/utils.js` | Dates, search, sorting, validation, CSV export |
| `src/data/seed.js` | Buildings, technicians and seed work orders |

Due dates are stored as `MM/DD/YYYY` strings, the format inherited from the original Access database export.

## Deploying

Merges to `main` redeploy the live app. Report bugs and change requests as GitHub issues.
