# BayLog

Mobile-first flat-rate technician logbook prototype.

## Run locally
Open `index.html` in a browser, or run `python -m http.server 8000` in this directory and visit http://localhost:8000.

## Publish on GitHub
Create a repository named `baylog`, upload these files to its root, then enable GitHub Pages from Settings > Pages, deploying from the main branch root.

## Features
- Editable repair orders and numbered labor lines
- Customer pay, warranty and internal categories
- Completion and payment dates per line
- Automatic totals, efficiency and projected gross earnings
- Local browser storage and JSON export
- Fictional 45-hour sample week

## Limitations
No server, authentication, cloud sync, import, pay-period filtering, partial payments or installable PWA yet. Dashboard totals cover all records; clock hours must match that period. Local storage is browser-specific and may be cleared. Do not enter sensitive customer information. This is a development prototype, not payroll software.
