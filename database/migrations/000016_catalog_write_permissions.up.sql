INSERT INTO identity.permissions(code,description) VALUES
 ('admin.catalog.stock','Adjust catalog stock with an audit ledger')
ON CONFLICT(code) DO NOTHING;

INSERT INTO identity.role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM identity.roles r JOIN identity.permissions p ON p.code='admin.catalog.stock'
WHERE r.code='admin'
ON CONFLICT(role_id,permission_id) DO NOTHING;

CREATE UNIQUE INDEX catalog_variants_sku_casefold_unique ON catalog.variants(lower(sku));
