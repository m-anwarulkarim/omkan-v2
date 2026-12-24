-- Permission codes are the backend contract. Imported role assignments can be
-- mapped later without changing route policy.
INSERT INTO identity.permissions(code,description) VALUES
 ('admin.overview.read','Read administrative overview'),
 ('admin.accounts.read','Read account directory'),
 ('admin.orders.read','Read all orders'),
 ('admin.products.review','Review pending products'),
 ('admin.sellers.review','Review seller applications'),
 ('admin.sellers.manage','Suspend and restore sellers'),
 ('admin.riders.review','Review rider applications'),
 ('admin.riders.manage','Suspend and restore riders'),
 ('admin.couriers.read','Read courier configuration and shipments'),
 ('admin.couriers.book','Book and reconcile courier shipments')
ON CONFLICT(code) DO NOTHING;

INSERT INTO identity.role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM identity.roles r CROSS JOIN identity.permissions p
WHERE r.code='admin' AND p.code IN (
 'admin.overview.read','admin.accounts.read','admin.orders.read',
 'admin.products.review','admin.sellers.review','admin.sellers.manage',
 'admin.riders.review','admin.riders.manage','admin.couriers.read','admin.couriers.book')
ON CONFLICT(role_id,permission_id) DO NOTHING;
