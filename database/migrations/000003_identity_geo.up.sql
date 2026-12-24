-- Canonical people, permissions, geography and source identity mapping.
CREATE SCHEMA IF NOT EXISTS identity;
CREATE SCHEMA IF NOT EXISTS geo;

CREATE TABLE identity.users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    legacy_id bigint UNIQUE,
    name text NOT NULL,
    email text,
    phone text,
    password_hash text,
    status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','pending','suspended','closed')),
    email_verified_at timestamptz,
    phone_verified_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    deleted_at timestamptz
);
CREATE UNIQUE INDEX identity_users_email_unique ON identity.users (lower(email)) WHERE email IS NOT NULL AND deleted_at IS NULL;
CREATE INDEX identity_users_phone_idx ON identity.users (phone) WHERE phone IS NOT NULL;
CREATE INDEX identity_users_created_idx ON identity.users (created_at DESC);

CREATE TABLE identity.customer_profiles (
    user_id uuid PRIMARY KEY REFERENCES identity.users(id) ON DELETE RESTRICT,
    birth_date date,
    preferred_language text,
    marketing_opt_in boolean NOT NULL DEFAULT false,
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE identity.roles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    legacy_id bigint UNIQUE,
    code text NOT NULL UNIQUE,
    label text NOT NULL,
    is_system boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE identity.permissions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    legacy_id bigint UNIQUE,
    code text NOT NULL UNIQUE,
    description text,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE identity.role_permissions (
    role_id uuid NOT NULL REFERENCES identity.roles(id) ON DELETE CASCADE,
    permission_id uuid NOT NULL REFERENCES identity.permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);
CREATE TABLE identity.user_roles (
    user_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE CASCADE,
    role_id uuid NOT NULL REFERENCES identity.roles(id) ON DELETE CASCADE,
    granted_by uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    granted_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, role_id)
);
CREATE INDEX identity_user_roles_role_idx ON identity.user_roles (role_id, user_id);
CREATE TABLE identity.user_permissions (
    user_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE CASCADE,
    permission_id uuid NOT NULL REFERENCES identity.permissions(id) ON DELETE CASCADE,
    granted_by uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    granted_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, permission_id)
);
CREATE TABLE identity.staff_profiles (
    user_id uuid PRIMARY KEY REFERENCES identity.users(id) ON DELETE RESTRICT,
    legacy_staff_id bigint UNIQUE,
    department text,
    job_title text,
    hired_at timestamptz,
    disabled_at timestamptz
);

CREATE TABLE identity.refresh_tokens (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE CASCADE,
    token_hash char(64) NOT NULL UNIQUE,
    family_id uuid NOT NULL,
    expires_at timestamptz NOT NULL,
    revoked_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    last_used_at timestamptz
);
CREATE INDEX identity_refresh_user_idx ON identity.refresh_tokens (user_id, expires_at DESC);
CREATE TABLE identity.otp_challenges (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES identity.users(id) ON DELETE CASCADE,
    destination text NOT NULL,
    purpose text NOT NULL,
    code_hash char(64) NOT NULL,
    attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    expires_at timestamptz NOT NULL,
    consumed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX identity_otp_destination_idx ON identity.otp_challenges (destination, purpose, created_at DESC);

CREATE TABLE geo.countries (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    code text UNIQUE, name text NOT NULL, is_active boolean NOT NULL DEFAULT true
);
CREATE TABLE geo.states (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    country_id uuid NOT NULL REFERENCES geo.countries(id) ON DELETE RESTRICT,
    name text NOT NULL, code text, is_active boolean NOT NULL DEFAULT true
);
CREATE INDEX geo_states_country_idx ON geo.states (country_id);
CREATE TABLE geo.cities (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    state_id uuid NOT NULL REFERENCES geo.states(id) ON DELETE RESTRICT,
    name text NOT NULL, is_active boolean NOT NULL DEFAULT true
);
CREATE INDEX geo_cities_state_idx ON geo.cities (state_id);
CREATE TABLE geo.areas (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    city_id uuid NOT NULL REFERENCES geo.cities(id) ON DELETE RESTRICT,
    name text NOT NULL, is_active boolean NOT NULL DEFAULT true
);
CREATE INDEX geo_areas_city_idx ON geo.areas (city_id);
CREATE TABLE geo.zones (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    name text NOT NULL, country_id uuid REFERENCES geo.countries(id) ON DELETE RESTRICT,
    is_active boolean NOT NULL DEFAULT true
);
CREATE TABLE geo.currencies (
    code char(3) PRIMARY KEY, legacy_id bigint UNIQUE,
    name text NOT NULL, symbol text, fraction_digits smallint NOT NULL DEFAULT 2 CHECK (fraction_digits BETWEEN 0 AND 4),
    is_active boolean NOT NULL DEFAULT true
);
CREATE TABLE geo.languages (
    code text PRIMARY KEY, legacy_id bigint UNIQUE, name text NOT NULL,
    is_active boolean NOT NULL DEFAULT true, is_default boolean NOT NULL DEFAULT false
);
CREATE UNIQUE INDEX geo_one_default_language ON geo.languages (is_default) WHERE is_default;
CREATE TABLE geo.ui_translations (
    language_code text NOT NULL REFERENCES geo.languages(code) ON DELETE CASCADE,
    translation_key text NOT NULL,
    translation_value text NOT NULL,
    source text NOT NULL DEFAULT 'app',
    PRIMARY KEY (language_code, translation_key, source)
);

CREATE TABLE identity.addresses (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE CASCADE,
    recipient_name text, phone text, line1 text NOT NULL, line2 text,
    country_id uuid REFERENCES geo.countries(id) ON DELETE RESTRICT,
    state_id uuid REFERENCES geo.states(id) ON DELETE RESTRICT,
    city_id uuid REFERENCES geo.cities(id) ON DELETE RESTRICT,
    area_id uuid REFERENCES geo.areas(id) ON DELETE RESTRICT,
    postal_code text, latitude numeric(10,7), longitude numeric(10,7),
    is_default_shipping boolean NOT NULL DEFAULT false,
    is_default_billing boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX identity_addresses_user_idx ON identity.addresses (user_id, created_at DESC);
CREATE UNIQUE INDEX identity_one_default_shipping ON identity.addresses (user_id) WHERE is_default_shipping;
CREATE UNIQUE INDEX identity_one_default_billing ON identity.addresses (user_id) WHERE is_default_billing;

CREATE TABLE legacy.id_map (
    source_table text NOT NULL,
    source_row_id bigint NOT NULL,
    target_entity text NOT NULL,
    target_id uuid NOT NULL,
    transformed_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (source_table, source_row_id, target_entity),
    UNIQUE (target_entity, target_id, source_table, source_row_id)
);
CREATE INDEX legacy_id_map_target_idx ON legacy.id_map (target_entity, target_id);
ALTER TABLE audit_logs ADD CONSTRAINT audit_logs_actor_fk FOREIGN KEY (actor_id) REFERENCES identity.users(id) ON DELETE SET NULL;
