# OMKAN v2 documentation map

**Purpose:** Keep the dated live `install` evidence, implemented v2 work and future plans distinct. Source and read-only live checks are dated 2026-12-24 (Asia/Dhaka).

- **Already coded and checked:** [Completed work index](./completed/README.md). This also links the completed live-source audits; an audit is not a completed v2 feature.
- **Remaining work:** [Plans index](./plans/README.md). These are tasks and completion gates, not implemented features.
- **Live source and target specifications:** Source audits are under `completed/source-audit/`; target specifications are under `plans/`. A target document is not an implementation record.

## Read in this order

| Phase | Document | Use it for |
| --- | --- | --- |
| Current state | [00_CURRENT_STATE_AUDIT.md](./completed/source-audit/00_CURRENT_STATE_AUDIT.md) | What exists on live and what was not verified. |
| Gaps | [23_LIVE_GAP_REGISTER.md](./plans/23_LIVE_GAP_REGISTER.md) | What this Hostinger pass filled and what still needs authenticated or transactional evidence. |
| Feature crosswalk | [24_FEATURE_SOURCE_CROSSWALK.md](./completed/source-audit/24_FEATURE_SOURCE_CROSSWALK.md) | Each major live domain, its source routes/views/tables, current evidence and target document. |
| Duplicate and readiness rules | [26_DOMAIN_OWNERSHIP_AND_READINESS.md](./plans/26_DOMAIN_OWNERSHIP_AND_READINESS.md) | One write owner per business fact, resolved design overlap and end-to-end readiness by layer. |
| Source evidence | [09_LIVE_SOURCE_INVENTORY.md](./completed/source-audit/09_LIVE_SOURCE_INVENTORY.md) | All 31 route files, view roots and exact 160 live table names. |
| Detailed source | [19_LIVE_ROUTE_DECLARATIONS.md](./completed/source-audit/19_LIVE_ROUTE_DECLARATIONS.md), [20_LIVE_VIEW_FILES.md](./completed/source-audit/20_LIVE_VIEW_FILES.md), [21_LIVE_BACKEND_CLASSES.md](./completed/source-audit/21_LIVE_BACKEND_CLASSES.md), [22_LIVE_MENU_LINKS.md](./completed/source-audit/22_LIVE_MENU_LINKS.md) | Route calls, all 1,102 views, controllers/models/services and sidebar destinations. |
| Source schema | [11_LIVE_DATABASE_SCHEMA.md](./completed/source-audit/11_LIVE_DATABASE_SCHEMA.md) | Every one of the 1,513 live MySQL columns, types and key flags. |
| Constraints | [25_LIVE_DATABASE_CONSTRAINTS.md](./completed/source-audit/25_LIVE_DATABASE_CONSTRAINTS.md) | Live indexes, foreign keys, table collations and tables without a primary index. |
| Live data/settings | [18_LIVE_CONFIGURATION_SNAPSHOT.md](./completed/source-audit/18_LIVE_CONFIGURATION_SNAPSHOT.md) | Dated counts for 160 tables, 312 setting names, addon/payment flags and safe selected values. |
| Folder structure | [01_FOLDER_STRUCTURE.md](./plans/01_FOLDER_STRUCTURE.md) | Proposed Go/Next.js module ownership and project layout. |
| Database | [03_DATABASE_SCHEMA.md](./plans/03_DATABASE_SCHEMA.md), [12_DATA_MIGRATION_PLAN.md](./plans/12_DATA_MIGRATION_PLAN.md), [17_TABLE_MIGRATION_CHECKLIST.md](./plans/17_TABLE_MIGRATION_CHECKLIST.md) | Target entities, all 160 lossless staging targets, final field mapping and reconciliation. |
| Backend | [02_BACKEND_API.md](./plans/02_BACKEND_API.md), [10_DOMAIN_WORKFLOWS.md](./plans/10_DOMAIN_WORKFLOWS.md), [13_INTEGRATION_CONTRACTS.md](./plans/13_INTEGRATION_CONTRACTS.md) | API ownership, state rules and provider boundaries. |
| Frontend | [04_FRONTEND_STORE.md](./plans/04_FRONTEND_STORE.md), [15_FRONTEND_PARITY.md](./completed/source-audit/15_FRONTEND_PARITY.md) | Store and account pages, UI/source coverage and acceptance cases. |
| Admin | [05_ADMIN_PANEL.md](./plans/05_ADMIN_PANEL.md), [08_ADMIN_LIVE_PARITY.md](./completed/source-audit/08_ADMIN_LIVE_PARITY.md), [16_ADMIN_MENU_INVENTORY.md](./completed/source-audit/16_ADMIN_MENU_INVENTORY.md) | Target routes, live gaps and exact sidebar labels. |
| Other panels | [06_SELLER_PANEL.md](./plans/06_SELLER_PANEL.md), [07_RIDER_PANEL.md](./plans/07_RIDER_PANEL.md) | Seller and rider workflows. |
| Release | [14_VERIFICATION_AND_ROLLOUT.md](./plans/14_VERIFICATION_AND_ROLLOUT.md) | Evidence, staging, cutover and rollback gates. |

## Status vocabulary

- **Live source:** Code, route or view exists in the deployed Laravel release.
- **Live configured:** Nonsecret state shows a feature/addon switched on or configured. This does not establish successful transactions.
- **Live tested:** An authorized workflow or provider transaction was observed end to end. This audit did not perform those tests.
- **V2 implemented:** Code and local checks recorded in [completed](./completed/README.md); this does not establish production readiness.
- **V2 target:** Planned business behavior in the target specifications and [plans](./plans/README.md).

## Change rule

Add new source discoveries to the relevant domain document and update the parity/checklist link. Never write API keys, customer/order records or payment details into this documentation. When implementing, replace each target statement with tested evidence and record the exact commit/date. See the [gap register](./plans/23_LIVE_GAP_REGISTER.md) before claiming live or v2 feature parity.

