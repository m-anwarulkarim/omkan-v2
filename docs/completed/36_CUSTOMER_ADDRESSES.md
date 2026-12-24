# Customer address backend implementation record

Updated 2026-12-24. Address writes are in `backend/internal/modules/addresses/`; public location lookups are in `backend/internal/modules/geo/`. Both are wired in `backend/internal/platform/httpserver/router.go`. They use the existing `identity.addresses` and `geo` tables, so no new migration was added.

| Route | Current behavior |
| --- | --- |
| `GET /api/v1/account/addresses` | Paginated list of only the current customer's addresses. |
| `GET /api/v1/account/addresses/{id}` | Customer-owned address detail. |
| `POST /api/v1/account/addresses` | Create an address after validating name, phone, fields and active country/state/city/area hierarchy. The first address becomes the shipping and billing default. |
| `PUT /api/v1/account/addresses/{id}` | Replace an owned address. Default changes serialize through a user-row lock to preserve the database's one-default constraints. |
| `DELETE /api/v1/account/addresses/{id}` | Remove an owned address; when it was a default, select a remaining address as fallback. |
| `GET /api/v1/geo/countries`, `/countries/{countryID}/states`, `/states/{stateID}/cities`, `/cities/{cityID}/areas` | Paginated active geography for an address form. Children of inactive parents are excluded. |

The handlers do not accept arbitrary columns or another user's address ID. Address changes use a transaction and lock the current user row before changing defaults. Static validation tests and the Go build/test suite pass. PostgreSQL runtime and concurrent-address integration tests have not run because the destination database is deferred. Shipping-rate selection, quote acceptance and checkout remain in the [backend plan](../plans/33_BACKEND_DELIVERY_PLAN.md).
