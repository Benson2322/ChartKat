# ChartKat (CSV 一键出图)

Pure frontend MVP scaffold: React + Vite + TypeScript + Tailwind.

## Develop

1) Install deps (pnpm recommended)

   - pnpm install
   - pnpm dev

2) Open http://localhost:5173

## Routes

- `/` Home (upload/paste, examples, recent)
- `/recommend` Field typing + chart candidates
- `/edit/:id` Editor (config + canvas + insights)
- `/share/:token` Public read-only
- `/jobs` Jobs (mock)

## Next

- Wire CSV parsing, mapping, rule-based recommendations
- Add Vega-Lite rendering and export PNG/SVG

