-- Product-wise shipping in the live install source is a product charge,
-- optionally multiplied by cart quantity. Keep it explicit and currency-bound.
CREATE TABLE shipping.product_rules (
    product_id uuid PRIMARY KEY REFERENCES catalog.products(id) ON DELETE RESTRICT,
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    amount_minor bigint NOT NULL CHECK (amount_minor >= 0),
    multiply_by_quantity boolean NOT NULL DEFAULT false,
    updated_by uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- This was the observed live mode at the dated source audit. A future admin
-- setting may change it; the quote handler refuses unsupported modes.
INSERT INTO system_settings(key,value) VALUES
 ('shipping_type','"product_wise_shipping"'::jsonb)
ON CONFLICT(key) DO NOTHING;

INSERT INTO identity.permissions(code,description) VALUES
 ('admin.shipping.manage','Manage product shipping charges')
ON CONFLICT(code) DO NOTHING;

INSERT INTO identity.role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM identity.roles r JOIN identity.permissions p ON p.code='admin.shipping.manage'
WHERE r.code='admin'
ON CONFLICT(role_id,permission_id) DO NOTHING;
