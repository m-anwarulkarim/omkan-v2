-- Extend commerce.orders & commerce.price_adjustments for shared +/- price adjustments
ALTER TABLE commerce.orders
    ADD COLUMN IF NOT EXISTS original_total_minor bigint,
    ADD COLUMN IF NOT EXISTS price_adjustment_minor bigint NOT NULL DEFAULT 0;

UPDATE commerce.orders
SET original_total_minor = total_minor
WHERE original_total_minor IS NULL;

ALTER TABLE commerce.price_adjustments
    ADD COLUMN IF NOT EXISTS adjusted_by_user_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS adjusted_by_role text NOT NULL DEFAULT 'admin'
        CHECK (adjusted_by_role IN ('merchant','admin')),
    ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'applied'
        CHECK (status IN ('applied','pending_approval','rejected','reverted')),
    ADD COLUMN IF NOT EXISTS reverted_at timestamptz,
    ADD COLUMN IF NOT EXISTS reverted_by_user_id uuid REFERENCES identity.users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS commerce_price_adjustments_order_idx
    ON commerce.price_adjustments (order_id, created_at DESC);

INSERT INTO system_settings(key, value) VALUES
    ('orders.merchant_price_adjust_enabled', '"true"'::jsonb),
    ('orders.merchant_max_increase_pct', '"10"'::jsonb),
    ('orders.require_customer_approval_on_increase', '"true"'::jsonb)
ON CONFLICT (key) DO NOTHING;

INSERT INTO identity.permissions(code, description) VALUES
    ('admin.orders.manage', 'Manage order lifecycle, price adjustments, and invoices'),
    ('admin.payments.manage', 'Manage payment methods, offline proofs, and payouts'),
    ('admin.coupons.manage', 'Manage coupons and marketing campaigns'),
    ('admin.refunds.manage', 'Review and settle refund requests'),
    ('admin.reports.read', 'Read financial, sales, stock, and search reports'),
    ('admin.settings.manage', 'Manage global settings, module toggles, and localization'),
    ('admin.cms.manage', 'Manage CMS pages, blogs, banners, and media'),
    ('admin.support.manage', 'Manage support tickets, queries, and seller hub')
ON CONFLICT (code) DO NOTHING;

INSERT INTO identity.role_permissions(role_id, permission_id)
SELECT r.id, p.id
FROM identity.roles r
CROSS JOIN identity.permissions p
WHERE r.code = 'super_admin'
ON CONFLICT DO NOTHING;
