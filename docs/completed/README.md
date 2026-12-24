# Completed work and observed checks

These pages record files already written and checks already run. They distinguish source-code implementation from a feature tested against a running PostgreSQL database or live provider. No page here claims full `install` parity. The [source audits](./source-audit/00_CURRENT_STATE_AUDIT.md) document research completed on the live `install` system; they do **not** mean those features are implemented in v2.

| Area | Record |
| --- | --- |
| Platform | [Platform foundation](./27_PLATFORM_FOUNDATION.md) |
| Database code and static checks | [Database implementation](./28_DATABASE_IMPLEMENTATION.md) |
| Authentication | [Identity foundation](./30_BACKEND_AUTH_FOUNDATION.md) |
| All backend slices | [Backend implementation record](./31_BACKEND_IMPLEMENTATION_PROGRESS.md) |
| Account workflows | [Account backend](./32_ACCOUNT_BACKEND.md) |
| Catalog and stock | [Catalog backend](./34_CATALOG_BACKEND.md) |
| Customer addresses | [Address backend](./36_CUSTOMER_ADDRESSES.md) |
| Product-wise shipping and quotes | [Shipping and quote record](./37_PRODUCT_SHIPPING_QUOTES.md) |

## Completed source audits

Start with the [current-state audit](./source-audit/00_CURRENT_STATE_AUDIT.md), [feature crosswalk](./source-audit/24_FEATURE_SOURCE_CROSSWALK.md), [route inventory](./source-audit/19_LIVE_ROUTE_DECLARATIONS.md) and [live database schema](./source-audit/11_LIVE_DATABASE_SCHEMA.md). The other live-source inventories are in `source-audit/`.

Work still required is listed only in the [plans index](../plans/README.md).
