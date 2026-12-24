-- Content and marketing have independent write ownership; customer activity is scoped.
CREATE SCHEMA IF NOT EXISTS content;

CREATE TABLE catalog.units (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    code text NOT NULL UNIQUE, name text NOT NULL
);
CREATE TABLE catalog.warranties (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    name text NOT NULL, duration_days integer CHECK (duration_days >= 0),
    terms text
);
CREATE TABLE catalog.size_charts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    name text NOT NULL, category_id uuid REFERENCES catalog.categories(id) ON DELETE RESTRICT
);
CREATE TABLE catalog.size_chart_rows (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    chart_id uuid NOT NULL REFERENCES catalog.size_charts(id) ON DELETE CASCADE,
    label text NOT NULL, values jsonb NOT NULL, sort_order integer NOT NULL DEFAULT 0
);
CREATE INDEX catalog_size_chart_rows_chart_idx ON catalog.size_chart_rows (chart_id, sort_order);
CREATE TABLE catalog.product_labels (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    code text NOT NULL UNIQUE, label text NOT NULL, color text
);
CREATE TABLE catalog.product_label_links (
    product_id uuid NOT NULL REFERENCES catalog.products(id) ON DELETE CASCADE,
    label_id uuid NOT NULL REFERENCES catalog.product_labels(id) ON DELETE CASCADE,
    PRIMARY KEY (product_id, label_id)
);
CREATE TABLE catalog.product_notes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    product_id uuid NOT NULL REFERENCES catalog.products(id) ON DELETE CASCADE,
    title text, body text NOT NULL, sort_order integer NOT NULL DEFAULT 0
);
ALTER TABLE catalog.products ADD COLUMN warranty_id uuid REFERENCES catalog.warranties(id) ON DELETE RESTRICT;
ALTER TABLE catalog.products ADD COLUMN size_chart_id uuid REFERENCES catalog.size_charts(id) ON DELETE RESTRICT;
ALTER TABLE catalog.variants ADD COLUMN unit_id uuid REFERENCES catalog.units(id) ON DELETE RESTRICT;

CREATE TABLE marketing.flash_deals (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    title text NOT NULL, starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL,
    status text NOT NULL DEFAULT 'draft',
    banner_asset_id uuid REFERENCES media_assets(id) ON DELETE SET NULL,
    CHECK (ends_at > starts_at)
);
CREATE TABLE marketing.flash_deal_products (
    flash_deal_id uuid NOT NULL REFERENCES marketing.flash_deals(id) ON DELETE CASCADE,
    product_id uuid NOT NULL REFERENCES catalog.products(id) ON DELETE RESTRICT,
    discount_type text NOT NULL CHECK (discount_type IN ('fixed','percent')),
    discount_minor bigint CHECK (discount_minor >= 0),
    discount_percent numeric(7,4) CHECK (discount_percent BETWEEN 0 AND 100),
    currency char(3) REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    CHECK ((discount_type = 'fixed' AND discount_minor IS NOT NULL AND discount_percent IS NULL AND currency IS NOT NULL)
        OR (discount_type = 'percent' AND discount_percent IS NOT NULL AND discount_minor IS NULL)),
    PRIMARY KEY (flash_deal_id, product_id)
);
CREATE TABLE marketing.banners (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    placement text NOT NULL, title text,
    asset_id uuid NOT NULL REFERENCES media_assets(id) ON DELETE RESTRICT,
    target_url text, sort_order integer NOT NULL DEFAULT 0,
    starts_at timestamptz, ends_at timestamptz,
    is_active boolean NOT NULL DEFAULT true,
    CHECK (ends_at IS NULL OR starts_at IS NULL OR ends_at > starts_at)
);
CREATE INDEX marketing_banners_placement_idx ON marketing.banners (placement, is_active, sort_order);
CREATE TABLE marketing.subscribers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    email text NOT NULL, consent_at timestamptz,
    unsubscribed_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX marketing_subscribers_email_unique ON marketing.subscribers (lower(email));
CREATE TABLE marketing.seller_campaigns (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL, description text,
    starts_at timestamptz, ends_at timestamptz,
    status text NOT NULL DEFAULT 'draft',
    created_by uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE marketing.seller_campaign_products (
    campaign_id uuid NOT NULL REFERENCES marketing.seller_campaigns(id) ON DELETE CASCADE,
    shop_id uuid NOT NULL REFERENCES sellers.shops(id) ON DELETE RESTRICT,
    product_id uuid NOT NULL REFERENCES catalog.products(id) ON DELETE RESTRICT,
    approved_at timestamptz, approved_by uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    PRIMARY KEY (campaign_id, product_id)
);

CREATE TABLE content.pages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    slug text NOT NULL, title text NOT NULL,
    status text NOT NULL DEFAULT 'draft',
    published_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX content_pages_slug_unique ON content.pages (lower(slug));
CREATE TABLE content.page_translations (
    page_id uuid NOT NULL REFERENCES content.pages(id) ON DELETE CASCADE,
    language_code text NOT NULL REFERENCES geo.languages(code) ON DELETE RESTRICT,
    title text NOT NULL, slug text, body text,
    PRIMARY KEY (page_id, language_code)
);
CREATE UNIQUE INDEX content_translated_page_slug_unique ON content.page_translations (language_code, lower(slug)) WHERE slug IS NOT NULL;
CREATE TABLE content.page_elements (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    page_id uuid NOT NULL REFERENCES content.pages(id) ON DELETE CASCADE,
    element_type text NOT NULL, content jsonb NOT NULL,
    style jsonb NOT NULL DEFAULT '{}'::jsonb,
    sort_order integer NOT NULL DEFAULT 0
);
CREATE INDEX content_page_elements_page_idx ON content.page_elements (page_id, sort_order);
CREATE TABLE content.blog_categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    name text NOT NULL, slug text NOT NULL UNIQUE
);
CREATE TABLE content.blogs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    category_id uuid REFERENCES content.blog_categories(id) ON DELETE RESTRICT,
    author_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    title text NOT NULL, slug text NOT NULL, body text NOT NULL,
    status text NOT NULL DEFAULT 'draft',
    cover_asset_id uuid REFERENCES media_assets(id) ON DELETE SET NULL,
    published_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX content_blog_slug_unique ON content.blogs (lower(slug));
CREATE INDEX content_blog_published_idx ON content.blogs (published_at DESC) WHERE status = 'published';

CREATE TABLE identity.followed_shops (
    user_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE CASCADE,
    shop_id uuid NOT NULL REFERENCES sellers.shops(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, shop_id)
);
CREATE TABLE identity.recent_products (
    user_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE CASCADE,
    product_id uuid NOT NULL REFERENCES catalog.products(id) ON DELETE CASCADE,
    viewed_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, product_id)
);
CREATE INDEX identity_recent_products_time_idx ON identity.recent_products (user_id, viewed_at DESC);
CREATE TABLE identity.search_history (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    query text NOT NULL, searched_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX identity_search_history_user_idx ON identity.search_history (user_id, searched_at DESC);
