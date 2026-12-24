# Platform foundation (2026-12-24)

## Implemented and verified locally

| Layer | Implemented | Verification |
| --- | --- | --- |
| Frontend | Next.js App Router, TypeScript, Tailwind, shadcn-compatible component layout, distinct setup and role pages, reduced-motion-friendly transitions | `npm ci`, `npm run build` passed; 15 static pages generated |
| Backend | Go HTTP server, JSON endpoints, signal-based graceful shutdown, config validation, PostgreSQL and Redis clients, tested JWT signing/verification utility | `go mod tidy`, `go test ./...` passed |
| Database | Platform migration, generated legacy staging for 160 source tables, domain target migrations for customer/seller/rider/admin workflows, read-only MySQL import CLI | Static schema/reference checks, generation coverage, importer compile and Go tests passed; PostgreSQL execution/data import not done; see [28](./28_DATABASE_IMPLEMENTATION.md) and [29](../plans/29_TARGET_DATABASE_SCHEMA.md) |
| Infrastructure | Compose services and Nginx same-origin proxy, private container network, database and Redis volumes; ignored local `.env` with generated secrets | `docker compose config --quiet` passed; Docker daemon was unavailable, so containers and SQL migration were not run |
| Shared assets | S3-compatible settings contract and CDN base URL helper | Configuration only; no bucket, upload API or CDN created |

## Layout and ownership

`backend/cmd` has separate API and migration executables. `backend/internal/platform` owns database, cache, HTTP and migration infrastructure. Current business API code lives under `backend/internal/modules/<domain>`. `frontend/src/app` owns routes; `frontend/src/modules` owns domain UI/data logic; `frontend/src/components/ui` holds reusable components.

The first migration has a unique `(scope,key)` constraint for idempotent writes. No transactional outbox publisher or worker is running yet.

The remaining VPS work is in the [backend delivery plan](../plans/33_BACKEND_DELIVERY_PLAN.md). Current API work is recorded in the [backend implementation record](./31_BACKEND_IMPLEMENTATION_PROGRESS.md).


