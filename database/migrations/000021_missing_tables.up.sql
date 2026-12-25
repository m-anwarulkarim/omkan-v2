-- Missing tables and indexes identified during the 2026-12-25 schema audit.

-- 1. Social login (Google, Facebook, etc.)
CREATE TABLE identity.oauth_accounts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE CASCADE,
    provider text NOT NULL,
    provider_account_id text NOT NULL,
    access_token text,
    refresh_token text,
    token_expires_at timestamptz,
    provider_email text,
    provider_name text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (provider, provider_account_id)
);
CREATE INDEX identity_oauth_accounts_user_idx ON identity.oauth_accounts (user_id);

-- 2. Marketing popup configuration.
CREATE TABLE marketing.dynamic_popups (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL,
    content text,
    popup_type text NOT NULL CHECK (popup_type IN ('modal', 'banner', 'slide_in', 'full_screen')),
    trigger_type text NOT NULL CHECK (trigger_type IN ('on_load', 'on_exit', 'on_scroll', 'after_delay')),
    trigger_value text,
    display_pages jsonb NOT NULL DEFAULT '[]'::jsonb,
    start_date timestamptz,
    end_date timestamptz,
    is_active boolean NOT NULL DEFAULT false,
    display_frequency text NOT NULL DEFAULT 'once' CHECK (display_frequency IN ('once', 'every_visit', 'once_per_day')),
    priority integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    deleted_at timestamptz
);
CREATE INDEX marketing_dynamic_popups_active_idx ON marketing.dynamic_popups (is_active, priority DESC) WHERE deleted_at IS NULL;

-- 3. Promotional alert bars.
CREATE TABLE marketing.custom_alerts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL,
    message text NOT NULL,
    alert_type text NOT NULL CHECK (alert_type IN ('info', 'sale', 'warning', 'custom')),
    background_color text,
    text_color text,
    link_url text,
    link_text text,
    is_active boolean NOT NULL DEFAULT false,
    display_position text NOT NULL DEFAULT 'top' CHECK (display_position IN ('top', 'bottom')),
    start_date timestamptz,
    end_date timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    deleted_at timestamptz
);

-- 4. Sale-specific alerts tied to products/categories.
CREATE TABLE marketing.sale_alerts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    alert_id uuid NOT NULL REFERENCES marketing.custom_alerts(id) ON DELETE CASCADE,
    target_type text NOT NULL CHECK (target_type IN ('product', 'category', 'brand', 'global')),
    target_id uuid,
    discount_text text,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX marketing_sale_alerts_alert_idx ON marketing.sale_alerts (alert_id);
CREATE INDEX marketing_sale_alerts_target_idx ON marketing.sale_alerts (target_type, target_id) WHERE target_id IS NOT NULL;

-- 5. Size chart measurement data.
CREATE TABLE catalog.measurement_points (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    size_chart_id uuid NOT NULL REFERENCES catalog.size_charts(id) ON DELETE CASCADE,
    label text NOT NULL,
    unit text NOT NULL DEFAULT 'cm',
    sort_order integer NOT NULL DEFAULT 0,
    values jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX catalog_measurement_points_chart_idx ON catalog.measurement_points (size_chart_id, sort_order);

-- 6. Shipping provider configuration.
CREATE TABLE shipping.shipping_systems (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL UNIQUE,
    provider_type text NOT NULL CHECK (provider_type IN ('flat_rate', 'weight_based', 'area_based', 'carrier_api', 'free')),
    config jsonb NOT NULL DEFAULT '{}'::jsonb,
    is_active boolean NOT NULL DEFAULT true,
    priority integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- 7. Full-text search index on products (name + description).
CREATE INDEX IF NOT EXISTS catalog_products_fulltext_idx
    ON catalog.products USING gin (to_tsvector('english', coalesce(name, '') || ' ' || coalesce(description, '')));
