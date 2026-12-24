-- Read-only checks after target transformation. Review every mismatch before cutover.
SELECT name, applied_at FROM schema_migrations ORDER BY name;

-- Source-to-target links and unresolved staging rows by source table.
SELECT r.source_table, r.imported_rows, count(m.source_row_id) AS mapped_rows
FROM legacy.import_results r
LEFT JOIN legacy.id_map m ON m.source_table = r.source_table
GROUP BY r.source_table, r.imported_rows
ORDER BY r.source_table;

-- Daily order counts in the store timezone for the Admin dashboard.
SELECT (placed_at AT TIME ZONE 'Asia/Dhaka')::date AS store_date,
       count(*) AS orders, sum(total_minor) AS total_minor, currency
FROM commerce.orders
GROUP BY store_date, currency
ORDER BY store_date DESC, currency;

-- Orders without lines should be reviewed; some source states may be exceptional.
SELECT o.id, o.order_number
FROM commerce.orders o
LEFT JOIN commerce.order_items i ON i.order_id = o.id
GROUP BY o.id, o.order_number
HAVING count(i.id) = 0;

-- Wallet and point balances are derived from their single ledgers.
SELECT user_id, currency, sum(delta_minor) AS wallet_balance_minor
FROM loyalty.wallet_entries GROUP BY user_id, currency;
SELECT user_id, sum(delta_points) AS point_balance
FROM loyalty.point_entries GROUP BY user_id;

-- Financial and delivery totals should be compared with a fresh source snapshot.
SELECT currency, sum(amount_minor) AS captured_minor FROM payments.captures GROUP BY currency;
SELECT currency, sum(amount_minor) AS paid_out_minor FROM payments.disbursements WHERE status = 'paid' GROUP BY currency;
SELECT currency, sum(amount_minor) AS rider_cod_minor FROM riders.cod_collections GROUP BY currency;
SELECT currency, sum(cod_minor) AS courier_cod_minor FROM couriers.shipments GROUP BY currency;
