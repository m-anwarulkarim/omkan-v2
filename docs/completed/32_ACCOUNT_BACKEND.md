# Account backend implementation record

Updated 2026-12-24. The account code is organized in `backend/internal/modules/identity` (login, tokens, email codes, permissions), `backend/internal/modules/accounts` (self-service and applications), and `backend/internal/modules/admin` (staff and application decisions). Database changes are in `database/migrations/000014_account_security.up.sql` and `000015_admin_permissions.up.sql`. These files compile; PostgreSQL and SMTP runtime integration are not yet available.

## Implemented API

| Account | Backend behavior |
| --- | --- |
| Any authenticated account | `GET/PATCH /api/v1/me/profile`; `POST /api/v1/me/password`; `GET/DELETE /api/v1/me/sessions`; `DELETE /api/v1/me/sessions/{id}`. Password change and all-session logout increment `token_version`, so old access tokens fail immediately. |
| Customer | `POST /api/v1/auth/register`, `/verify-email`, `/resend-verification`, `/password/forgot`, `/password/reset`. Registration starts pending, grants the customer role and activates only after a valid email code. Password reset revokes existing sessions. SMTP must be configured; missing delivery configuration returns 503 and does not create an active account. |
| Seller applicant | `POST /api/v1/me/seller-application`; `GET /api/v1/me/applications`. Requires an active account with verified email. Creates pending seller profile and shop. Admin decision activates/rejects profile and shop together; approval grants seller role. |
| Rider applicant | `POST /api/v1/me/rider-application`; `GET /api/v1/me/applications`. Requires an active account with verified email. Creates a pending rider profile; admin approval grants rider role and activates the profile. |
| Admin | Permission-guarded user/order/moderation/courier routes. Admin can review seller and rider applicants and suspend/restore approved sellers and riders. Suspension revokes refresh sessions and old access tokens. |
| Super admin | Staff list and grant/revoke on an existing verified active user, account suspend/restore, Steadfast configuration. Staff grants/revocations are audited. A super admin cannot change its own staff grant or suspend itself through these routes. |

`identity.permissions` and `identity.role_permissions` back the current admin permission codes. `super_admin` bypasses individual permission checks; other admins require grants. This is a first permission set, not a complete mapping of the live Laravel permission catalogue.

## Email delivery contract

Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM`, and a separate 32+ character `OTP_SECRET` in deployment secrets. Port 465 uses TLS from connection; other ports require STARTTLS. Verification codes are eight random digits, HMAC hashed at rest, bound to email and purpose, valid for 10 minutes and limited to five attempts. Redis limits email sends by destination and IP. No password or SMTP secret is written to the documentation or API response.

## Verification performed

Go unit tests cover token version invalidation and code generation/binding. The API build, vet and static check of 17 migrations passed locally. PostgreSQL and SMTP integration have not run, so no production account flow has passed its release gate. The remaining tests and features are in the [backend delivery plan](../plans/33_BACKEND_DELIVERY_PLAN.md).
