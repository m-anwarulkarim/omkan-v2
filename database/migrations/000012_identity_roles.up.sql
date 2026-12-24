-- Shared role codes used by the Go API. The user/role assignments remain data,
-- not bootstrap defaults; this migration creates no accounts.
INSERT INTO identity.roles (code, label, is_system) VALUES
    ('customer', 'Customer', true),
    ('seller', 'Seller', true),
    ('rider', 'Rider', true),
    ('admin', 'Admin', true),
    ('super_admin', 'Super admin', true)
ON CONFLICT (code) DO NOTHING;
