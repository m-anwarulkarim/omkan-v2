# Catalog and stock backend slice

Updated 2026-12-24. The code lives in `backend/internal/modules/catalog/`: `http.go` serves public reads, `seller.go` creates and submits products, `seller_edit.go` reads/edits draft products, `stock.go` owns manual stock adjustments, and `admin_read.go` serves admin product review and stock history. Admin approval is in `backend/internal/modules/admin/moderation.go`. Migration `000016_catalog_write_permissions.up.sql` adds the admin stock permission and a case-insensitive SKU uniqueness guard.

## Current route behavior

| Route group | Implemented behavior |
| --- | --- |
| Public `GET /api/v1/catalog/*` | Active categories/brands and published product/variant reads with bounded pagination. |
| Seller `/api/v1/seller/products` | List/create a physical draft product with one variant and initial stock; read/edit/delete own draft or rejected product; submit a draft/rejected product for admin review. An approved, active seller shop is required for every write. |
| Seller `/api/v1/seller/variants/{variantID}/price` | Change price while the product is draft or rejected. |
| Seller and admin `/variants/{variantID}/stock-adjustments` | A positive or negative delta with an `Idempotency-Key`; row lock, one stock movement, bounds check against reserved stock and duplicate-key replay guard. Admin route requires `admin.catalog.stock`. |
| Seller and admin `GET /variants/{variantID}/stock-movements` | Paginated movement ledger. Seller reads require an approved active shop that owns the variant; admin reads require `admin.catalog.stock`. |
| Admin `GET /products` and `/products/{id}` | Paginated status/shop filtering and full product/variant/stock detail for review; requires `admin.products.review`. |
| Admin product decision | Pending physical product can be published only with an active variant, a matching product shipping rule and, for seller products, an approved active seller shop. |

The product creation transaction writes product, variant, balance and an initial stock movement together. New seller SKUs are normalized to uppercase; migration 16 also enforces case-insensitive uniqueness in PostgreSQL. Stock adjustments have a stable operation key and do not run twice when the same key and payload are retried.

Seller submission now requires the product-wise shipping rule recorded in [37](./37_PRODUCT_SHIPPING_QUOTES.md).

## Verification performed

Go unit tests, vet and API build pass. Admin approval and stock changes have no PostgreSQL integration test yet; the target schema has not been applied because the database is deferred. The remaining catalog features and tests are in the [backend delivery plan](../plans/33_BACKEND_DELIVERY_PLAN.md).
