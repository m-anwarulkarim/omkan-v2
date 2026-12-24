-- Seller identity and canonical catalog/inventory ownership.
CREATE SCHEMA IF NOT EXISTS sellers;
CREATE SCHEMA IF NOT EXISTS catalog;

CREATE TABLE sellers.profiles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL UNIQUE REFERENCES identity.users(id) ON DELETE RESTRICT,
    legacy_id bigint UNIQUE,
    verification_status text NOT NULL DEFAULT 'pending',
    commission_rate numeric(7,4) CHECK (commission_rate BETWEEN 0 AND 100),
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE sellers.shops (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    legacy_id bigint UNIQUE,
    seller_id uuid NOT NULL REFERENCES sellers.profiles(id) ON DELETE RESTRICT,
    name text NOT NULL, slug text NOT NULL, description text,
    status text NOT NULL DEFAULT 'pending',
    logo_asset_id uuid REFERENCES media_assets(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), deleted_at timestamptz
);
CREATE UNIQUE INDEX sellers_shops_slug_unique ON sellers.shops (lower(slug)) WHERE deleted_at IS NULL;
CREATE INDEX sellers_shops_owner_idx ON sellers.shops (seller_id, status);
CREATE TABLE sellers.shop_categories (
    shop_id uuid NOT NULL REFERENCES sellers.shops(id) ON DELETE CASCADE,
    category_id uuid NOT NULL,
    PRIMARY KEY (shop_id, category_id)
);

CREATE TABLE catalog.categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    parent_id uuid REFERENCES catalog.categories(id) ON DELETE RESTRICT,
    code text UNIQUE, slug text NOT NULL, name text NOT NULL,
    sort_order integer NOT NULL DEFAULT 0,
    status text NOT NULL DEFAULT 'active',
    image_asset_id uuid REFERENCES media_assets(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX catalog_categories_slug_unique ON catalog.categories (lower(slug));
CREATE INDEX catalog_categories_parent_idx ON catalog.categories (parent_id, sort_order);
ALTER TABLE sellers.shop_categories ADD CONSTRAINT sellers_shop_categories_category_fk FOREIGN KEY (category_id) REFERENCES catalog.categories(id) ON DELETE CASCADE;

CREATE TABLE catalog.category_translations (
    category_id uuid NOT NULL REFERENCES catalog.categories(id) ON DELETE CASCADE,
    language_code text NOT NULL REFERENCES geo.languages(code) ON DELETE RESTRICT,
    name text NOT NULL, slug text, description text,
    PRIMARY KEY (category_id, language_code)
);
CREATE UNIQUE INDEX catalog_category_translated_slug_unique ON catalog.category_translations (language_code, lower(slug)) WHERE slug IS NOT NULL;
CREATE TABLE catalog.brands (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    name text NOT NULL, slug text NOT NULL,
    logo_asset_id uuid REFERENCES media_assets(id) ON DELETE SET NULL,
    is_active boolean NOT NULL DEFAULT true
);
CREATE UNIQUE INDEX catalog_brands_slug_unique ON catalog.brands (lower(slug));
CREATE TABLE catalog.brand_translations (
    brand_id uuid NOT NULL REFERENCES catalog.brands(id) ON DELETE CASCADE,
    language_code text NOT NULL REFERENCES geo.languages(code) ON DELETE RESTRICT,
    name text NOT NULL, PRIMARY KEY (brand_id, language_code)
);
CREATE TABLE catalog.attributes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    code text NOT NULL UNIQUE, name text NOT NULL, sort_order integer NOT NULL DEFAULT 0
);
CREATE TABLE catalog.attribute_values (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    attribute_id uuid NOT NULL REFERENCES catalog.attributes(id) ON DELETE CASCADE,
    value text NOT NULL, sort_order integer NOT NULL DEFAULT 0,
    UNIQUE (attribute_id, value)
);
CREATE TABLE catalog.category_attributes (
    category_id uuid NOT NULL REFERENCES catalog.categories(id) ON DELETE CASCADE,
    attribute_id uuid NOT NULL REFERENCES catalog.attributes(id) ON DELETE CASCADE,
    PRIMARY KEY (category_id, attribute_id)
);

