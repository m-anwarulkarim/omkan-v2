-- 16: RBAC — permissions, custom roles, role/user permission grants.
-- Depends on: 02_identity.sql (users, seeded roles).
-- Core role assignment (customer/seller/admin/rider) is handled in 02; this adds
-- the fine-grained Spatie permission data used by the admin panel.

BEGIN;

-- Permissions
INSERT INTO identity.permissions (legacy_id, code, description, created_at)
SELECT p.id::bigint,
       p.name,
       p.section,
       COALESCE(p.created_at::timestamptz, now())
FROM legacy.permissions p
ON CONFLICT (code) DO NOTHING;

-- Backfill legacy_id onto permissions that already existed by code
UPDATE identity.permissions ip
SET legacy_id = lp.id::bigint
FROM legacy.permissions lp
WHERE ip.legacy_id IS NULL AND ip.code = lp.name;

-- Link seeded roles to their legacy row by matching name → code
UPDATE identity.roles ir
SET legacy_id = lr.id::bigint
FROM legacy.roles lr
WHERE ir.legacy_id IS NULL
  AND lower(ir.code) = lower(replace(lr.name, ' ', '_'));

-- Insert any custom legacy roles not already represented
INSERT INTO identity.roles (legacy_id, code, label, is_system)
SELECT lr.id::bigint,
       lower(regexp_replace(lr.name, '[^a-zA-Z0-9]+', '_', 'g')),
       lr.name,
       false
FROM legacy.roles lr
WHERE NOT EXISTS (SELECT 1 FROM identity.roles ir WHERE ir.legacy_id = lr.id::bigint)
  AND NOT EXISTS (SELECT 1 FROM identity.roles ir2
                  WHERE ir2.code = lower(regexp_replace(lr.name, '[^a-zA-Z0-9]+', '_', 'g')))
ON CONFLICT (code) DO NOTHING;

-- Role → permission grants
INSERT INTO identity.role_permissions (role_id, permission_id)
SELECT ir.id, ip.id
FROM legacy.role_has_permissions rhp
JOIN identity.roles ir ON ir.legacy_id = rhp.role_id::bigint
JOIN identity.permissions ip ON ip.legacy_id = rhp.permission_id::bigint
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Direct user → permission grants (model_has_permissions, user models only)
INSERT INTO identity.user_permissions (user_id, permission_id, granted_at)
SELECT iu.id, ip.id, now()
FROM legacy.model_has_permissions mhp
JOIN identity.users iu ON iu.legacy_id = mhp.model_id::bigint
JOIN identity.permissions ip ON ip.legacy_id = mhp.permission_id::bigint
WHERE mhp.model_type LIKE '%User%'
ON CONFLICT (user_id, permission_id) DO NOTHING;

-- Role grants from model_has_roles (covers admin/staff roles beyond user_type)
INSERT INTO identity.user_roles (user_id, role_id, granted_at)
SELECT iu.id, ir.id, now()
FROM legacy.model_has_roles mhr
JOIN identity.users iu ON iu.legacy_id = mhr.model_id::bigint
JOIN identity.roles ir ON ir.legacy_id = mhr.role_id::bigint
WHERE mhr.model_type LIKE '%User%'
ON CONFLICT (user_id, role_id) DO NOTHING;

-- id_map
INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'permissions', legacy_id, 'identity.permissions', id FROM identity.permissions WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'roles', legacy_id, 'identity.roles', id FROM identity.roles WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

COMMIT;
