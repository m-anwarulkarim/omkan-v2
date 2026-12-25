-- 08: Content — blogs, blog_categories, pages, contacts, business_settings.
-- These go into a 'content' schema; create it if the migration doesn't have it yet.

BEGIN;

CREATE SCHEMA IF NOT EXISTS content;

CREATE TABLE IF NOT EXISTS content.blog_categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    name text NOT NULL, slug text NOT NULL UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS content.blogs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    category_id uuid REFERENCES content.blog_categories(id) ON DELETE SET NULL,
    title text NOT NULL, slug text NOT NULL UNIQUE,
    short_description text, description text,
    banner text, meta_title text, meta_description text,
    status boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS content.pages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    title text NOT NULL, slug text NOT NULL UNIQUE,
    content text, meta_title text, meta_description text,
    status boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS content.contacts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    name text, email text, phone text,
    subject text, message text, status text NOT NULL DEFAULT 'new',
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS content.settings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    key text NOT NULL UNIQUE, value text,
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Blog categories
INSERT INTO content.blog_categories (legacy_id, name, slug)
SELECT bc.id::bigint, bc.category_name, LOWER(REPLACE(bc.category_name, ' ', '-'))
FROM legacy.blog_categories bc
ON CONFLICT (legacy_id) DO NOTHING;

-- Blogs
INSERT INTO content.blogs (legacy_id, category_id, title, slug, short_description,
    description, banner, meta_title, meta_description, status, created_at)
SELECT b.id::bigint,
       bcat.id,
       COALESCE(b.title, 'Untitled'),
       COALESCE(NULLIF(b.slug, ''), 'blog-' || b.id),
       b.short_description,
       b.description,
       b.banner,
       b.meta_title,
       b.meta_description,
       COALESCE(b.status::int, 1) = 1,
       b.created_at::timestamptz
FROM legacy.blogs b
LEFT JOIN content.blog_categories bcat ON bcat.legacy_id = b.category_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- Pages
INSERT INTO content.pages (legacy_id, title, slug, content, meta_title, meta_description, created_at)
SELECT p.id::bigint,
       COALESCE(pt.title, 'Page ' || p.id),
       COALESCE(NULLIF(p.slug, ''), 'page-' || p.id),
       pt.content,
       pt.meta_title,
       pt.meta_description,
       p.created_at::timestamptz
FROM legacy.pages p
LEFT JOIN legacy.page_translations pt ON pt.page_id = p.id AND pt.lang = 'en'
ON CONFLICT (legacy_id) DO NOTHING;

-- Contacts
INSERT INTO content.contacts (legacy_id, name, email, phone, subject, message, status, created_at)
SELECT c.id::bigint,
       c.name, c.email, c.phone, c.subject, c.message,
       CASE WHEN c.status::int = 1 THEN 'read' ELSE 'new' END,
       c.created_at::timestamptz
FROM legacy.contacts c
ON CONFLICT (legacy_id) DO NOTHING;

-- Business settings
INSERT INTO content.settings (legacy_id, key, value)
SELECT bs.id::bigint, bs.type, bs.value
FROM legacy.business_settings bs
ON CONFLICT (legacy_id) DO NOTHING;

-- id_map
INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'blog_categories', legacy_id, 'content.blog_categories', id FROM content.blog_categories WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'blogs', legacy_id, 'content.blogs', id FROM content.blogs WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'pages', legacy_id, 'content.pages', id FROM content.pages WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

COMMIT;
