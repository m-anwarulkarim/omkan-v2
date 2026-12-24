# OMKAN v2

This repository contains a runnable platform foundation and the evidence-led plan for rebuilding the live `install` application. It is not feature-parity complete and has not been deployed to the VPS.

## What exists now

- Go API with liveness, readiness and public asset configuration endpoints.
- PostgreSQL migration runner with advisory locking and migration checksums.
- Redis connection and readiness check.
- Go-owned identity API: login, refresh, logout and current user, with Argon2id passwords, Laravel bcrypt verification and refresh rotation. A protected admin overview endpoint reads current database counts.
- Selected catalog, cart, order-read, rider job, admin moderation and Steadfast booking APIs. Their implementation state is in the [backend record](./docs/completed/31_BACKEND_IMPLEMENTATION_PROGRESS.md); remaining work is in the [backend plan](./docs/plans/33_BACKEND_DELIVERY_PLAN.md).
- Account self-service, email verification, seller/rider applications and staff access APIs. Current behavior is in the [account record](./docs/completed/32_ACCOUNT_BACKEND.md).
- Next.js App Router frontend with separate Admin, Seller, Rider and Customer entry pages. Admin setup has separate Database, Cache, Storage, CDN, Security and Integrations pages. These are foundation pages, not operational dashboards.
- Docker Compose for API, web, PostgreSQL, Redis and Nginx. Only the Nginx port binds to localhost.
- Object storage/CDN environment contract. Upload processing and CDN provisioning are not implemented.

## Local setup

1. A local, ignored `.env` has been generated with random secrets. For a new machine, copy `.env.example` to `.env` and replace the sample passwords and JWT secret. Keep the database and Redis passwords consistent in their URLs. URL-encode reserved characters in URLs. Use different secrets on the VPS.
2. Run `docker compose up --build -d` from this directory.
3. Visit `http://localhost:8080`; check `http://localhost:8080/api/v1/health/ready` for `{"status":"ready"}`.
4. Inspect startup with `docker compose logs migrate api web proxy`.

The frontend can also run with `cd frontend`, `npm ci`, `npm run dev`; the API can run with `cd backend`, `go run ./cmd/api` once PostgreSQL and Redis are available and the environment is configured.

## Important boundaries

The Admin, Seller, Rider and Customer pages are preview scaffolds. They are not connected to the new backend APIs and contain no real customer or business data. The Go backend has selected role-protected routes, but the wider business APIs, permission checks, database integration tests and operational security review remain to be built. See the [identity record](./docs/completed/30_BACKEND_AUTH_FOUNDATION.md) and [backend record](./docs/completed/31_BACKEND_IMPLEMENTATION_PROGRESS.md) for implemented routes and limits.

No live data has been migrated. SQL migrations define platform infrastructure, 160 source staging tables and target domain tables for the documented roles; none has been executed on a running database here. Use the [documentation map](./docs/README.md) to reach separate [completed records](./docs/completed/README.md) and [plans](./docs/plans/README.md). The [database execution plan](./docs/plans/35_DATABASE_EXECUTION.md) covers migration and import; [target schema](./docs/plans/29_TARGET_DATABASE_SCHEMA.md) covers role tables.

Database SQL, source manifest, generation and reconciliation live together in [database/](./database/README.md). Run `node database/tools/generate-legacy-schema.mjs --check` to verify the generated source schema. The read-only MySQL importer is `backend/cmd/import-legacy`; its execution steps are in the [database execution plan](./docs/plans/35_DATABASE_EXECUTION.md). It is intentionally not part of automatic Compose startup.