CREATE TABLE catalog.products (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    shop_id uuid REFERENCES sellers.shops(id) ON DELETE RESTRICT,
    brand_id uuid REFERENCES catalog.brands(id) ON DELETE RESTRICT,
    name text NOT NULL, slug text NOT NULL, description text,
    product_type text NOT NULL DEFAULT 'physical' CHECK (product_type IN ('physical','digital','service')),
    status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','pending','published','rejected','archived')),
    published_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), deleted_at timestamptz
);
CREATE UNIQUE INDEX catalog_products_slug_unique ON catalog.products (lower(slug)) WHERE deleted_at IS NULL;
CREATE INDEX catalog_products_shop_status_idx ON catalog.products (shop_id, status, created_at DESC);
CREATE INDEX catalog_products_published_idx ON catalog.products (published_at DESC) WHERE status = 'published' AND deleted_at IS NULL;
CREATE TABLE catalog.product_categories (
    product_id uuid NOT NULL REFERENCES catalog.products(id) ON DELETE CASCADE,
    category_id uuid NOT NULL REFERENCES catalog.categories(id) ON DELETE RESTRICT,
    is_primary boolean NOT NULL DEFAULT false,
    PRIMARY KEY (product_id, category_id)
);
CREATE UNIQUE INDEX catalog_one_primary_category ON catalog.product_categories (product_id) WHERE is_primary;
CREATE TABLE catalog.product_translations (
    product_id uuid NOT NULL REFERENCES catalog.products(id) ON DELETE CASCADE,
    language_code text NOT NULL REFERENCES geo.languages(code) ON DELETE RESTRICT,
    name text NOT NULL, slug text, description text,
    PRIMARY KEY (product_id, language_code)
);
CREATE UNIQUE INDEX catalog_product_translated_slug_unique ON catalog.product_translations (language_code, lower(slug)) WHERE slug IS NOT NULL;
CREATE TABLE catalog.product_media (
    product_id uuid NOT NULL REFERENCES catalog.products(id) ON DELETE CASCADE,
    asset_id uuid NOT NULL REFERENCES media_assets(id) ON DELETE RESTRICT,
    sort_order integer NOT NULL DEFAULT 0,
    purpose text NOT NULL DEFAULT 'gallery',
    PRIMARY KEY (product_id, asset_id)
);

CREATE TABLE catalog.variants (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    product_id uuid NOT NULL REFERENCES catalog.products(id) ON DELETE RESTRICT,
    sku text NOT NULL UNIQUE, barcode text,
    option_values jsonb NOT NULL DEFAULT '{}'::jsonb,
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    price_minor bigint NOT NULL CHECK (price_minor >= 0),
    compare_at_minor bigint CHECK (compare_at_minor >= 0),
    weight_grams integer CHECK (weight_grams >= 0),
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX catalog_variants_product_idx ON catalog.variants (product_id, is_active);
CREATE TABLE catalog.inventory_balances (
    variant_id uuid PRIMARY KEY REFERENCES catalog.variants(id) ON DELETE RESTRICT,
    on_hand bigint NOT NULL DEFAULT 0 CHECK (on_hand >= 0),
    reserved bigint NOT NULL DEFAULT 0 CHECK (reserved >= 0 AND reserved <= on_hand),
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE catalog.stock_movements (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    variant_id uuid NOT NULL REFERENCES catalog.variants(id) ON DELETE RESTRICT,
    delta bigint NOT NULL CHECK (delta <> 0),
    reason text NOT NULL, source_type text NOT NULL, source_id text NOT NULL,
    operation_key text NOT NULL UNIQUE,
    actor_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX catalog_stock_variant_time_idx ON catalog.stock_movements (variant_id, occurred_at DESC);
CREATE TABLE catalog.wholesale_tiers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    variant_id uuid NOT NULL REFERENCES catalog.variants(id) ON DELETE CASCADE,
    minimum_quantity integer NOT NULL CHECK (minimum_quantity > 0),
    price_minor bigint NOT NULL CHECK (price_minor >= 0),
    UNIQUE (variant_id, minimum_quantity)
);

CREATE TABLE catalog.taxes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    name text NOT NULL, rate_percent numeric(9,5) NOT NULL CHECK (rate_percent BETWEEN 0 AND 100),
    is_active boolean NOT NULL DEFAULT true
);
CREATE TABLE catalog.product_taxes (
    product_id uuid NOT NULL REFERENCES catalog.products(id) ON DELETE CASCADE,
    tax_id uuid NOT NULL REFERENCES catalog.taxes(id) ON DELETE RESTRICT,
    PRIMARY KEY (product_id, tax_id)
);
CREATE TABLE catalog.reviews (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    product_id uuid NOT NULL REFERENCES catalog.products(id) ON DELETE RESTRICT,
    user_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE RESTRICT,
    rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
    body text, status text NOT NULL DEFAULT 'pending',
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (product_id, user_id)
);
CREATE INDEX catalog_reviews_product_idx ON catalog.reviews (product_id, status, created_at DESC);
CREATE TABLE catalog.wishlists (
    user_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE CASCADE,
    product_id uuid NOT NULL REFERENCES catalog.products(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, product_id)
);
CREATE TABLE catalog.product_queries (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    product_id uuid NOT NULL REFERENCES catalog.products(id) ON DELETE RESTRICT,
    user_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    question text NOT NULL, answer text,
    status text NOT NULL DEFAULT 'open', created_at timestamptz NOT NULL DEFAULT now()
);
