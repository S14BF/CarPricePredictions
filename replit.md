# Used Car Price Analyzer & Prediction System

A web app for the Indian used-car market that predicts resale prices, compares two cars, shows market analysis with charts, surfaces market insights, recommends cars by budget, and tracks per-device search history.

## Stack
- Frontend: React + Vite + Tailwind v4 + shadcn-style UI + recharts + wouter (artifact: `car-price-analyzer`)
- API: Express + TypeScript (artifact: `api-server`, mounted at `/api`)
- DB: PostgreSQL via Drizzle ORM (`@workspace/db`)
- API contract: OpenAPI in `lib/api-spec/openapi.yaml`, generated React Query hooks (`@workspace/api-client-react`) and zod validators (`@workspace/api-zod`) via Orval

## Domain
- Prices in Indian Rupees (₹), formatted with lakh notation
- CURRENT_YEAR = 2026 (used by predictor and seed)
- Search history scoped by `deviceId` (UUID stored in browser localStorage — no auth)

## Key files
- `lib/db/src/schema/cars.ts` — `cars` and `search_history` tables
- `artifacts/api-server/src/lib/predictor.ts` — pricing model (age × kms × owner × fuel × transmission factors against brand/model average)
- `artifacts/api-server/src/routes/{cars,predict,compare,market,history}.ts`
- `scripts/src/seed-cars.ts` — seeds 240 listings across 40 Indian-market models
  - run with `pnpm --filter @workspace/scripts run seed-cars` (idempotent — skips if rows exist)
- `artifacts/car-price-analyzer/src/pages/{dashboard,predict,compare,market,history}.tsx`
- `artifacts/car-price-analyzer/src/components/layout.tsx` — shared sidebar + theme toggle
- `artifacts/car-price-analyzer/src/lib/helpers.ts` — `formatINR` and `getDeviceId`

## Endpoints
- `GET /api/cars/options` — brands, models, fuel/transmission/owner enums, dataset stats
- `GET /api/cars/models?brand=` — models for a brand
- `POST /api/predict` — price prediction (saves history when `deviceId` given)
- `POST /api/compare` — compare two cars with winner + summary
- `GET /api/market/insights` — cheapest, most expensive, best resale, most listed brands
- `GET /api/market/analysis` — filtered listings + price-by-brand/fuel/year + demand trend
- `GET /api/market/depreciation?brand&model` — depreciation curve
- `GET /api/market/budget?budget=` — cars near a target budget
- `GET/DELETE /api/history` and `DELETE /api/history/:id` — per-device history

## Notes
- Codegen: any change to `openapi.yaml` requires `pnpm --filter @workspace/api-spec run codegen` (do not change `title: Api`).
- DB migrations: `pnpm --filter @workspace/db run push`.
- No emojis in UI.
