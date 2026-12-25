-- 02: Identity — users, roles, user_roles, staff, addresses.
-- Depends on: 01_geo.sql (geo.countries, states, cities, areas).
-- Legacy users.user_type maps to roles: customer, seller, admin, delivery_boy.

BEGIN;

-- Users (password_hash carries over as-is; Laravel uses bcrypt which Go can verify)
INSERT INTO identity.users (legacy_id, name, email, phone, password_hash, status,
    email_verified_at, created_at, updated_at)
SELECT u.id::bigint,
       u.name,
       NULLIF(u.email, ''),
       NULLIF(u.phone, ''),
       u.password,
       CASE WHEN u.banned::int = 1 THEN 'suspended' ELSE 'active' END,
       CASE WHEN u.email_verified_at IS NOT NULL AND u.email_verified_at <> ''
            THEN u.email_verified_at::timestamptz ELSE NULL END,
       COALESCE(u.created_at::timestamptz, now()),
       COALESCE(u.updated_at::timestamptz, now())
FROM legacy.users u
ON CONFLICT (legacy_id) DO NOTHING;

-- Map legacy user_type to our role codes.
-- Legacy user_type values: customer, seller, admin, delivery_boy, staff
-- Our roles: customer, seller, admin, super_admin, rider

-- Assign 'customer' role to all users with user_type='customer'
INSERT INTO identity.user_roles (user_id, role_id, granted_at)
SELECT iu.id,
       (SELECT id FROM identity.roles WHERE code = 'customer'),
       iu.created_at
FROM legacy.users lu
JOIN identity.users iu ON iu.legacy_id = lu.id::bigint
WHERE lu.user_type = 'customer'
ON CONFLICT (user_id, role_id) DO NOTHING;

-- Assign 'seller' role to users with user_type='seller'
INSERT INTO identity.user_roles (user_id, role_id, granted_at)
SELECT iu.id,
       (SELECT id FROM identity.roles WHERE code = 'seller'),
       iu.created_at
FROM legacy.users lu
JOIN identity.users iu ON iu.legacy_id = lu.id::bigint
WHERE lu.user_type = 'seller'
ON CONFLICT (user_id, role_id) DO NOTHING;

-- Assign 'admin' role to users with user_type='admin'
INSERT INTO identity.user_roles (user_id, role_id, granted_at)
SELECT iu.id,
       (SELECT id FROM identity.roles WHERE code = 'admin'),
       iu.created_at
FROM legacy.users lu
JOIN identity.users iu ON iu.legacy_id = lu.id::bigint
WHERE lu.user_type = 'admin'
ON CONFLICT (user_id, role_id) DO NOTHING;

-- Assign 'rider' role to users with user_type='delivery_boy'
INSERT INTO identity.user_roles (user_id, role_id, granted_at)
SELECT iu.id,
       (SELECT id FROM identity.roles WHERE code = 'rider'),
       iu.created_at
FROM legacy.users lu
JOIN identity.users iu ON iu.legacy_id = lu.id::bigint
WHERE lu.user_type = 'delivery_boy'
ON CONFLICT (user_id, role_id) DO NOTHING;

-- Staff profiles from legacy.staff table
INSERT INTO identity.staff_profiles (user_id, legacy_staff_id, department, hired_at)
SELECT iu.id, ls.id::bigint, ls.role_id, ls.created_at::timestamptz
FROM legacy.staff ls
JOIN identity.users iu ON iu.legacy_id = ls.user_id::bigint
ON CONFLICT (user_id) DO NOTHING;

-- Addresses
INSERT INTO identity.addresses (legacy_id, user_id, line1, phone,
    country_id, state_id, city_id, area_id,
    longitude, latitude, postal_code,
    is_default_shipping, is_default_billing,
    created_at, updated_at)
SELECT la.id::bigint,
       iu.id,
       COALESCE(NULLIF(la.address, ''), 'N/A'),
       la.phone,
       gc.id,
       gs.id,
       gci.id,
       ga.id,
       CASE WHEN la.longitude IS NOT NULL AND la.longitude <> '' THEN la.longitude::numeric(10,7) END,
       CASE WHEN la.latitude IS NOT NULL AND la.latitude <> '' THEN la.latitude::numeric(10,7) END,
       la.postal_code,
       la.set_default::int = 1,
       COALESCE(la.set_billing, '0') = '1',
       la.created_at::timestamptz,
       la.updated_at::timestamptz
FROM legacy.addresses la
JOIN identity.users iu ON iu.legacy_id = la.user_id::bigint
LEFT JOIN geo.countries gc ON gc.legacy_id = la.country_id::bigint
LEFT JOIN geo.states gs ON gs.legacy_id = la.state_id::bigint
LEFT JOIN geo.cities gci ON gci.legacy_id = la.city_id::bigint
LEFT JOIN geo.areas ga ON ga.legacy_id = la.area_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- id_map for users
INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'users', legacy_id, 'identity.users', id FROM identity.users WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'addresses', legacy_id, 'identity.addresses', id FROM identity.addresses WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

COMMIT;
