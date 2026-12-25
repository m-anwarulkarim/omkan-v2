-- 21: Remaining secondary tables — templates, notifications, elements, courier,
-- external sourcing, searches, addons, notes, measurement_points, etc.
-- Depends on: 01_geo, 02_identity, 04_catalog, 05_commerce.

BEGIN;

-- =========================================================================
-- SYSTEM / CONFIG TABLES
-- =========================================================================

-- Addons (installed modules)
CREATE TABLE IF NOT EXISTS misc.addons (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    name text, unique_identifier text, version text,
    is_active boolean NOT NULL DEFAULT false, image text,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- AI prompts (admin-managed prompt templates)
CREATE TABLE IF NOT EXISTS misc.ai_prompts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    identifier text NOT NULL, prompt text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- AI usage logs
CREATE TABLE IF NOT EXISTS misc.ai_usage_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    prompt_tokens integer, completion_tokens integer, total_tokens integer,
    model text,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Email templates
CREATE TABLE IF NOT EXISTS content.email_templates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    receiver text NOT NULL, identifier text NOT NULL, email_type text NOT NULL,
    subject text NOT NULL, default_text text,
    is_active boolean NOT NULL DEFAULT true,
    is_status_changeable boolean NOT NULL DEFAULT true,
    is_default_text_editable boolean NOT NULL DEFAULT true,
    addon text,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- SMS templates
CREATE TABLE IF NOT EXISTS content.sms_templates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    identifier text NOT NULL, sms_body text NOT NULL, template_id text,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Notification types (admin-defined notification categories)
CREATE TABLE IF NOT EXISTS misc.notification_types (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_type text NOT NULL, type text NOT NULL, name text NOT NULL,
    image text, default_text text NOT NULL,
    is_active boolean NOT NULL DEFAULT true, addon text,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- =========================================================================
-- SHIPPING / COURIER
-- =========================================================================

-- Shipping systems (available shipping providers/methods)
CREATE TABLE IF NOT EXISTS shipping.shipping_systems (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    name text NOT NULL, is_active boolean NOT NULL DEFAULT false,
    addon_identifier text,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Courier integrations (API credentials per provider)
CREATE TABLE IF NOT EXISTS shipping.courier_integrations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    provider text NOT NULL UNIQUE, is_enabled boolean NOT NULL DEFAULT false,
    credentials jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Courier shipments (shipment tracking per order)
CREATE TABLE IF NOT EXISTS shipping.courier_shipments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    order_id uuid REFERENCES commerce.orders(id) ON DELETE SET NULL,
    provider text NOT NULL, booking_mode text NOT NULL, status text NOT NULL,
    consignment_id text, tracking_code text,
    cod_amount_minor bigint NOT NULL DEFAULT 0, notes text,
    last_checked_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Pickup addresses (seller courier pickup locations)
CREATE TABLE IF NOT EXISTS shipping.pickup_addresses (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_id uuid REFERENCES identity.users(id) ON DELETE CASCADE,
    courier_type text NOT NULL, address_nickname text NOT NULL,
    is_primary boolean NOT NULL DEFAULT false,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- =========================================================================
-- CONTENT / UI ELEMENTS
-- =========================================================================

-- Custom alerts (site-wide alert banners)
CREATE TABLE IF NOT EXISTS content.custom_alerts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    is_active boolean NOT NULL DEFAULT false, type text NOT NULL,
    banner text, link text, description text,
    text_color text, background_color text, auto_hide integer,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Custom sale alerts (product-level sale alerts)
CREATE TABLE IF NOT EXISTS content.custom_sale_alerts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    product_id uuid REFERENCES catalog.products(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Dynamic popups (admin-managed popup configurations)
CREATE TABLE IF NOT EXISTS content.dynamic_popups (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    is_active boolean NOT NULL DEFAULT false,
    title text NOT NULL, summary text NOT NULL, banner text,
    btn_link text, btn_text text, btn_text_color text, btn_background_color text,
    show_subscribe_form boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Elements (theme builder components)
CREATE TABLE IF NOT EXISTS content.elements (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    name text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Element types (style variants of an element)
CREATE TABLE IF NOT EXISTS content.element_types (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    element_id uuid REFERENCES content.elements(id) ON DELETE CASCADE,
    name text NOT NULL, is_default boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Element styles (CSS properties for an element type)
CREATE TABLE IF NOT EXISTS content.element_styles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    element_type_id uuid REFERENCES content.element_types(id) ON DELETE CASCADE,
    name text NOT NULL, value text,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Firebase notifications (push notification log)
CREATE TABLE IF NOT EXISTS misc.firebase_notifications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    title text, body text, item_type text NOT NULL,
    item_type_id bigint, receiver_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    is_read boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- =========================================================================
-- NOTES / CATALOG EXTRAS
-- =========================================================================

-- Notes (admin/seller notes)
CREATE TABLE IF NOT EXISTS misc.notes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_id uuid REFERENCES identity.users(id) ON DELETE CASCADE,
    note_type text NOT NULL, description text NOT NULL,
    seller_access boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Measurement points (for size charts)
CREATE TABLE IF NOT EXISTS catalog.measurement_points (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    name text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Auction product bids
CREATE TABLE IF NOT EXISTS catalog.auction_product_bids (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    product_id uuid REFERENCES catalog.products(id) ON DELETE CASCADE,
    user_id uuid REFERENCES identity.users(id) ON DELETE CASCADE,
    amount_minor bigint NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Searches (popular search log)
CREATE TABLE IF NOT EXISTS misc.searches (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    query text NOT NULL, count integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- External sourcing orders
CREATE TABLE IF NOT EXISTS commerce.external_sourcing_orders (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    order_code text NOT NULL UNIQUE,
    user_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    linked_order_id uuid REFERENCES commerce.orders(id) ON DELETE SET NULL,
    source_tier text NOT NULL, product_title text NOT NULL,
    brand text, image_url text, eta_label text, product_snapshot jsonb,
    currency char(3) NOT NULL, source_unit_price_minor bigint NOT NULL DEFAULT 0,
    markup_pct numeric(6,2) NOT NULL DEFAULT 0,
    unit_price_minor bigint NOT NULL DEFAULT 0, quantity integer NOT NULL DEFAULT 1,
    total_amount_minor bigint NOT NULL DEFAULT 0,
    customer_name text NOT NULL, customer_phone text NOT NULL, customer_email text,
    delivery_address text NOT NULL, customer_notes text,
    status text NOT NULL DEFAULT 'pending', admin_notes text,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- =========================================================================
-- DATA INSERTS
-- =========================================================================

DO $$
DECLARE default_currency char(3);
BEGIN
    SELECT code INTO default_currency FROM geo.currencies WHERE is_active LIMIT 1;
    IF default_currency IS NULL THEN default_currency := 'BDT'; END IF;

    -- Addons
    EXECUTE $q$
    INSERT INTO misc.addons (legacy_id, name, unique_identifier, version, is_active, image, created_at)
    SELECT a.id::bigint, a.name, a.unique_identifier, a.version,
           COALESCE(NULLIF(a.activated, '')::int, 0) = 1, a.image,
           COALESCE(a.created_at::timestamptz, now())
    FROM legacy.addons a
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- AI prompts
    EXECUTE $q$
    INSERT INTO misc.ai_prompts (legacy_id, identifier, prompt, created_at)
    SELECT ap.id::bigint, ap.identifier, ap.prompt, ap.created_at::timestamptz
    FROM legacy.ai_prompts ap
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- AI usage logs
    EXECUTE $q$
    INSERT INTO misc.ai_usage_logs (legacy_id, user_id, prompt_tokens, completion_tokens,
        total_tokens, model, created_at)
    SELECT aul.id::bigint, iu.id,
           NULLIF(aul.prompt_tokens, '')::int,
           NULLIF(aul.completion_tokens, '')::int,
           NULLIF(aul.total_tokens, '')::int,
           aul.model, COALESCE(aul.created_at::timestamptz, now())
    FROM legacy.ai_usage_logs aul
    LEFT JOIN identity.users iu ON iu.legacy_id = aul.user_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Email templates
    EXECUTE $q$
    INSERT INTO content.email_templates (legacy_id, receiver, identifier, email_type, subject,
        default_text, is_active, is_status_changeable, is_default_text_editable, addon, created_at)
    SELECT et.id::bigint, et.receiver, et.identifier, et.email_type, et.subject,
           et.default_text, COALESCE(NULLIF(et.status, '')::int, 1) = 1,
           COALESCE(NULLIF(et.is_status_changeable, '')::int, 1) = 1,
           COALESCE(NULLIF(et.is_dafault_text_editable, '')::int, 1) = 1,
           et.addon, et.created_at::timestamptz
    FROM legacy.email_templates et
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- SMS templates
    EXECUTE $q$
    INSERT INTO content.sms_templates (legacy_id, identifier, sms_body, template_id, is_active, created_at)
    SELECT st.id::bigint, st.identifier, st.sms_body, st.template_id,
           COALESCE(NULLIF(st.status, '')::int, 1) = 1, st.created_at::timestamptz
    FROM legacy.sms_templates st
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Notification types
    EXECUTE $q$
    INSERT INTO misc.notification_types (legacy_id, user_type, type, name, image,
        default_text, is_active, addon, created_at)
    SELECT nt.id::bigint, nt.user_type, nt.type, nt.name, nt.image,
           nt.default_text, COALESCE(NULLIF(nt.status, '')::int, 1) = 1,
           nt.addon, nt.created_at::timestamptz
    FROM legacy.notification_types nt
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Shipping systems
    EXECUTE $q$
    INSERT INTO shipping.shipping_systems (legacy_id, name, is_active, addon_identifier, created_at)
    SELECT ss.id::bigint, ss.name, COALESCE(NULLIF(ss.active, '')::int, 0) = 1,
           ss.addon_identifier, ss.created_at::timestamptz
    FROM legacy.shipping_systems ss
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Courier integrations (credentials stored as jsonb)
    EXECUTE $q$
    INSERT INTO shipping.courier_integrations (legacy_id, provider, is_enabled, credentials, created_at)
    SELECT ci.id::bigint, ci.provider, COALESCE(NULLIF(ci.enabled, '')::int, 0) = 1,
           CASE WHEN ci.credentials IS NOT NULL AND ci.credentials <> ''
                THEN ci.credentials::jsonb ELSE NULL END,
           COALESCE(ci.created_at::timestamptz, now())
    FROM legacy.courier_integrations ci
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Courier shipments
    EXECUTE format($q$
    INSERT INTO shipping.courier_shipments (legacy_id, order_id, provider, booking_mode,
        status, consignment_id, tracking_code, cod_amount_minor, notes,
        last_checked_at, created_at)
    SELECT cs.id::bigint, co.id, cs.provider, cs.booking_mode, cs.status,
           cs.consignment_id, cs.tracking_code,
           round(COALESCE(NULLIF(cs.cod_amount, '')::numeric, 0) * 100)::bigint,
           cs.notes, NULLIF(cs.last_checked_at, '')::timestamptz,
           COALESCE(cs.created_at::timestamptz, now())
    FROM legacy.courier_shipments cs
    LEFT JOIN commerce.orders co ON co.legacy_id = cs.order_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$, default_currency);

    -- Pickup addresses
    EXECUTE $q$
    INSERT INTO shipping.pickup_addresses (legacy_id, user_id, courier_type, address_nickname,
        is_primary, is_active, created_at)
    SELECT pa.id::bigint, iu.id, pa.courier_type, pa.address_nickname,
           COALESCE(NULLIF(pa.is_primary, '')::int, 0) = 1,
           COALESCE(NULLIF(pa.status, '')::int, 1) = 1,
           pa.created_at::timestamptz
    FROM legacy.pickup_addresses pa
    LEFT JOIN identity.users iu ON iu.legacy_id = pa.user_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Custom alerts
    EXECUTE $q$
    INSERT INTO content.custom_alerts (legacy_id, is_active, type, banner, link,
        description, text_color, background_color, auto_hide, created_at)
    SELECT ca.id::bigint, COALESCE(NULLIF(ca.status, '')::int, 0) = 1,
           ca.type, ca.banner, ca.link, ca.description,
           ca.text_color, ca.background_color, NULLIF(ca.auto_hide, '')::int,
           ca.created_at::timestamptz
    FROM legacy.custom_alerts ca
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Custom sale alerts
    EXECUTE $q$
    INSERT INTO content.custom_sale_alerts (legacy_id, product_id, created_at)
    SELECT csa.id::bigint, cp.id, csa.created_at::timestamptz
    FROM legacy.custom_sale_alerts csa
    LEFT JOIN catalog.products cp ON cp.legacy_id = csa.product_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Dynamic popups
    EXECUTE $q$
    INSERT INTO content.dynamic_popups (legacy_id, is_active, title, summary, banner,
        btn_link, btn_text, btn_text_color, btn_background_color,
        show_subscribe_form, created_at)
    SELECT dp.id::bigint, COALESCE(NULLIF(dp.status, '')::int, 0) = 1,
           dp.title, dp.summary, dp.banner, dp.btn_link, dp.btn_text,
           dp.btn_text_color, dp.btn_background_color,
           COALESCE(NULLIF(dp.show_subscribe_form, '')::int, 0) = 1,
           dp.created_at::timestamptz
    FROM legacy.dynamic_popups dp
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Elements
    EXECUTE $q$
    INSERT INTO content.elements (legacy_id, name, created_at)
    SELECT e.id::bigint, e.name, COALESCE(e.created_at::timestamptz, now())
    FROM legacy.elements e
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Element types
    EXECUTE $q$
    INSERT INTO content.element_types (legacy_id, element_id, name, is_default, created_at)
    SELECT et.id::bigint, ce.id, et.name,
           COALESCE(NULLIF(et.is_default, '')::int, 0) = 1,
           COALESCE(et.created_at::timestamptz, now())
    FROM legacy.element_types et
    LEFT JOIN content.elements ce ON ce.legacy_id = et.element_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Element styles
    EXECUTE $q$
    INSERT INTO content.element_styles (legacy_id, element_type_id, name, value, created_at)
    SELECT es.id::bigint, cet.id, es.name, es.value,
           COALESCE(es.created_at::timestamptz, now())
    FROM legacy.element_styles es
    LEFT JOIN content.element_types cet ON cet.legacy_id = es.element_type_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Firebase notifications
    EXECUTE $q$
    INSERT INTO misc.firebase_notifications (legacy_id, title, body, item_type,
        item_type_id, receiver_id, is_read, created_at)
    SELECT fn.id::bigint, fn.title, fn.text, fn.item_type,
           NULLIF(fn.item_type_id, '')::bigint,
           iu.id, COALESCE(NULLIF(fn.is_read, '')::int, 0) = 1,
           fn.created_at::timestamptz
    FROM legacy.firebase_notifications fn
    LEFT JOIN identity.users iu ON iu.legacy_id = fn.receiver_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Notes
    EXECUTE $q$
    INSERT INTO misc.notes (legacy_id, user_id, note_type, description,
        seller_access, created_at)
    SELECT n.id::bigint, iu.id, n.note_type, n.description,
           COALESCE(NULLIF(n.seller_access, '')::int, 0) = 1,
           COALESCE(n.created_at::timestamptz, now())
    FROM legacy.notes n
    LEFT JOIN identity.users iu ON iu.legacy_id = n.user_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Measurement points
    EXECUTE $q$
    INSERT INTO catalog.measurement_points (legacy_id, name, created_at)
    SELECT mp.id::bigint, mp.name, mp.created_at::timestamptz
    FROM legacy.measurement_points mp
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Auction product bids
    EXECUTE format($q$
    INSERT INTO catalog.auction_product_bids (legacy_id, product_id, user_id,
        amount_minor, created_at)
    SELECT apb.id::bigint, cp.id, iu.id,
           round(apb.amount::numeric * 100)::bigint,
           COALESCE(apb.created_at::timestamptz, now())
    FROM legacy.auction_product_bids apb
    LEFT JOIN catalog.products cp ON cp.legacy_id = apb.product_id::bigint
    LEFT JOIN identity.users iu ON iu.legacy_id = apb.user_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$, default_currency);

    -- Searches
    EXECUTE $q$
    INSERT INTO misc.searches (legacy_id, query, count, created_at)
    SELECT s.id::bigint, s.query, COALESCE(NULLIF(s.count, '')::int, 0),
           s.created_at::timestamptz
    FROM legacy.searches s
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- External sourcing orders
    EXECUTE $q$
    INSERT INTO commerce.external_sourcing_orders (legacy_id, order_code, user_id,
        linked_order_id, source_tier, product_title, brand, image_url, eta_label,
        product_snapshot, currency, source_unit_price_minor, markup_pct,
        unit_price_minor, quantity, total_amount_minor,
        customer_name, customer_phone, customer_email, delivery_address,
        customer_notes, status, admin_notes, created_at)
    SELECT eso.id::bigint, eso.order_code, iu.id, co.id,
           eso.source_tier, eso.product_title, eso.brand, eso.image_url, eso.eta_label,
           CASE WHEN eso.product_snapshot IS NOT NULL AND eso.product_snapshot <> ''
                THEN eso.product_snapshot::jsonb ELSE NULL END,
           COALESCE(NULLIF(eso.currency, ''), 'BDT'),
           round(eso.source_unit_price::numeric * 100)::bigint,
           COALESCE(NULLIF(eso.markup_pct, '')::numeric, 0),
           round(eso.unit_price::numeric * 100)::bigint,
           COALESCE(NULLIF(eso.quantity, '')::int, 1),
           round(eso.total_amount::numeric * 100)::bigint,
           eso.customer_name, eso.customer_phone, eso.customer_email,
           eso.delivery_address, eso.customer_notes,
           COALESCE(NULLIF(eso.status, ''), 'pending'), eso.admin_notes,
           COALESCE(eso.created_at::timestamptz, now())
    FROM legacy.external_sourcing_orders eso
    LEFT JOIN identity.users iu ON iu.legacy_id = eso.user_id::bigint
    LEFT JOIN commerce.orders co ON co.legacy_id = eso.linked_order_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;
END $$;

-- Element translations → content.translations (17_i18n handles element_translations)

-- id_map for key tables
INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'email_templates', legacy_id, 'content.email_templates', id FROM content.email_templates WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'notification_types', legacy_id, 'misc.notification_types', id FROM misc.notification_types WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'elements', legacy_id, 'content.elements', id FROM content.elements WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'courier_shipments', legacy_id, 'shipping.courier_shipments', id FROM shipping.courier_shipments WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'external_sourcing_orders', legacy_id, 'commerce.external_sourcing_orders', id FROM commerce.external_sourcing_orders WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

COMMIT;
