# Go identity and admin API foundation

Status: implemented in source on 2026-12-24. Go tests and vet pass locally. Database migrations and HTTP flows have not been exercised against PostgreSQL because the database environment is deferred until VPS setup. This is one backend slice, not complete backend or live feature parity.

## Choice and ownership

The Go API owns authentication and uses the existing `identity.users`, `identity.roles`, `identity.user_roles`, and `identity.refresh_tokens` schema. `golang.org/x/crypto/argon2` hashes new passwords with Argon2id. Imported Laravel bcrypt hashes can be verified through `golang.org/x/crypto/bcrypt`, then upgraded to Argon2id after a successful login. The existing Go JWT signer issues a short access token. Opaque refresh tokens are stored only as SHA-256 hashes in PostgreSQL. This avoids a separate TypeScript authentication service and a second user/session database.

## Implemented routes

| Route | Result |
| --- | --- |
| `POST /api/v1/auth/login` | Email and password in JSON; returns a 15-minute bearer access token and user summary. Sets a seven-day HTTP-only refresh cookie. Redis limits attempts per client IP to 10 per five minutes. |
| `POST /api/v1/auth/refresh` | Rotates the refresh token in a transaction and returns a new access token. Reuse of a rotated refresh token revokes its token family. |
| `POST /api/v1/auth/logout` | Revokes the supplied refresh token and clears the cookie. |
| `GET /api/v1/auth/me` | Requires a bearer token. Reads current user status and roles from PostgreSQL. |
| `GET /api/v1/admin/overview` | Requires a bearer token and current `admin` or `super_admin` role. Returns today's and total order counts, today's courier entries, pending seller/product/rider-cancellation/refund counts, and active customer count. Today uses `STORE_TIMEZONE` (default `Asia/Dhaka`). |

Error responses use `{ "success": false, "message": "..." }`. The access token is in the JSON body and should be held in memory by a future frontend client. The refresh token stays in a `SameSite=Strict` cookie scoped to `/api/v1/auth`; production sets `Secure`. Login, refresh and logout check an `Origin` header against `PUBLIC_APP_URL` when it is present. Redis and PostgreSQL failures stop login/session flows instead of granting access. Roles are checked from the database on each protected request, so disabling an account or removing a role takes effect without waiting for the access token to expire.

## First admin and local verification

The `bootstrap-admin` executable is implemented. It creates a `super_admin` role if needed and adds a user, while refusing an email that already exists. This command has not been run against the deferred database. Its execution steps are in the [database execution plan](../plans/35_DATABASE_EXECUTION.md).

Local checks: `cd backend`, `go test ./...`, `go vet ./...`. Unit tests cover password formats, invalid login, token rotation/replay, and immediate admin role revocation. PostgreSQL, Redis and frontend cookie integration have not been verified in this workspace.

The remaining identity and release work is in the [backend delivery plan](../plans/33_BACKEND_DELIVERY_PLAN.md).

