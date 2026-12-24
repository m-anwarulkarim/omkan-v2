-- Generated from docs/completed/source-audit/11_LIVE_DATABASE_SCHEMA.md; do not edit by hand.

-- All source values are staged as text, except binary values (bytea).

-- Original MySQL types and flags are retained in legacy.source_columns.

CREATE SCHEMA IF NOT EXISTS legacy;

CREATE TABLE legacy.source_columns (
    source_table text NOT NULL,
    ordinal_position integer NOT NULL,
    column_name text NOT NULL,
    mysql_type text NOT NULL,
    is_nullable boolean NOT NULL,
    source_key text NOT NULL,
    source_extra text NOT NULL,
    staging_type text NOT NULL,
    PRIMARY KEY (source_table, column_name),
    UNIQUE (source_table, ordinal_position)
  );

CREATE TABLE legacy.import_results (
    source_table text PRIMARY KEY,
    source_rows bigint NOT NULL CHECK (source_rows >= 0),
    imported_rows bigint NOT NULL CHECK (imported_rows >= 0),
    stream_sha256 char(64) NOT NULL,
    source_schema text NOT NULL,
    imported_at timestamptz NOT NULL DEFAULT now(),
    CHECK (source_rows = imported_rows)
  );

CREATE TABLE legacy.source_indexes (
    source_table text NOT NULL,
    index_name text NOT NULL,
    index_kind text NOT NULL,
    ordered_columns text NOT NULL,
    index_method text NOT NULL,
    PRIMARY KEY (source_table, index_name)
  );

CREATE TABLE legacy.source_foreign_keys (
    source_table text NOT NULL,
    column_name text NOT NULL,
    referenced_table text NOT NULL,
    referenced_column text NOT NULL,
    constraint_name text PRIMARY KEY
  );

CREATE TABLE legacy."addons" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text,
  "unique_identifier" text,
  "version" text,
  "activated" text NOT NULL,
  "image" text,
  "purchase_code" text,
  "created_at" text,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('addons', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('addons', 2, 'name', 'varchar(255)', true, '—', '—', 'text'),
  ('addons', 3, 'unique_identifier', 'varchar(255)', true, '—', '—', 'text'),
  ('addons', 4, 'version', 'varchar(255)', true, '—', '—', 'text'),
  ('addons', 5, 'activated', 'int(1)', false, '—', '—', 'text'),
  ('addons', 6, 'image', 'varchar(1000)', true, '—', '—', 'text'),
  ('addons', 7, 'purchase_code', 'varchar(255)', true, '—', '—', 'text'),
  ('addons', 8, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('addons', 9, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."addresses" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "address" text,
  "country_id" text,
  "state_id" text,
  "city_id" text,
  "area_id" text,
  "longitude" text,
  "latitude" text,
  "postal_code" text,
  "phone" text,
  "set_default" text NOT NULL,
  "set_billing" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('addresses', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('addresses', 2, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('addresses', 3, 'address', 'varchar(255)', true, '—', '—', 'text'),
  ('addresses', 4, 'country_id', 'int(11)', true, '—', '—', 'text'),
  ('addresses', 5, 'state_id', 'int(11)', true, '—', '—', 'text'),
  ('addresses', 6, 'city_id', 'int(11)', true, '—', '—', 'text'),
  ('addresses', 7, 'area_id', 'int(11)', true, '—', '—', 'text'),
  ('addresses', 8, 'longitude', 'float(17,15)', true, '—', '—', 'text'),
  ('addresses', 9, 'latitude', 'float(17,15)', true, '—', '—', 'text'),
  ('addresses', 10, 'postal_code', 'varchar(255)', true, '—', '—', 'text'),
  ('addresses', 11, 'phone', 'varchar(255)', true, '—', '—', 'text'),
  ('addresses', 12, 'set_default', 'int(1)', false, '—', '—', 'text'),
  ('addresses', 13, 'set_billing', 'varchar(20)', true, '—', '—', 'text'),
  ('addresses', 14, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('addresses', 15, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."affiliate_configs" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "type" text,
  "value" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('affiliate_configs', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('affiliate_configs', 2, 'type', 'varchar(1000)', true, '—', '—', 'text'),
  ('affiliate_configs', 3, 'value', 'text', true, '—', '—', 'text'),
  ('affiliate_configs', 4, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('affiliate_configs', 5, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."affiliate_logs" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text,
  "guest_id" text,
  "referred_by_user" text NOT NULL,
  "amount" text NOT NULL,
  "order_id" text,
  "order_detail_id" text,
  "affiliate_type" text NOT NULL,
  "status" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('affiliate_logs', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('affiliate_logs', 2, 'user_id', 'int(11)', true, '—', '—', 'text'),
  ('affiliate_logs', 3, 'guest_id', 'int(11)', true, '—', '—', 'text'),
  ('affiliate_logs', 4, 'referred_by_user', 'int(11)', false, '—', '—', 'text'),
  ('affiliate_logs', 5, 'amount', 'double(20,2)', false, '—', '—', 'text'),
  ('affiliate_logs', 6, 'order_id', 'bigint(20)', true, '—', '—', 'text'),
  ('affiliate_logs', 7, 'order_detail_id', 'bigint(20)', true, '—', '—', 'text'),
  ('affiliate_logs', 8, 'affiliate_type', 'varchar(255)', false, '—', '—', 'text'),
  ('affiliate_logs', 9, 'status', 'tinyint(4)', false, '—', '—', 'text'),
  ('affiliate_logs', 10, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('affiliate_logs', 11, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."affiliate_options" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "type" text,
  "details" text,
  "percentage" text NOT NULL,
  "status" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('affiliate_options', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('affiliate_options', 2, 'type', 'varchar(255)', true, '—', '—', 'text'),
  ('affiliate_options', 3, 'details', 'longtext', true, '—', '—', 'text'),
  ('affiliate_options', 4, 'percentage', 'double', false, '—', '—', 'text'),
  ('affiliate_options', 5, 'status', 'int(1)', false, '—', '—', 'text'),
  ('affiliate_options', 6, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('affiliate_options', 7, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."affiliate_payments" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "affiliate_user_id" text NOT NULL,
  "amount" text NOT NULL,
  "payment_method" text NOT NULL,
  "payment_details" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('affiliate_payments', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('affiliate_payments', 2, 'affiliate_user_id', 'int(11)', false, '—', '—', 'text'),
  ('affiliate_payments', 3, 'amount', 'double(8,2)', false, '—', '—', 'text'),
  ('affiliate_payments', 4, 'payment_method', 'varchar(255)', false, '—', '—', 'text'),
  ('affiliate_payments', 5, 'payment_details', 'longtext', true, '—', '—', 'text'),
  ('affiliate_payments', 6, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('affiliate_payments', 7, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."affiliate_stats" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "affiliate_user_id" text NOT NULL,
  "no_of_click" text NOT NULL,
  "no_of_order_item" text NOT NULL,
  "no_of_delivered" text NOT NULL,
  "no_of_cancel" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('affiliate_stats', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('affiliate_stats', 2, 'affiliate_user_id', 'int(11)', false, '—', '—', 'text'),
  ('affiliate_stats', 3, 'no_of_click', 'int(11)', false, '—', '—', 'text'),
  ('affiliate_stats', 4, 'no_of_order_item', 'int(11)', false, '—', '—', 'text'),
  ('affiliate_stats', 5, 'no_of_delivered', 'int(11)', false, '—', '—', 'text'),
  ('affiliate_stats', 6, 'no_of_cancel', 'int(11)', false, '—', '—', 'text'),
  ('affiliate_stats', 7, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('affiliate_stats', 8, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."affiliate_users" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "paypal_email" text,
  "bank_information" text,
  "user_id" text NOT NULL,
  "informations" text,
  "balance" text NOT NULL,
  "status" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('affiliate_users', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('affiliate_users', 2, 'paypal_email', 'varchar(255)', true, '—', '—', 'text'),
  ('affiliate_users', 3, 'bank_information', 'text', true, '—', '—', 'text'),
  ('affiliate_users', 4, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('affiliate_users', 5, 'informations', 'text', true, '—', '—', 'text'),
  ('affiliate_users', 6, 'balance', 'double(10,2)', false, '—', '—', 'text'),
  ('affiliate_users', 7, 'status', 'int(1)', false, '—', '—', 'text'),
  ('affiliate_users', 8, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('affiliate_users', 9, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."affiliate_withdraw_requests" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "amount" text NOT NULL,
  "status" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('affiliate_withdraw_requests', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('affiliate_withdraw_requests', 2, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('affiliate_withdraw_requests', 3, 'amount', 'double(10,2)', false, '—', '—', 'text'),
  ('affiliate_withdraw_requests', 4, 'status', 'int(1)', false, '—', '—', 'text'),
  ('affiliate_withdraw_requests', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('affiliate_withdraw_requests', 6, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."ai_prompts" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "identifier" text NOT NULL,
  "prompt" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('ai_prompts', 1, 'id', 'bigint(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('ai_prompts', 2, 'identifier', 'varchar(255)', false, '—', '—', 'text'),
  ('ai_prompts', 3, 'prompt', 'text', false, '—', '—', 'text'),
  ('ai_prompts', 4, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('ai_prompts', 5, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."ai_usage_logs" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "prompt_tokens" text,
  "completion_tokens" text,
  "total_tokens" text,
  "model" text,
  "created_at" text,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('ai_usage_logs', 1, 'id', 'bigint(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('ai_usage_logs', 2, 'user_id', 'bigint(20) unsigned', false, 'MUL', '—', 'text'),
  ('ai_usage_logs', 3, 'prompt_tokens', 'int(11)', true, '—', '—', 'text'),
  ('ai_usage_logs', 4, 'completion_tokens', 'int(11)', true, '—', '—', 'text'),
  ('ai_usage_logs', 5, 'total_tokens', 'int(11)', true, '—', '—', 'text'),
  ('ai_usage_logs', 6, 'model', 'varchar(255)', true, '—', '—', 'text'),
  ('ai_usage_logs', 7, 'created_at', 'timestamp', true, 'MUL', '—', 'text'),
  ('ai_usage_logs', 8, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."app_translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "lang" text,
  "lang_key" text,
  "lang_value" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('app_translations', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('app_translations', 2, 'lang', 'varchar(10)', true, '—', '—', 'text'),
  ('app_translations', 3, 'lang_key', 'varchar(255)', true, '—', '—', 'text'),
  ('app_translations', 4, 'lang_value', 'varchar(255)', true, '—', '—', 'text'),
  ('app_translations', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('app_translations', 6, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."area_translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "area_id" text NOT NULL,
  "name" text NOT NULL,
  "lang" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('area_translations', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('area_translations', 2, 'area_id', 'int(11)', false, '—', '—', 'text'),
  ('area_translations', 3, 'name', 'varchar(255)', false, '—', '—', 'text'),
  ('area_translations', 4, 'lang', 'varchar(10)', false, '—', '—', 'text'),
  ('area_translations', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('area_translations', 6, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."areas" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "city_id" text NOT NULL,
  "cost" text NOT NULL,
  "status" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL,
  "deleted_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('areas', 1, 'id', 'bigint(20)', false, 'PRI', 'auto_increment', 'text'),
  ('areas', 2, 'name', 'varchar(255)', false, '—', '—', 'text'),
  ('areas', 3, 'city_id', 'int(11)', false, '—', '—', 'text'),
  ('areas', 4, 'cost', 'double(20,2)', false, '—', '—', 'text'),
  ('areas', 5, 'status', 'int(11)', false, '—', '—', 'text'),
  ('areas', 6, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('areas', 7, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text'),
  ('areas', 8, 'deleted_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."attribute_category" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "category_id" text NOT NULL,
  "attribute_id" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('attribute_category', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('attribute_category', 2, 'category_id', 'int(11)', false, '—', '—', 'text'),
  ('attribute_category', 3, 'attribute_id', 'int(11)', false, '—', '—', 'text'),
  ('attribute_category', 4, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('attribute_category', 5, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."attribute_translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "attribute_id" text NOT NULL,
  "name" text NOT NULL,
  "lang" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('attribute_translations', 1, 'id', 'bigint(20)', false, 'PRI', 'auto_increment', 'text'),
  ('attribute_translations', 2, 'attribute_id', 'bigint(20)', false, '—', '—', 'text'),
  ('attribute_translations', 3, 'name', 'varchar(50)', false, '—', '—', 'text'),
  ('attribute_translations', 4, 'lang', 'varchar(100)', false, '—', '—', 'text'),
  ('attribute_translations', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('attribute_translations', 6, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."attribute_values" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "attribute_id" text NOT NULL,
  "value" text NOT NULL,
  "color_code" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('attribute_values', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('attribute_values', 2, 'attribute_id', 'int(11)', false, '—', '—', 'text'),
  ('attribute_values', 3, 'value', 'varchar(255)', false, '—', '—', 'text'),
  ('attribute_values', 4, 'color_code', 'varchar(100)', true, '—', '—', 'text'),
  ('attribute_values', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('attribute_values', 6, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."attributes" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('attributes', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('attributes', 2, 'name', 'varchar(255)', true, '—', '—', 'text'),
  ('attributes', 3, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('attributes', 4, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."auction_product_bids" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "product_id" text NOT NULL,
  "user_id" text NOT NULL,
  "amount" text NOT NULL,
  "created_at" text,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('auction_product_bids', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('auction_product_bids', 2, 'product_id', 'bigint(20) unsigned', false, '—', '—', 'text'),
  ('auction_product_bids', 3, 'user_id', 'bigint(20) unsigned', false, '—', '—', 'text'),
  ('auction_product_bids', 4, 'amount', 'double(8,2)', false, '—', '—', 'text'),
  ('auction_product_bids', 5, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('auction_product_bids', 6, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."blog_categories" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "category_name" text NOT NULL,
  "slug" text NOT NULL,
  "created_at" text,
  "updated_at" text,
  "deleted_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('blog_categories', 1, 'id', 'bigint(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('blog_categories', 2, 'category_name', 'varchar(255)', false, '—', '—', 'text'),
  ('blog_categories', 3, 'slug', 'varchar(255)', false, '—', '—', 'text'),
  ('blog_categories', 4, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('blog_categories', 5, 'updated_at', 'timestamp', true, '—', '—', 'text'),
  ('blog_categories', 6, 'deleted_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."blogs" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "category_id" text NOT NULL,
  "title" text NOT NULL,
  "slug" text NOT NULL,
  "short_description" text,
  "description" text,
  "banner" text,
  "meta_title" text,
  "meta_img" text,
  "meta_description" text,
  "meta_keywords" text,
  "status" text NOT NULL,
  "news" text NOT NULL,
  "event" text NOT NULL,
  "going_on" text NOT NULL,
  "created_at" text,
  "updated_at" text,
  "deleted_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('blogs', 1, 'id', 'bigint(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('blogs', 2, 'category_id', 'int(11)', false, '—', '—', 'text'),
  ('blogs', 3, 'title', 'varchar(255)', false, '—', '—', 'text'),
  ('blogs', 4, 'slug', 'varchar(255)', false, '—', '—', 'text'),
  ('blogs', 5, 'short_description', 'text', true, '—', '—', 'text'),
  ('blogs', 6, 'description', 'longtext', true, '—', '—', 'text'),
  ('blogs', 7, 'banner', 'int(11)', true, '—', '—', 'text'),
  ('blogs', 8, 'meta_title', 'varchar(255)', true, '—', '—', 'text'),
  ('blogs', 9, 'meta_img', 'int(11)', true, '—', '—', 'text'),
  ('blogs', 10, 'meta_description', 'text', true, '—', '—', 'text'),
  ('blogs', 11, 'meta_keywords', 'text', true, '—', '—', 'text'),
  ('blogs', 12, 'status', 'int(1)', false, '—', '—', 'text'),
  ('blogs', 13, 'news', 'int(1)', false, '—', '—', 'text'),
  ('blogs', 14, 'event', 'int(1)', false, '—', '—', 'text'),
  ('blogs', 15, 'going_on', 'int(1)', false, '—', '—', 'text'),
  ('blogs', 16, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('blogs', 17, 'updated_at', 'timestamp', true, '—', '—', 'text'),
  ('blogs', 18, 'deleted_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."brand_translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "brand_id" text NOT NULL,
  "name" text NOT NULL,
  "lang" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('brand_translations', 1, 'id', 'bigint(20)', false, 'PRI', 'auto_increment', 'text'),
  ('brand_translations', 2, 'brand_id', 'bigint(20)', false, '—', '—', 'text'),
  ('brand_translations', 3, 'name', 'varchar(50)', false, '—', '—', 'text'),
  ('brand_translations', 4, 'lang', 'varchar(100)', false, '—', '—', 'text'),
  ('brand_translations', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('brand_translations', 6, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."brands" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "logo" text,
  "top" text NOT NULL,
  "slug" text,
  "meta_title" text,
  "meta_description" text,
  "meta_keywords" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('brands', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('brands', 2, 'name', 'varchar(50)', false, '—', '—', 'text'),
  ('brands', 3, 'logo', 'varchar(100)', true, '—', '—', 'text'),
  ('brands', 4, 'top', 'int(1)', false, '—', '—', 'text'),
  ('brands', 5, 'slug', 'varchar(255)', true, '—', '—', 'text'),
  ('brands', 6, 'meta_title', 'varchar(255)', true, '—', '—', 'text'),
  ('brands', 7, 'meta_description', 'text', true, '—', '—', 'text'),
  ('brands', 8, 'meta_keywords', 'varchar(255)', true, '—', '—', 'text'),
  ('brands', 9, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('brands', 10, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."business_settings" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "type" text NOT NULL,
  "value" text,
  "lang" text,
  "created_at" text NOT NULL,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('business_settings', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('business_settings', 2, 'type', 'varchar(255)', false, '—', '—', 'text'),
  ('business_settings', 3, 'value', 'longtext', true, '—', '—', 'text'),
  ('business_settings', 4, 'lang', 'varchar(30)', true, '—', '—', 'text'),
  ('business_settings', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('business_settings', 6, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."carrier_range_prices" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "carrier_id" text NOT NULL,
  "carrier_range_id" text NOT NULL,
  "zone_id" text NOT NULL,
  "price" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('carrier_range_prices', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('carrier_range_prices', 2, 'carrier_id', 'int(11)', false, '—', '—', 'text'),
  ('carrier_range_prices', 3, 'carrier_range_id', 'int(11)', false, '—', '—', 'text'),
  ('carrier_range_prices', 4, 'zone_id', 'int(11)', false, '—', '—', 'text'),
  ('carrier_range_prices', 5, 'price', 'double(8,2)', false, '—', '—', 'text'),
  ('carrier_range_prices', 6, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('carrier_range_prices', 7, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."carrier_ranges" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "carrier_id" text NOT NULL,
  "billing_type" text NOT NULL,
  "delimiter1" text NOT NULL,
  "delimiter2" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('carrier_ranges', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('carrier_ranges', 2, 'carrier_id', 'int(11)', false, '—', '—', 'text'),
  ('carrier_ranges', 3, 'billing_type', 'varchar(20)', false, '—', '—', 'text'),
  ('carrier_ranges', 4, 'delimiter1', 'double(25,2)', false, '—', '—', 'text'),
  ('carrier_ranges', 5, 'delimiter2', 'double(25,2)', false, '—', '—', 'text'),
  ('carrier_ranges', 6, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('carrier_ranges', 7, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."carriers" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "logo" text,
  "transit_time" text NOT NULL,
  "free_shipping" text NOT NULL,
  "status" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('carriers', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('carriers', 2, 'name', 'varchar(255)', false, '—', '—', 'text'),
  ('carriers', 3, 'logo', 'int(11)', true, '—', '—', 'text'),
  ('carriers', 4, 'transit_time', 'varchar(255)', false, '—', '—', 'text'),
  ('carriers', 5, 'free_shipping', 'tinyint(1)', false, '—', '—', 'text'),
  ('carriers', 6, 'status', 'tinyint(1)', false, '—', '—', 'text'),
  ('carriers', 7, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('carriers', 8, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."carts" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "status" text NOT NULL,
  "owner_id" text,
  "user_id" text,
  "temp_user_id" text,
  "address_id" text NOT NULL,
  "billing_address" text NOT NULL,
  "product_id" text,
  "variation" text,
  "price" text,
  "tax" text,
  "shipping_cost" text NOT NULL,
  "shipping_type" text NOT NULL,
  "pickup_point" text,
  "carrier_id" text,
  "discount" text NOT NULL,
  "product_referral_code" text,
  "coupon_code" text,
  "coupon_applied" text NOT NULL,
  "quantity" text NOT NULL,
  "created_at" text,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('carts', 1, 'id', 'int(11) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('carts', 2, 'status', 'tinyint(1)', false, '—', '—', 'text'),
  ('carts', 3, 'owner_id', 'int(11)', true, '—', '—', 'text'),
  ('carts', 4, 'user_id', 'int(11)', true, '—', '—', 'text'),
  ('carts', 5, 'temp_user_id', 'varchar(255)', true, '—', '—', 'text'),
  ('carts', 6, 'address_id', 'int(11)', false, '—', '—', 'text'),
  ('carts', 7, 'billing_address', 'int(11)', false, '—', '—', 'text'),
  ('carts', 8, 'product_id', 'int(11)', true, '—', '—', 'text'),
  ('carts', 9, 'variation', 'text', true, '—', '—', 'text'),
  ('carts', 10, 'price', 'double(20,2)', true, '—', '—', 'text'),
  ('carts', 11, 'tax', 'double(20,2)', true, '—', '—', 'text'),
  ('carts', 12, 'shipping_cost', 'double(20,2)', false, '—', '—', 'text'),
  ('carts', 13, 'shipping_type', 'varchar(30)', false, '—', '—', 'text'),
  ('carts', 14, 'pickup_point', 'int(11)', true, '—', '—', 'text'),
  ('carts', 15, 'carrier_id', 'int(11)', true, '—', '—', 'text'),
  ('carts', 16, 'discount', 'double(10,2)', false, '—', '—', 'text'),
  ('carts', 17, 'product_referral_code', 'varchar(255)', true, '—', '—', 'text'),
  ('carts', 18, 'coupon_code', 'varchar(255)', true, '—', '—', 'text'),
  ('carts', 19, 'coupon_applied', 'tinyint(4)', false, '—', '—', 'text'),
  ('carts', 20, 'quantity', 'int(11)', false, '—', '—', 'text'),
  ('carts', 21, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('carts', 22, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."categories" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "parent_id" text,
  "level" text NOT NULL,
  "name" text NOT NULL,
  "order_level" text NOT NULL,
  "commision_rate" text NOT NULL,
  "discount" text NOT NULL,
  "discount_start_date" text,
  "discount_end_date" text,
  "banner" text,
  "icon" text,
  "cover_image" text,
  "featured" text NOT NULL,
  "hot_category" text NOT NULL,
  "top" text NOT NULL,
  "digital" text NOT NULL,
  "slug" text,
  "refund_request_time" text,
  "meta_title" text,
  "meta_description" text,
  "meta_keywords" text,
  "created_at" text NOT NULL,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('categories', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('categories', 2, 'parent_id', 'int(11)', true, '—', '—', 'text'),
  ('categories', 3, 'level', 'int(11)', false, '—', '—', 'text'),
  ('categories', 4, 'name', 'varchar(50)', false, '—', '—', 'text'),
  ('categories', 5, 'order_level', 'int(11)', false, '—', '—', 'text'),
  ('categories', 6, 'commision_rate', 'double(8,2)', false, '—', '—', 'text'),
  ('categories', 7, 'discount', 'double(20,2)', false, '—', '—', 'text'),
  ('categories', 8, 'discount_start_date', 'int(11)', true, '—', '—', 'text'),
  ('categories', 9, 'discount_end_date', 'int(11)', true, '—', '—', 'text'),
  ('categories', 10, 'banner', 'varchar(100)', true, '—', '—', 'text'),
  ('categories', 11, 'icon', 'varchar(100)', true, '—', '—', 'text'),
  ('categories', 12, 'cover_image', 'varchar(100)', true, '—', '—', 'text'),
  ('categories', 13, 'featured', 'int(1)', false, '—', '—', 'text'),
  ('categories', 14, 'hot_category', 'enum(''0'',''1'')', false, '—', '—', 'text'),
  ('categories', 15, 'top', 'int(1)', false, '—', '—', 'text'),
  ('categories', 16, 'digital', 'int(1)', false, '—', '—', 'text'),
  ('categories', 17, 'slug', 'varchar(255)', true, 'MUL', '—', 'text'),
  ('categories', 18, 'refund_request_time', 'int(10) unsigned', true, '—', '—', 'text'),
  ('categories', 19, 'meta_title', 'varchar(255)', true, '—', '—', 'text'),
  ('categories', 20, 'meta_description', 'text', true, '—', '—', 'text'),
  ('categories', 21, 'meta_keywords', 'varchar(255)', true, '—', '—', 'text'),
  ('categories', 22, 'created_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text'),
  ('categories', 23, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."category_translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "category_id" text NOT NULL,
  "name" text NOT NULL,
  "lang" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('category_translations', 1, 'id', 'bigint(20)', false, 'PRI', 'auto_increment', 'text'),
  ('category_translations', 2, 'category_id', 'bigint(20)', false, '—', '—', 'text'),
  ('category_translations', 3, 'name', 'varchar(50)', false, '—', '—', 'text'),
  ('category_translations', 4, 'lang', 'varchar(100)', false, '—', '—', 'text'),
  ('category_translations', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('category_translations', 6, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."cities" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "state_id" text,
  "country_id" text,
  "cost" text NOT NULL,
  "status" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL,
  "deleted_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('cities', 1, 'id', 'bigint(20)', false, 'PRI', 'auto_increment', 'text'),
  ('cities', 2, 'name', 'varchar(255)', false, '—', '—', 'text'),
  ('cities', 3, 'state_id', 'int(11)', true, '—', '—', 'text'),
  ('cities', 4, 'country_id', 'int(11)', true, '—', '—', 'text'),
  ('cities', 5, 'cost', 'double(20,2)', false, '—', '—', 'text'),
  ('cities', 6, 'status', 'int(11)', false, '—', '—', 'text'),
  ('cities', 7, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('cities', 8, 'updated_at', 'timestamp', false, '—', '—', 'text'),
  ('cities', 9, 'deleted_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."city_translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "city_id" text NOT NULL,
  "name" text NOT NULL,
  "lang" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('city_translations', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('city_translations', 2, 'city_id', 'int(11)', false, '—', '—', 'text'),
  ('city_translations', 3, 'name', 'varchar(255)', false, '—', '—', 'text'),
  ('city_translations', 4, 'lang', 'varchar(10)', false, '—', '—', 'text'),
  ('city_translations', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('city_translations', 6, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."club_point_details" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "club_point_id" text NOT NULL,
  "product_id" text NOT NULL,
  "product_qty" text NOT NULL,
  "point" text NOT NULL,
  "converted_amount" text,
  "refunded" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('club_point_details', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('club_point_details', 2, 'club_point_id', 'int(11)', false, '—', '—', 'text'),
  ('club_point_details', 3, 'product_id', 'int(11)', false, '—', '—', 'text'),
  ('club_point_details', 4, 'product_qty', 'int(11)', false, '—', '—', 'text'),
  ('club_point_details', 5, 'point', 'double(8,2)', false, '—', '—', 'text'),
  ('club_point_details', 6, 'converted_amount', 'double(8,2)', true, '—', '—', 'text'),
  ('club_point_details', 7, 'refunded', 'int(1)', false, '—', '—', 'text'),
  ('club_point_details', 8, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('club_point_details', 9, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."club_points" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "points" text NOT NULL,
  "order_id" text NOT NULL,
  "convert_status" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('club_points', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('club_points', 2, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('club_points', 3, 'points', 'double(18,2)', false, '—', '—', 'text'),
  ('club_points', 4, 'order_id', 'int(11)', false, '—', '—', 'text'),
  ('club_points', 5, 'convert_status', 'int(1)', false, '—', '—', 'text'),
  ('club_points', 6, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('club_points', 7, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."colors" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text,
  "code" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('colors', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('colors', 2, 'name', 'varchar(30)', true, '—', '—', 'text'),
  ('colors', 3, 'code', 'varchar(10)', true, '—', '—', 'text'),
  ('colors', 4, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('colors', 5, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."combined_orders" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "shipping_address" text,
  "grand_total" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('combined_orders', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('combined_orders', 2, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('combined_orders', 3, 'shipping_address', 'text', true, '—', '—', 'text'),
  ('combined_orders', 4, 'grand_total', 'double(20,2)', false, '—', '—', 'text'),
  ('combined_orders', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('combined_orders', 6, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."commission_histories" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "order_id" text NOT NULL,
  "order_detail_id" text NOT NULL,
  "seller_id" text NOT NULL,
  "admin_commission" text NOT NULL,
  "seller_earning" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('commission_histories', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('commission_histories', 2, 'order_id', 'int(11)', false, '—', '—', 'text'),
  ('commission_histories', 3, 'order_detail_id', 'int(11)', false, '—', '—', 'text'),
  ('commission_histories', 4, 'seller_id', 'int(11)', false, '—', '—', 'text'),
  ('commission_histories', 5, 'admin_commission', 'double(25,2)', false, '—', '—', 'text'),
  ('commission_histories', 6, 'seller_earning', 'double(25,2)', false, '—', '—', 'text'),
  ('commission_histories', 7, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('commission_histories', 8, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."contacts" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "email" text NOT NULL,
  "phone" text,
  "content" text NOT NULL,
  "image" text,
  "reply" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('contacts', 1, 'id', 'int(11) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('contacts', 2, 'name', 'varchar(255)', false, '—', '—', 'text'),
  ('contacts', 3, 'email', 'varchar(191)', false, '—', '—', 'text'),
  ('contacts', 4, 'phone', 'varchar(20)', true, '—', '—', 'text'),
  ('contacts', 5, 'content', 'text', false, '—', '—', 'text'),
  ('contacts', 6, 'image', 'varchar(191)', true, '—', '—', 'text'),
  ('contacts', 7, 'reply', 'text', true, '—', '—', 'text'),
  ('contacts', 8, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('contacts', 9, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."conversations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "sender_id" text NOT NULL,
  "receiver_id" text NOT NULL,
  "title" text,
  "sender_viewed" text NOT NULL,
  "receiver_viewed" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('conversations', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('conversations', 2, 'sender_id', 'int(11)', false, '—', '—', 'text'),
  ('conversations', 3, 'receiver_id', 'int(11)', false, '—', '—', 'text'),
  ('conversations', 4, 'title', 'varchar(1000)', true, '—', '—', 'text'),
  ('conversations', 5, 'sender_viewed', 'int(1)', false, '—', '—', 'text'),
  ('conversations', 6, 'receiver_viewed', 'int(1)', false, '—', '—', 'text'),
  ('conversations', 7, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('conversations', 8, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."countries" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "code" text NOT NULL,
  "name" text NOT NULL,
  "zone_id" text NOT NULL,
  "status" text NOT NULL,
  "created_at" text,
  "updated_at" text,
  "deleted_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('countries', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('countries', 2, 'code', 'varchar(2)', false, '—', '—', 'text'),
  ('countries', 3, 'name', 'varchar(100)', false, '—', '—', 'text'),
  ('countries', 4, 'zone_id', 'int(11)', false, '—', '—', 'text'),
  ('countries', 5, 'status', 'int(1)', false, '—', '—', 'text'),
  ('countries', 6, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('countries', 7, 'updated_at', 'timestamp', true, '—', '—', 'text'),
  ('countries', 8, 'deleted_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."coupon_usages" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "coupon_id" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('coupon_usages', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('coupon_usages', 2, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('coupon_usages', 3, 'coupon_id', 'int(11)', false, '—', '—', 'text'),
  ('coupon_usages', 4, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('coupon_usages', 5, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."coupons" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "type" text NOT NULL,
  "code" text NOT NULL,
  "details" text NOT NULL,
  "discount" text NOT NULL,
  "discount_type" text NOT NULL,
  "start_date" text,
  "end_date" text,
  "status" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('coupons', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('coupons', 2, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('coupons', 3, 'type', 'varchar(255)', false, '—', '—', 'text'),
  ('coupons', 4, 'code', 'varchar(255)', false, '—', '—', 'text'),
  ('coupons', 5, 'details', 'longtext', false, '—', '—', 'text'),
  ('coupons', 6, 'discount', 'double(20,2)', false, '—', '—', 'text'),
  ('coupons', 7, 'discount_type', 'varchar(100)', false, '—', '—', 'text'),
  ('coupons', 8, 'start_date', 'int(15)', true, '—', '—', 'text'),
  ('coupons', 9, 'end_date', 'int(15)', true, '—', '—', 'text'),
  ('coupons', 10, 'status', 'tinyint(1)', false, '—', '—', 'text'),
  ('coupons', 11, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('coupons', 12, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."courier_integrations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "provider" text NOT NULL,
  "enabled" text NOT NULL,
  "credentials" text,
  "created_at" text,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('courier_integrations', 1, 'id', 'bigint(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('courier_integrations', 2, 'provider', 'varchar(40)', false, 'UNI', '—', 'text'),
  ('courier_integrations', 3, 'enabled', 'tinyint(1)', false, '—', '—', 'text'),
  ('courier_integrations', 4, 'credentials', 'text', true, '—', '—', 'text'),
  ('courier_integrations', 5, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('courier_integrations', 6, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."courier_shipments" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "order_id" text NOT NULL,
  "provider" text NOT NULL,
  "booking_mode" text NOT NULL,
  "status" text NOT NULL,
  "consignment_id" text,
  "tracking_code" text,
  "cod_amount" text NOT NULL,
  "notes" text,
  "last_checked_at" text,
  "created_at" text,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('courier_shipments', 1, 'id', 'bigint(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('courier_shipments', 2, 'order_id', 'bigint(20) unsigned', false, 'UNI', '—', 'text'),
  ('courier_shipments', 3, 'provider', 'varchar(40)', false, 'MUL', '—', 'text'),
  ('courier_shipments', 4, 'booking_mode', 'varchar(20)', false, '—', '—', 'text'),
  ('courier_shipments', 5, 'status', 'varchar(80)', false, '—', '—', 'text'),
  ('courier_shipments', 6, 'consignment_id', 'varchar(100)', true, '—', '—', 'text'),
  ('courier_shipments', 7, 'tracking_code', 'varchar(100)', true, '—', '—', 'text'),
  ('courier_shipments', 8, 'cod_amount', 'decimal(12,2)', false, '—', '—', 'text'),
  ('courier_shipments', 9, 'notes', 'text', true, '—', '—', 'text'),
  ('courier_shipments', 10, 'last_checked_at', 'timestamp', true, '—', '—', 'text'),
  ('courier_shipments', 11, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('courier_shipments', 12, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."currencies" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "symbol" text NOT NULL,
  "exchange_rate" text NOT NULL,
  "status" text NOT NULL,
  "code" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('currencies', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('currencies', 2, 'name', 'varchar(255)', false, '—', '—', 'text'),
  ('currencies', 3, 'symbol', 'varchar(255)', false, '—', '—', 'text'),
  ('currencies', 4, 'exchange_rate', 'double(10,5)', false, '—', '—', 'text'),
  ('currencies', 5, 'status', 'int(10)', false, '—', '—', 'text'),
  ('currencies', 6, 'code', 'varchar(20)', true, '—', '—', 'text'),
  ('currencies', 7, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('currencies', 8, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."custom_alerts" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "status" text NOT NULL,
  "type" text NOT NULL,
  "banner" text,
  "link" text NOT NULL,
  "description" text NOT NULL,
  "text_color" text,
  "background_color" text,
  "auto_hide" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('custom_alerts', 1, 'id', 'int(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('custom_alerts', 2, 'status', 'int(1)', false, '—', '—', 'text'),
  ('custom_alerts', 3, 'type', 'varchar(191)', false, '—', '—', 'text'),
  ('custom_alerts', 4, 'banner', 'varchar(191)', true, '—', '—', 'text'),
  ('custom_alerts', 5, 'link', 'varchar(191)', false, '—', '—', 'text'),
  ('custom_alerts', 6, 'description', 'text', false, '—', '—', 'text'),
  ('custom_alerts', 7, 'text_color', 'varchar(191)', true, '—', '—', 'text'),
  ('custom_alerts', 8, 'background_color', 'varchar(191)', true, '—', '—', 'text'),
  ('custom_alerts', 9, 'auto_hide', 'int(11)', true, '—', '—', 'text'),
  ('custom_alerts', 10, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('custom_alerts', 11, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."custom_label_translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "custom_label_id" text NOT NULL,
  "text" text NOT NULL,
  "lang" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('custom_label_translations', 1, 'id', 'bigint(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('custom_label_translations', 2, 'custom_label_id', 'bigint(20)', false, '—', '—', 'text'),
  ('custom_label_translations', 3, 'text', 'varchar(255)', false, '—', '—', 'text'),
  ('custom_label_translations', 4, 'lang', 'varchar(100)', false, '—', '—', 'text'),
  ('custom_label_translations', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('custom_label_translations', 6, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."custom_labels" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "text" text NOT NULL,
  "background_color" text NOT NULL,
  "text_color" text NOT NULL,
  "seller_access" text NOT NULL,
  "status" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('custom_labels', 1, 'id', 'bigint(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('custom_labels', 2, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('custom_labels', 3, 'text', 'varchar(255)', false, '—', '—', 'text'),
  ('custom_labels', 4, 'background_color', 'varchar(255)', false, '—', '—', 'text'),
  ('custom_labels', 5, 'text_color', 'varchar(255)', false, '—', '—', 'text'),
  ('custom_labels', 6, 'seller_access', 'tinyint(4)', false, '—', '—', 'text'),
  ('custom_labels', 7, 'status', 'tinyint(1)', false, '—', '—', 'text'),
  ('custom_labels', 8, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('custom_labels', 9, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."custom_sale_alerts" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "product_id" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('custom_sale_alerts', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('custom_sale_alerts', 2, 'product_id', 'int(11)', false, '—', '—', 'text'),
  ('custom_sale_alerts', 3, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('custom_sale_alerts', 4, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."customer_package_payments" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "customer_package_id" text NOT NULL,
  "payment_method" text NOT NULL,
  "amount" text NOT NULL,
  "payment_details" text,
  "approval" text NOT NULL,
  "offline_payment" text NOT NULL,
  "reciept" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('customer_package_payments', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('customer_package_payments', 2, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('customer_package_payments', 3, 'customer_package_id', 'int(11)', false, '—', '—', 'text'),
  ('customer_package_payments', 4, 'payment_method', 'varchar(255)', false, '—', '—', 'text'),
  ('customer_package_payments', 5, 'amount', 'double(20,2)', false, '—', '—', 'text'),
  ('customer_package_payments', 6, 'payment_details', 'longtext', true, '—', '—', 'text'),
  ('customer_package_payments', 7, 'approval', 'int(1)', false, '—', '—', 'text'),
  ('customer_package_payments', 8, 'offline_payment', 'int(1)', false, '—', '—', 'text'),
  ('customer_package_payments', 9, 'reciept', 'varchar(150)', false, '—', '—', 'text'),
  ('customer_package_payments', 10, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('customer_package_payments', 11, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."customer_package_translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "customer_package_id" text NOT NULL,
  "name" text NOT NULL,
  "lang" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('customer_package_translations', 1, 'id', 'bigint(20)', false, 'PRI', 'auto_increment', 'text'),
  ('customer_package_translations', 2, 'customer_package_id', 'bigint(20)', false, '—', '—', 'text'),
  ('customer_package_translations', 3, 'name', 'varchar(50)', false, '—', '—', 'text'),
  ('customer_package_translations', 4, 'lang', 'varchar(100)', false, '—', '—', 'text'),
  ('customer_package_translations', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('customer_package_translations', 6, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."customer_packages" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text,
  "amount" text,
  "product_upload" text,
  "logo" text,
  "created_at" text,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('customer_packages', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('customer_packages', 2, 'name', 'varchar(255)', true, '—', '—', 'text'),
  ('customer_packages', 3, 'amount', 'double(20,2)', true, '—', '—', 'text'),
  ('customer_packages', 4, 'product_upload', 'int(11)', true, '—', '—', 'text'),
  ('customer_packages', 5, 'logo', 'varchar(150)', true, '—', '—', 'text'),
  ('customer_packages', 6, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('customer_packages', 7, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."customer_product_translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "customer_product_id" text NOT NULL,
  "name" text,
  "unit" text,
  "description" text,
  "lang" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('customer_product_translations', 1, 'id', 'bigint(20)', false, 'PRI', 'auto_increment', 'text'),
  ('customer_product_translations', 2, 'customer_product_id', 'bigint(20)', false, '—', '—', 'text'),
  ('customer_product_translations', 3, 'name', 'varchar(200)', true, '—', '—', 'text'),
  ('customer_product_translations', 4, 'unit', 'varchar(20)', true, '—', '—', 'text'),
  ('customer_product_translations', 5, 'description', 'longtext', true, '—', '—', 'text'),
  ('customer_product_translations', 6, 'lang', 'varchar(100)', false, '—', '—', 'text'),
  ('customer_product_translations', 7, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('customer_product_translations', 8, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."customer_products" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text,
  "published" text NOT NULL,
  "status" text NOT NULL,
  "added_by" text,
  "user_id" text,
  "category_id" text,
  "subcategory_id" text,
  "subsubcategory_id" text,
  "brand_id" text,
  "photos" text,
  "thumbnail_img" text,
  "conditon" text,
  "location" text,
  "video_provider" text,
  "video_link" text,
  "unit" text,
  "tags" text,
  "description" text,
  "unit_price" text,
  "meta_title" text,
  "meta_description" text,
  "meta_img" text,
  "pdf" text,
  "slug" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('customer_products', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('customer_products', 2, 'name', 'varchar(255)', true, '—', '—', 'text'),
  ('customer_products', 3, 'published', 'int(1)', false, '—', '—', 'text'),
  ('customer_products', 4, 'status', 'int(1)', false, '—', '—', 'text'),
  ('customer_products', 5, 'added_by', 'varchar(50)', true, '—', '—', 'text'),
  ('customer_products', 6, 'user_id', 'int(11)', true, '—', '—', 'text'),
  ('customer_products', 7, 'category_id', 'int(11)', true, '—', '—', 'text'),
  ('customer_products', 8, 'subcategory_id', 'int(11)', true, '—', '—', 'text'),
  ('customer_products', 9, 'subsubcategory_id', 'int(11)', true, '—', '—', 'text'),
  ('customer_products', 10, 'brand_id', 'int(11)', true, '—', '—', 'text'),
  ('customer_products', 11, 'photos', 'varchar(255)', true, '—', '—', 'text'),
  ('customer_products', 12, 'thumbnail_img', 'varchar(150)', true, '—', '—', 'text'),
  ('customer_products', 13, 'conditon', 'varchar(50)', true, '—', '—', 'text'),
  ('customer_products', 14, 'location', 'text', true, '—', '—', 'text'),
  ('customer_products', 15, 'video_provider', 'varchar(100)', true, '—', '—', 'text'),
  ('customer_products', 16, 'video_link', 'varchar(200)', true, '—', '—', 'text'),
  ('customer_products', 17, 'unit', 'varchar(200)', true, '—', '—', 'text'),
  ('customer_products', 18, 'tags', 'varchar(255)', true, '—', '—', 'text'),
  ('customer_products', 19, 'description', 'mediumtext', true, '—', '—', 'text'),
  ('customer_products', 20, 'unit_price', 'double(20,2)', true, '—', '—', 'text'),
  ('customer_products', 21, 'meta_title', 'varchar(200)', true, '—', '—', 'text'),
  ('customer_products', 22, 'meta_description', 'varchar(500)', true, '—', '—', 'text'),
  ('customer_products', 23, 'meta_img', 'varchar(150)', true, '—', '—', 'text'),
  ('customer_products', 24, 'pdf', 'varchar(200)', true, '—', '—', 'text'),
  ('customer_products', 25, 'slug', 'varchar(200)', true, '—', '—', 'text'),
  ('customer_products', 26, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('customer_products', 27, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."delivery_boy_collections" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "collection_amount" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('delivery_boy_collections', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('delivery_boy_collections', 2, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('delivery_boy_collections', 3, 'collection_amount', 'double(25,2)', false, '—', '—', 'text'),
  ('delivery_boy_collections', 4, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('delivery_boy_collections', 5, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."delivery_boy_payments" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "payment" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('delivery_boy_payments', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('delivery_boy_payments', 2, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('delivery_boy_payments', 3, 'payment', 'double(25,2)', false, '—', '—', 'text'),
  ('delivery_boy_payments', 4, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('delivery_boy_payments', 5, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."delivery_boys" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "total_collection" text NOT NULL,
  "total_earning" text NOT NULL,
  "monthly_salary" text,
  "order_commission" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('delivery_boys', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('delivery_boys', 2, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('delivery_boys', 3, 'total_collection', 'double(25,2)', false, '—', '—', 'text'),
  ('delivery_boys', 4, 'total_earning', 'double(25,2)', false, '—', '—', 'text'),
  ('delivery_boys', 5, 'monthly_salary', 'double(25,2)', true, '—', '—', 'text'),
  ('delivery_boys', 6, 'order_commission', 'double(25,2)', true, '—', '—', 'text'),
  ('delivery_boys', 7, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('delivery_boys', 8, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."delivery_histories" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "delivery_boy_id" text,
  "order_id" text NOT NULL,
  "delivery_status" text NOT NULL,
  "payment_type" text NOT NULL,
  "earning" text NOT NULL,
  "collection" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('delivery_histories', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('delivery_histories', 2, 'delivery_boy_id', 'int(11)', true, '—', '—', 'text'),
  ('delivery_histories', 3, 'order_id', 'int(11)', false, '—', '—', 'text'),
  ('delivery_histories', 4, 'delivery_status', 'varchar(255)', false, '—', '—', 'text'),
  ('delivery_histories', 5, 'payment_type', 'varchar(20)', false, '—', '—', 'text'),
  ('delivery_histories', 6, 'earning', 'double(25,2)', false, '—', '—', 'text'),
  ('delivery_histories', 7, 'collection', 'double(25,2)', false, '—', '—', 'text'),
  ('delivery_histories', 8, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('delivery_histories', 9, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."dynamic_popups" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "status" text NOT NULL,
  "title" text NOT NULL,
  "summary" text NOT NULL,
  "banner" text,
  "btn_link" text NOT NULL,
  "btn_text" text,
  "btn_text_color" text,
  "btn_background_color" text,
  "show_subscribe_form" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('dynamic_popups', 1, 'id', 'int(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('dynamic_popups', 2, 'status', 'int(1)', false, '—', '—', 'text'),
  ('dynamic_popups', 3, 'title', 'varchar(191)', false, '—', '—', 'text'),
  ('dynamic_popups', 4, 'summary', 'text', false, '—', '—', 'text'),
  ('dynamic_popups', 5, 'banner', 'varchar(191)', true, '—', '—', 'text'),
  ('dynamic_popups', 6, 'btn_link', 'varchar(191)', false, '—', '—', 'text'),
  ('dynamic_popups', 7, 'btn_text', 'varchar(191)', true, '—', '—', 'text'),
  ('dynamic_popups', 8, 'btn_text_color', 'varchar(191)', true, '—', '—', 'text'),
  ('dynamic_popups', 9, 'btn_background_color', 'varchar(191)', true, '—', '—', 'text'),
  ('dynamic_popups', 10, 'show_subscribe_form', 'varchar(191)', true, '—', '—', 'text'),
  ('dynamic_popups', 11, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('dynamic_popups', 12, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."element_styles" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "element_type_id" text NOT NULL,
  "name" text NOT NULL,
  "value" text,
  "created_at" text,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('element_styles', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('element_styles', 2, 'element_type_id', 'int(11)', false, '—', '—', 'text'),
  ('element_styles', 3, 'name', 'varchar(100)', false, '—', '—', 'text'),
  ('element_styles', 4, 'value', 'text', true, '—', '—', 'text'),
  ('element_styles', 5, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('element_styles', 6, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."element_translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "element_id" text NOT NULL,
  "name" text NOT NULL,
  "lang" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('element_translations', 1, 'id', 'bigint(20)', false, '—', '—', 'text'),
  ('element_translations', 2, 'element_id', 'bigint(20)', false, '—', '—', 'text'),
  ('element_translations', 3, 'name', 'varchar(50)', false, '—', '—', 'text'),
  ('element_translations', 4, 'lang', 'varchar(100)', false, '—', '—', 'text'),
  ('element_translations', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('element_translations', 6, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."element_types" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "element_id" text NOT NULL,
  "name" text NOT NULL,
  "is_default" text NOT NULL,
  "created_at" text,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('element_types', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('element_types', 2, 'element_id', 'int(11)', false, '—', '—', 'text'),
  ('element_types', 3, 'name', 'varchar(100)', false, '—', '—', 'text'),
  ('element_types', 4, 'is_default', 'tinyint(1)', false, '—', '—', 'text'),
  ('element_types', 5, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('element_types', 6, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."elements" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "created_at" text,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('elements', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('elements', 2, 'name', 'varchar(255)', false, '—', '—', 'text'),
  ('elements', 3, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('elements', 4, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."email_templates" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "receiver" text NOT NULL,
  "identifier" text NOT NULL,
  "email_type" text NOT NULL,
  "subject" text NOT NULL,
  "default_text" text,
  "status" text NOT NULL,
  "is_status_changeable" text NOT NULL,
  "is_dafault_text_editable" text NOT NULL,
  "addon" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('email_templates', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('email_templates', 2, 'receiver', 'varchar(20)', false, '—', '—', 'text'),
  ('email_templates', 3, 'identifier', 'varchar(100)', false, '—', '—', 'text'),
  ('email_templates', 4, 'email_type', 'varchar(255)', false, '—', '—', 'text'),
  ('email_templates', 5, 'subject', 'varchar(255)', false, '—', '—', 'text'),
  ('email_templates', 6, 'default_text', 'text', true, '—', '—', 'text'),
  ('email_templates', 7, 'status', 'tinyint(1)', false, '—', '—', 'text'),
  ('email_templates', 8, 'is_status_changeable', 'tinyint(1)', false, '—', '—', 'text'),
  ('email_templates', 9, 'is_dafault_text_editable', 'tinyint(1)', false, '—', '—', 'text'),
  ('email_templates', 10, 'addon', 'varchar(50)', true, '—', '—', 'text'),
  ('email_templates', 11, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('email_templates', 12, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."external_sourcing_orders" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "order_code" text NOT NULL,
  "user_id" text,
  "linked_order_id" text,
  "source_tier" text NOT NULL,
  "product_title" text NOT NULL,
  "brand" text,
  "image_url" text,
  "eta_label" text,
  "product_snapshot" text,
  "currency" text NOT NULL,
  "source_unit_price" text NOT NULL,
  "markup_pct" text NOT NULL,
  "unit_price" text NOT NULL,
  "quantity" text NOT NULL,
  "total_amount" text NOT NULL,
  "customer_name" text NOT NULL,
  "customer_phone" text NOT NULL,
  "customer_email" text,
  "delivery_address" text NOT NULL,
  "customer_notes" text,
  "status" text NOT NULL,
  "admin_notes" text,
  "created_at" text,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('external_sourcing_orders', 1, 'id', 'bigint(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('external_sourcing_orders', 2, 'order_code', 'varchar(40)', false, 'UNI', '—', 'text'),
  ('external_sourcing_orders', 3, 'user_id', 'bigint(20) unsigned', true, 'MUL', '—', 'text'),
  ('external_sourcing_orders', 4, 'linked_order_id', 'bigint(20) unsigned', true, 'MUL', '—', 'text'),
  ('external_sourcing_orders', 5, 'source_tier', 'varchar(20)', false, '—', '—', 'text'),
  ('external_sourcing_orders', 6, 'product_title', 'varchar(500)', false, '—', '—', 'text'),
  ('external_sourcing_orders', 7, 'brand', 'varchar(150)', true, '—', '—', 'text'),
  ('external_sourcing_orders', 8, 'image_url', 'text', true, '—', '—', 'text'),
  ('external_sourcing_orders', 9, 'eta_label', 'varchar(120)', true, '—', '—', 'text'),
  ('external_sourcing_orders', 10, 'product_snapshot', 'longtext', true, '—', '—', 'text'),
  ('external_sourcing_orders', 11, 'currency', 'varchar(10)', false, '—', '—', 'text'),
  ('external_sourcing_orders', 12, 'source_unit_price', 'decimal(12,2)', false, '—', '—', 'text'),
  ('external_sourcing_orders', 13, 'markup_pct', 'decimal(6,2)', false, '—', '—', 'text'),
  ('external_sourcing_orders', 14, 'unit_price', 'decimal(12,2)', false, '—', '—', 'text'),
  ('external_sourcing_orders', 15, 'quantity', 'int(10) unsigned', false, '—', '—', 'text'),
  ('external_sourcing_orders', 16, 'total_amount', 'decimal(12,2)', false, '—', '—', 'text'),
  ('external_sourcing_orders', 17, 'customer_name', 'varchar(150)', false, '—', '—', 'text'),
  ('external_sourcing_orders', 18, 'customer_phone', 'varchar(40)', false, '—', '—', 'text'),
  ('external_sourcing_orders', 19, 'customer_email', 'varchar(150)', true, '—', '—', 'text'),
  ('external_sourcing_orders', 20, 'delivery_address', 'text', false, '—', '—', 'text'),
  ('external_sourcing_orders', 21, 'customer_notes', 'text', true, '—', '—', 'text'),
  ('external_sourcing_orders', 22, 'status', 'varchar(30)', false, 'MUL', '—', 'text'),
  ('external_sourcing_orders', 23, 'admin_notes', 'text', true, '—', '—', 'text'),
  ('external_sourcing_orders', 24, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('external_sourcing_orders', 25, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."firebase_notifications" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "title" text,
  "text" text,
  "item_type" text NOT NULL,
  "item_type_id" text NOT NULL,
  "receiver_id" text NOT NULL,
  "is_read" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('firebase_notifications', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('firebase_notifications', 2, 'title', 'varchar(255)', true, '—', '—', 'text'),
  ('firebase_notifications', 3, 'text', 'text', true, '—', '—', 'text'),
  ('firebase_notifications', 4, 'item_type', 'varchar(255)', false, '—', '—', 'text'),
  ('firebase_notifications', 5, 'item_type_id', 'int(11)', false, '—', '—', 'text'),
  ('firebase_notifications', 6, 'receiver_id', 'int(11)', false, '—', '—', 'text'),
  ('firebase_notifications', 7, 'is_read', 'tinyint(1)', false, '—', '—', 'text'),
  ('firebase_notifications', 8, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('firebase_notifications', 9, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."flash_deal_products" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "flash_deal_id" text NOT NULL,
  "product_id" text NOT NULL,
  "discount" text,
  "discount_type" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('flash_deal_products', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('flash_deal_products', 2, 'flash_deal_id', 'int(11)', false, '—', '—', 'text'),
  ('flash_deal_products', 3, 'product_id', 'int(11)', false, '—', '—', 'text'),
  ('flash_deal_products', 4, 'discount', 'double(20,2)', true, '—', '—', 'text'),
  ('flash_deal_products', 5, 'discount_type', 'varchar(20)', true, '—', '—', 'text'),
  ('flash_deal_products', 6, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('flash_deal_products', 7, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."flash_deal_translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "flash_deal_id" text NOT NULL,
  "title" text NOT NULL,
  "lang" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('flash_deal_translations', 1, 'id', 'bigint(20)', false, 'PRI', 'auto_increment', 'text'),
  ('flash_deal_translations', 2, 'flash_deal_id', 'bigint(20)', false, '—', '—', 'text'),
  ('flash_deal_translations', 3, 'title', 'varchar(50)', false, '—', '—', 'text'),
  ('flash_deal_translations', 4, 'lang', 'varchar(100)', false, '—', '—', 'text'),
  ('flash_deal_translations', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('flash_deal_translations', 6, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."flash_deals" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "title" text,
  "start_date" text,
  "end_date" text,
  "status" text NOT NULL,
  "featured" text NOT NULL,
  "background_color" text,
  "text_color" text,
  "banner" text,
  "slug" text,
  "created_at" text,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('flash_deals', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('flash_deals', 2, 'title', 'varchar(255)', true, '—', '—', 'text'),
  ('flash_deals', 3, 'start_date', 'int(20)', true, '—', '—', 'text'),
  ('flash_deals', 4, 'end_date', 'int(20)', true, '—', '—', 'text'),
  ('flash_deals', 5, 'status', 'int(1)', false, '—', '—', 'text'),
  ('flash_deals', 6, 'featured', 'int(1)', false, '—', '—', 'text'),
  ('flash_deals', 7, 'background_color', 'varchar(255)', true, '—', '—', 'text'),
  ('flash_deals', 8, 'text_color', 'varchar(255)', true, '—', '—', 'text'),
  ('flash_deals', 9, 'banner', 'varchar(255)', true, '—', '—', 'text'),
  ('flash_deals', 10, 'slug', 'varchar(255)', true, '—', '—', 'text'),
  ('flash_deals', 11, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('flash_deals', 12, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."follow_sellers" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "user_id" text NOT NULL,
  "shop_id" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('follow_sellers', 1, 'user_id', 'bigint(20)', false, '—', '—', 'text'),
  ('follow_sellers', 2, 'shop_id', 'bigint(20)', false, '—', '—', 'text');

CREATE TABLE legacy."frequently_bought_products" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "product_id" text NOT NULL,
  "frequently_bought_product_id" text,
  "category_id" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('frequently_bought_products', 1, 'product_id', 'int(11)', false, '—', '—', 'text'),
  ('frequently_bought_products', 2, 'frequently_bought_product_id', 'int(11)', true, '—', '—', 'text'),
  ('frequently_bought_products', 3, 'category_id', 'int(11)', true, '—', '—', 'text');

CREATE TABLE legacy."guest_otp_verifications" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "phone" text NOT NULL,
  "otp_code" text NOT NULL,
  "otp_sent_time" text,
  "is_verified" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('guest_otp_verifications', 1, 'id', 'int(20)', false, 'PRI', 'auto_increment', 'text'),
  ('guest_otp_verifications', 2, 'phone', 'varchar(255)', false, '—', '—', 'text'),
  ('guest_otp_verifications', 3, 'otp_code', 'varchar(255)', false, '—', '—', 'text'),
  ('guest_otp_verifications', 4, 'otp_sent_time', 'timestamp', true, '—', '—', 'text'),
  ('guest_otp_verifications', 5, 'is_verified', 'tinyint(1)', false, '—', '—', 'text'),
  ('guest_otp_verifications', 6, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('guest_otp_verifications', 7, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."home_categories" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "category_id" text NOT NULL,
  "subsubcategories" text,
  "status" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('home_categories', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('home_categories', 2, 'category_id', 'int(11)', false, '—', '—', 'text'),
  ('home_categories', 3, 'subsubcategories', 'varchar(1000)', true, '—', '—', 'text'),
  ('home_categories', 4, 'status', 'int(1)', false, '—', '—', 'text'),
  ('home_categories', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('home_categories', 6, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."languages" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "code" text NOT NULL,
  "app_lang_code" text,
  "rtl" text NOT NULL,
  "status" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('languages', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('languages', 2, 'name', 'varchar(100)', false, '—', '—', 'text'),
  ('languages', 3, 'code', 'varchar(100)', false, '—', '—', 'text'),
  ('languages', 4, 'app_lang_code', 'varchar(255)', true, '—', '—', 'text'),
  ('languages', 5, 'rtl', 'int(1)', false, '—', '—', 'text'),
  ('languages', 6, 'status', 'tinyint(1)', false, '—', '—', 'text'),
  ('languages', 7, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('languages', 8, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."last_viewed_products" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "product_id" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('last_viewed_products', 1, 'id', 'int(20)', false, 'PRI', 'auto_increment', 'text'),
  ('last_viewed_products', 2, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('last_viewed_products', 3, 'product_id', 'int(11)', false, '—', '—', 'text'),
  ('last_viewed_products', 4, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('last_viewed_products', 5, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."manual_payment_methods" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "type" text,
  "heading" text,
  "description" text,
  "bank_info" text,
  "photo" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('manual_payment_methods', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('manual_payment_methods', 2, 'type', 'varchar(255)', true, '—', '—', 'text'),
  ('manual_payment_methods', 3, 'heading', 'varchar(255)', true, '—', '—', 'text'),
  ('manual_payment_methods', 4, 'description', 'text', true, '—', '—', 'text'),
  ('manual_payment_methods', 5, 'bank_info', 'text', true, '—', '—', 'text'),
  ('manual_payment_methods', 6, 'photo', 'varchar(255)', true, '—', '—', 'text'),
  ('manual_payment_methods', 7, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('manual_payment_methods', 8, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."measurement_points" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('measurement_points', 1, 'id', 'int(20)', false, 'PRI', 'auto_increment', 'text'),
  ('measurement_points', 2, 'name', 'varchar(191)', false, '—', '—', 'text'),
  ('measurement_points', 3, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('measurement_points', 4, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."messages" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "conversation_id" text NOT NULL,
  "user_id" text NOT NULL,
  "message" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('messages', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('messages', 2, 'conversation_id', 'int(11)', false, '—', '—', 'text'),
  ('messages', 3, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('messages', 4, 'message', 'text', true, '—', '—', 'text'),
  ('messages', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('messages', 6, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."migrations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "migration" text NOT NULL,
  "batch" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('migrations', 1, 'id', 'int(10) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('migrations', 2, 'migration', 'varchar(191)', false, '—', '—', 'text'),
  ('migrations', 3, 'batch', 'int(11)', false, '—', '—', 'text');

CREATE TABLE legacy."model_has_permissions" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "permission_id" text NOT NULL,
  "model_type" text NOT NULL,
  "model_id" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('model_has_permissions', 1, 'permission_id', 'bigint(20) unsigned', false, 'PRI', '—', 'text'),
  ('model_has_permissions', 2, 'model_type', 'varchar(191)', false, 'PRI', '—', 'text'),
  ('model_has_permissions', 3, 'model_id', 'bigint(20) unsigned', false, 'PRI', '—', 'text');

CREATE TABLE legacy."model_has_roles" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "role_id" text NOT NULL,
  "model_type" text NOT NULL,
  "model_id" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('model_has_roles', 1, 'role_id', 'bigint(20) unsigned', false, 'PRI', '—', 'text'),
  ('model_has_roles', 2, 'model_type', 'varchar(191)', false, 'PRI', '—', 'text'),
  ('model_has_roles', 3, 'model_id', 'bigint(20) unsigned', false, 'PRI', '—', 'text');

CREATE TABLE legacy."note_translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "note_id" text NOT NULL,
  "description" text NOT NULL,
  "lang" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('note_translations', 1, 'id', 'bigint(20)', false, 'PRI', 'auto_increment', 'text'),
  ('note_translations', 2, 'note_id', 'bigint(20)', false, '—', '—', 'text'),
  ('note_translations', 3, 'description', 'longtext', false, '—', '—', 'text'),
  ('note_translations', 4, 'lang', 'varchar(100)', false, '—', '—', 'text'),
  ('note_translations', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('note_translations', 6, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."notes" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "note_type" text NOT NULL,
  "description" text NOT NULL,
  "seller_access" text NOT NULL,
  "created_at" text,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('notes', 1, 'id', 'bigint(20)', false, 'PRI', 'auto_increment', 'text'),
  ('notes', 2, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('notes', 3, 'note_type', 'varchar(50)', false, '—', '—', 'text'),
  ('notes', 4, 'description', 'longtext', false, '—', '—', 'text'),
  ('notes', 5, 'seller_access', 'tinyint(4)', false, '—', '—', 'text'),
  ('notes', 6, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('notes', 7, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."notification_type_translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "notification_type_id" text NOT NULL,
  "name" text NOT NULL,
  "default_text" text NOT NULL,
  "lang" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('notification_type_translations', 1, 'id', 'bigint(20)', false, 'PRI', 'auto_increment', 'text'),
  ('notification_type_translations', 2, 'notification_type_id', 'int(11)', false, '—', '—', 'text'),
  ('notification_type_translations', 3, 'name', 'varchar(100)', false, '—', '—', 'text'),
  ('notification_type_translations', 4, 'default_text', 'varchar(255)', false, '—', '—', 'text'),
  ('notification_type_translations', 5, 'lang', 'varchar(100)', false, '—', '—', 'text'),
  ('notification_type_translations', 6, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('notification_type_translations', 7, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."notification_types" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_type" text NOT NULL,
  "type" text NOT NULL,
  "name" text NOT NULL,
  "image" text,
  "default_text" text NOT NULL,
  "status" text NOT NULL,
  "addon" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('notification_types', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('notification_types', 2, 'user_type', 'varchar(20)', false, '—', '—', 'text'),
  ('notification_types', 3, 'type', 'varchar(100)', false, '—', '—', 'text'),
  ('notification_types', 4, 'name', 'varchar(100)', false, '—', '—', 'text'),
  ('notification_types', 5, 'image', 'varchar(100)', true, '—', '—', 'text'),
  ('notification_types', 6, 'default_text', 'varchar(255)', false, '—', '—', 'text'),
  ('notification_types', 7, 'status', 'tinyint(4)', false, '—', '—', 'text'),
  ('notification_types', 8, 'addon', 'varchar(50)', true, '—', '—', 'text'),
  ('notification_types', 9, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('notification_types', 10, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."notifications" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "notification_type_id" text NOT NULL,
  "type" text NOT NULL,
  "notifiable_type" text NOT NULL,
  "notifiable_id" text NOT NULL,
  "data" text NOT NULL,
  "read_at" text,
  "created_at" text,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('notifications', 1, 'id', 'char(36)', false, 'PRI', '—', 'text'),
  ('notifications', 2, 'notification_type_id', 'int(11)', false, '—', '—', 'text'),
  ('notifications', 3, 'type', 'varchar(191)', false, '—', '—', 'text'),
  ('notifications', 4, 'notifiable_type', 'varchar(191)', false, 'MUL', '—', 'text'),
  ('notifications', 5, 'notifiable_id', 'bigint(20) unsigned', false, '—', '—', 'text'),
  ('notifications', 6, 'data', 'text', false, '—', '—', 'text'),
  ('notifications', 7, 'read_at', 'timestamp', true, '—', '—', 'text'),
  ('notifications', 8, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('notifications', 9, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."offline_payout_methods" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "type" text NOT NULL,
  "name" text NOT NULL,
  "image" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('offline_payout_methods', 1, 'id', 'bigint(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('offline_payout_methods', 2, 'type', 'varchar(255)', false, '—', '—', 'text'),
  ('offline_payout_methods', 3, 'name', 'varchar(255)', false, '—', '—', 'text'),
  ('offline_payout_methods', 4, 'image', 'varchar(255)', true, '—', '—', 'text'),
  ('offline_payout_methods', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('offline_payout_methods', 6, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."order_details" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "order_id" text NOT NULL,
  "seller_id" text,
  "product_id" text NOT NULL,
  "variation" text,
  "price" text,
  "coupon_discount" text,
  "tax" text NOT NULL,
  "gst_rate" text,
  "gst_amount" text,
  "shipping_cost" text NOT NULL,
  "quantity" text,
  "payment_status" text NOT NULL,
  "delivery_status" text,
  "refund_days" text NOT NULL,
  "dispute_refund_days" text NOT NULL,
  "reviewed" text NOT NULL,
  "shipping_type" text,
  "pickup_point_id" text,
  "product_referral_code" text,
  "earn_point" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('order_details', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('order_details', 2, 'order_id', 'int(11)', false, '—', '—', 'text'),
  ('order_details', 3, 'seller_id', 'int(11)', true, '—', '—', 'text'),
  ('order_details', 4, 'product_id', 'int(11)', false, '—', '—', 'text'),
  ('order_details', 5, 'variation', 'longtext', true, '—', '—', 'text'),
  ('order_details', 6, 'price', 'double(20,2)', true, '—', '—', 'text'),
  ('order_details', 7, 'coupon_discount', 'double(20,2)', true, '—', '—', 'text'),
  ('order_details', 8, 'tax', 'double(20,2)', false, '—', '—', 'text'),
  ('order_details', 9, 'gst_rate', 'double(20,2)', true, '—', '—', 'text'),
  ('order_details', 10, 'gst_amount', 'double(20,2)', true, '—', '—', 'text'),
  ('order_details', 11, 'shipping_cost', 'double(20,2)', false, '—', '—', 'text'),
  ('order_details', 12, 'quantity', 'int(11)', true, '—', '—', 'text'),
  ('order_details', 13, 'payment_status', 'varchar(10)', false, '—', '—', 'text'),
  ('order_details', 14, 'delivery_status', 'varchar(20)', true, '—', '—', 'text'),
  ('order_details', 15, 'refund_days', 'int(11)', false, '—', '—', 'text'),
  ('order_details', 16, 'dispute_refund_days', 'int(11)', false, '—', '—', 'text'),
  ('order_details', 17, 'reviewed', 'tinyint(1)', false, '—', '—', 'text'),
  ('order_details', 18, 'shipping_type', 'varchar(255)', true, '—', '—', 'text'),
  ('order_details', 19, 'pickup_point_id', 'int(11)', true, '—', '—', 'text'),
  ('order_details', 20, 'product_referral_code', 'varchar(255)', true, '—', '—', 'text'),
  ('order_details', 21, 'earn_point', 'double(25,2)', false, '—', '—', 'text'),
  ('order_details', 22, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('order_details', 23, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."orders" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "combined_order_id" text,
  "user_id" text,
  "guest_id" text,
  "seller_id" text,
  "assign_delivery_boy" text,
  "shipping_address" text,
  "billing_address" text,
  "additional_info" text,
  "shipping_type" text NOT NULL,
  "shipping_method" text,
  "order_from" text NOT NULL,
  "order_source" text,
  "operator" text,
  "pickup_point_id" text NOT NULL,
  "carrier_id" text,
  "delivery_status" text,
  "delivery_status_update_datetime" text,
  "payment_type" text,
  "manual_payment" text NOT NULL,
  "manual_payment_data" text,
  "payment_status" text,
  "payment_details" text,
  "grand_total" text,
  "coupon_discount" text NOT NULL,
  "code" text,
  "invoice_number" text,
  "order_note" text,
  "tracking_code" text,
  "shiprocket_order_id" text,
  "shiprocket_shipment_id" text,
  "shiprocket_status" text,
  "shiprocket_order_status" text,
  "shiprocket_status_code" text NOT NULL,
  "pickup_address_id" text,
  "shiprocket_awb" text,
  "shiprocket_courier_id" text,
  "shiprocket_courier_name" text,
  "awb_assigned_at" text,
  "shiprocket_label_url" text,
  "shiprocket_manifest_url" text,
  "pickup_scheduled_at" text,
  "pickup_token" text,
  "steadfast_consignment_id" text,
  "steadfast_tracking_code" text,
  "steadfast_status" text,
  "pathao_consignment_id" text,
  "pathao_status" text,
  "redx_tracking_id" text,
  "redx_status" text,
  "redx_charge" text,
  "pathao_delivery_fee" text,
  "date" text NOT NULL,
  "viewed" text NOT NULL,
  "delivery_viewed" text NOT NULL,
  "cancel_request" text NOT NULL,
  "cancel_request_at" text NOT NULL,
  "payment_status_viewed" text,
  "commission_calculated" text NOT NULL,
  "delivery_history_date" text NOT NULL,
  "notified" text NOT NULL,
  "delivered_date" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('orders', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('orders', 2, 'combined_order_id', 'int(11)', true, '—', '—', 'text'),
  ('orders', 3, 'user_id', 'int(11)', true, '—', '—', 'text'),
  ('orders', 4, 'guest_id', 'int(11)', true, '—', '—', 'text'),
  ('orders', 5, 'seller_id', 'int(11)', true, '—', '—', 'text'),
  ('orders', 6, 'assign_delivery_boy', 'int(11)', true, '—', '—', 'text'),
  ('orders', 7, 'shipping_address', 'longtext', true, '—', '—', 'text'),
  ('orders', 8, 'billing_address', 'longtext', true, '—', '—', 'text'),
  ('orders', 9, 'additional_info', 'longtext', true, '—', '—', 'text'),
  ('orders', 10, 'shipping_type', 'varchar(50)', false, '—', '—', 'text'),
  ('orders', 11, 'shipping_method', 'varchar(255)', true, '—', '—', 'text'),
  ('orders', 12, 'order_from', 'varchar(20)', false, '—', '—', 'text'),
  ('orders', 13, 'order_source', 'varchar(255)', true, '—', '—', 'text'),
  ('orders', 14, 'operator', 'int(11)', true, '—', '—', 'text'),
  ('orders', 15, 'pickup_point_id', 'int(11)', false, '—', '—', 'text'),
  ('orders', 16, 'carrier_id', 'int(11)', true, '—', '—', 'text'),
  ('orders', 17, 'delivery_status', 'varchar(20)', true, '—', '—', 'text'),
  ('orders', 18, 'delivery_status_update_datetime', 'varchar(255)', true, '—', '—', 'text'),
  ('orders', 19, 'payment_type', 'varchar(20)', true, '—', '—', 'text'),
  ('orders', 20, 'manual_payment', 'int(1)', false, '—', '—', 'text'),
  ('orders', 21, 'manual_payment_data', 'text', true, '—', '—', 'text'),
  ('orders', 22, 'payment_status', 'varchar(20)', true, '—', '—', 'text'),
  ('orders', 23, 'payment_details', 'longtext', true, '—', '—', 'text'),
  ('orders', 24, 'grand_total', 'double(20,2)', true, '—', '—', 'text'),
  ('orders', 25, 'coupon_discount', 'double(20,2)', false, '—', '—', 'text'),
  ('orders', 26, 'code', 'mediumtext', true, '—', '—', 'text'),
  ('orders', 27, 'invoice_number', 'varchar(255)', true, '—', '—', 'text'),
  ('orders', 28, 'order_note', 'varchar(255)', true, '—', '—', 'text'),
  ('orders', 29, 'tracking_code', 'varchar(255)', true, '—', '—', 'text'),
  ('orders', 30, 'shiprocket_order_id', 'bigint(20) unsigned', true, '—', '—', 'text'),
  ('orders', 31, 'shiprocket_shipment_id', 'bigint(20) unsigned', true, '—', '—', 'text'),
  ('orders', 32, 'shiprocket_status', 'varchar(50)', true, '—', '—', 'text'),
  ('orders', 33, 'shiprocket_order_status', 'varchar(255)', true, '—', '—', 'text'),
  ('orders', 34, 'shiprocket_status_code', 'bigint(20)', false, '—', '—', 'text'),
  ('orders', 35, 'pickup_address_id', 'bigint(20) unsigned', true, '—', '—', 'text'),
  ('orders', 36, 'shiprocket_awb', 'varchar(255)', true, '—', '—', 'text'),
  ('orders', 37, 'shiprocket_courier_id', 'bigint(20) unsigned', true, '—', '—', 'text'),
  ('orders', 38, 'shiprocket_courier_name', 'varchar(255)', true, '—', '—', 'text'),
  ('orders', 39, 'awb_assigned_at', 'timestamp', true, '—', '—', 'text'),
  ('orders', 40, 'shiprocket_label_url', 'text', true, '—', '—', 'text'),
  ('orders', 41, 'shiprocket_manifest_url', 'text', true, '—', '—', 'text'),
  ('orders', 42, 'pickup_scheduled_at', 'timestamp', true, '—', '—', 'text'),
  ('orders', 43, 'pickup_token', 'varchar(100)', true, '—', '—', 'text'),
  ('orders', 44, 'steadfast_consignment_id', 'varchar(100)', true, '—', '—', 'text'),
  ('orders', 45, 'steadfast_tracking_code', 'varchar(100)', true, '—', '—', 'text'),
  ('orders', 46, 'steadfast_status', 'varchar(100)', true, '—', '—', 'text'),
  ('orders', 47, 'pathao_consignment_id', 'varchar(100)', true, '—', '—', 'text'),
  ('orders', 48, 'pathao_status', 'varchar(100)', true, '—', '—', 'text'),
  ('orders', 49, 'redx_tracking_id', 'varchar(100)', true, '—', '—', 'text'),
  ('orders', 50, 'redx_status', 'varchar(100)', true, '—', '—', 'text'),
  ('orders', 51, 'redx_charge', 'varchar(100)', true, '—', '—', 'text'),
  ('orders', 52, 'pathao_delivery_fee', 'int(11)', true, '—', '—', 'text'),
  ('orders', 53, 'date', 'int(20)', false, '—', '—', 'text'),
  ('orders', 54, 'viewed', 'int(1)', false, '—', '—', 'text'),
  ('orders', 55, 'delivery_viewed', 'int(1)', false, '—', '—', 'text'),
  ('orders', 56, 'cancel_request', 'tinyint(1)', false, '—', '—', 'text'),
  ('orders', 57, 'cancel_request_at', 'tinyint(1)', false, '—', '—', 'text'),
  ('orders', 58, 'payment_status_viewed', 'int(1)', true, '—', '—', 'text'),
  ('orders', 59, 'commission_calculated', 'int(11)', false, '—', '—', 'text'),
  ('orders', 60, 'delivery_history_date', 'timestamp', false, '—', '—', 'text'),
  ('orders', 61, 'notified', 'tinyint(1)', false, '—', '—', 'text'),
  ('orders', 62, 'delivered_date', 'timestamp', true, '—', '—', 'text'),
  ('orders', 63, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('orders', 64, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."otp_configurations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "type" text,
  "value" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('otp_configurations', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('otp_configurations', 2, 'type', 'varchar(200)', true, '—', '—', 'text'),
  ('otp_configurations', 3, 'value', 'varchar(255)', true, '—', '—', 'text'),
  ('otp_configurations', 4, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('otp_configurations', 5, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."page_translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "page_id" text NOT NULL,
  "title" text NOT NULL,
  "content" text NOT NULL,
  "lang" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('page_translations', 1, 'id', 'bigint(20)', false, 'PRI', 'auto_increment', 'text'),
  ('page_translations', 2, 'page_id', 'bigint(20)', false, '—', '—', 'text'),
  ('page_translations', 3, 'title', 'varchar(255)', false, '—', '—', 'text'),
  ('page_translations', 4, 'content', 'longtext', false, '—', '—', 'text'),
  ('page_translations', 5, 'lang', 'varchar(100)', false, '—', '—', 'text'),
  ('page_translations', 6, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('page_translations', 7, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."pages" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "type" text NOT NULL,
  "title" text,
  "slug" text,
  "content" text,
  "meta_title" text,
  "meta_description" text,
  "keywords" text,
  "meta_image" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('pages', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('pages', 2, 'type', 'varchar(50)', false, '—', '—', 'text'),
  ('pages', 3, 'title', 'varchar(255)', true, '—', '—', 'text'),
  ('pages', 4, 'slug', 'varchar(255)', true, '—', '—', 'text'),
  ('pages', 5, 'content', 'longtext', true, '—', '—', 'text'),
  ('pages', 6, 'meta_title', 'text', true, '—', '—', 'text'),
  ('pages', 7, 'meta_description', 'varchar(1000)', true, '—', '—', 'text'),
  ('pages', 8, 'keywords', 'varchar(1000)', true, '—', '—', 'text'),
  ('pages', 9, 'meta_image', 'varchar(255)', true, '—', '—', 'text'),
  ('pages', 10, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('pages', 11, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."password_resets" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "email" text NOT NULL,
  "token" text NOT NULL,
  "created_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('password_resets', 1, 'email', 'varchar(191)', false, 'MUL', '—', 'text'),
  ('password_resets', 2, 'token', 'varchar(191)', false, '—', '—', 'text'),
  ('password_resets', 3, 'created_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."payku_payments" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "transaction_id" text NOT NULL,
  "start" text NOT NULL,
  "end" text NOT NULL,
  "media" text NOT NULL,
  "transaction_key" text,
  "payment_key" text,
  "verification_key" text NOT NULL,
  "authorization_code" text NOT NULL,
  "last_4_digits" text,
  "installments" text,
  "card_type" text,
  "additional_parameters" text,
  "currency" text NOT NULL,
  "created_at" text,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('payku_payments', 1, 'transaction_id', 'varchar(191)', false, 'PRI', '—', 'text'),
  ('payku_payments', 2, 'start', 'date', false, '—', '—', 'text'),
  ('payku_payments', 3, 'end', 'date', false, '—', '—', 'text'),
  ('payku_payments', 4, 'media', 'varchar(191)', false, '—', '—', 'text'),
  ('payku_payments', 5, 'transaction_key', 'varchar(255)', true, '—', '—', 'text'),
  ('payku_payments', 6, 'payment_key', 'varchar(255)', true, '—', '—', 'text'),
  ('payku_payments', 7, 'verification_key', 'varchar(191)', false, '—', '—', 'text'),
  ('payku_payments', 8, 'authorization_code', 'varchar(191)', false, '—', '—', 'text'),
  ('payku_payments', 9, 'last_4_digits', 'int(10) unsigned', true, '—', '—', 'text'),
  ('payku_payments', 10, 'installments', 'varchar(191)', true, '—', '—', 'text'),
  ('payku_payments', 11, 'card_type', 'varchar(191)', true, '—', '—', 'text'),
  ('payku_payments', 12, 'additional_parameters', 'varchar(191)', true, '—', '—', 'text'),
  ('payku_payments', 13, 'currency', 'varchar(191)', false, '—', '—', 'text'),
  ('payku_payments', 14, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('payku_payments', 15, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."payku_transactions" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "status" text,
  "order" text,
  "email" text,
  "subject" text,
  "url" text,
  "amount" text,
  "notified_at" text,
  "created_at" text,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('payku_transactions', 1, 'id', 'varchar(191)', false, 'PRI', '—', 'text'),
  ('payku_transactions', 2, 'status', 'varchar(191)', true, '—', '—', 'text'),
  ('payku_transactions', 3, 'order', 'varchar(191)', true, 'UNI', '—', 'text'),
  ('payku_transactions', 4, 'email', 'varchar(191)', true, '—', '—', 'text'),
  ('payku_transactions', 5, 'subject', 'varchar(191)', true, '—', '—', 'text'),
  ('payku_transactions', 6, 'url', 'text', true, '—', '—', 'text'),
  ('payku_transactions', 7, 'amount', 'int(10) unsigned', true, '—', '—', 'text'),
  ('payku_transactions', 8, 'notified_at', 'datetime', true, '—', '—', 'text'),
  ('payku_transactions', 9, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('payku_transactions', 10, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."payment_informations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "payment_type" text NOT NULL,
  "payment_name" text,
  "payment_instruction" text,
  "bank_name" text,
  "account_name" text,
  "account_number" text,
  "routing_number" text,
  "set_default" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('payment_informations', 1, 'id', 'bigint(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('payment_informations', 2, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('payment_informations', 3, 'payment_type', 'varchar(255)', false, '—', '—', 'text'),
  ('payment_informations', 4, 'payment_name', 'varchar(255)', true, '—', '—', 'text'),
  ('payment_informations', 5, 'payment_instruction', 'varchar(255)', true, '—', '—', 'text'),
  ('payment_informations', 6, 'bank_name', 'varchar(255)', true, '—', '—', 'text'),
  ('payment_informations', 7, 'account_name', 'varchar(255)', true, '—', '—', 'text'),
  ('payment_informations', 8, 'account_number', 'varchar(255)', true, '—', '—', 'text'),
  ('payment_informations', 9, 'routing_number', 'varchar(255)', true, '—', '—', 'text'),
  ('payment_informations', 10, 'set_default', 'varchar(20)', true, '—', '—', 'text'),
  ('payment_informations', 11, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('payment_informations', 12, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."payment_methods" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "active" text NOT NULL,
  "addon_identifier" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('payment_methods', 1, 'id', 'tinyint(3) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('payment_methods', 2, 'name', 'varchar(255)', false, '—', '—', 'text'),
  ('payment_methods', 3, 'active', 'tinyint(1)', false, '—', '—', 'text'),
  ('payment_methods', 4, 'addon_identifier', 'varchar(191)', true, '—', '—', 'text'),
  ('payment_methods', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('payment_methods', 6, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."payments" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "seller_id" text NOT NULL,
  "amount" text NOT NULL,
  "payment_details" text,
  "payment_method" text,
  "txn_code" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('payments', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('payments', 2, 'seller_id', 'int(11)', false, '—', '—', 'text'),
  ('payments', 3, 'amount', 'double(20,2)', false, '—', '—', 'text'),
  ('payments', 4, 'payment_details', 'longtext', true, '—', '—', 'text'),
  ('payments', 5, 'payment_method', 'varchar(255)', true, '—', '—', 'text'),
  ('payments', 6, 'txn_code', 'varchar(100)', true, '—', '—', 'text'),
  ('payments', 7, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('payments', 8, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."permissions" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "section" text,
  "guard_name" text NOT NULL,
  "created_at" text,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('permissions', 1, 'id', 'bigint(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('permissions', 2, 'name', 'varchar(191)', false, '—', '—', 'text'),
  ('permissions', 3, 'section', 'varchar(50)', true, '—', '—', 'text'),
  ('permissions', 4, 'guard_name', 'varchar(191)', false, '—', '—', 'text'),
  ('permissions', 5, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('permissions', 6, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."personal_access_tokens" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "tokenable_type" text NOT NULL,
  "tokenable_id" text NOT NULL,
  "name" text NOT NULL,
  "token" text NOT NULL,
  "abilities" text,
  "last_used_at" text,
  "expires_at" text,
  "created_at" text,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('personal_access_tokens', 1, 'id', 'bigint(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('personal_access_tokens', 2, 'tokenable_type', 'varchar(191)', false, 'MUL', '—', 'text'),
  ('personal_access_tokens', 3, 'tokenable_id', 'bigint(20) unsigned', false, '—', '—', 'text'),
  ('personal_access_tokens', 4, 'name', 'varchar(191)', false, '—', '—', 'text'),
  ('personal_access_tokens', 5, 'token', 'varchar(64)', false, 'UNI', '—', 'text'),
  ('personal_access_tokens', 6, 'abilities', 'text', true, '—', '—', 'text'),
  ('personal_access_tokens', 7, 'last_used_at', 'timestamp', true, '—', '—', 'text'),
  ('personal_access_tokens', 8, 'expires_at', 'timestamp', true, '—', '—', 'text'),
  ('personal_access_tokens', 9, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('personal_access_tokens', 10, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."pickup_addresses" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "courier_type" text NOT NULL,
  "address_nickname" text NOT NULL,
  "is_primary" text,
  "status" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('pickup_addresses', 1, 'id', 'bigint(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('pickup_addresses', 2, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('pickup_addresses', 3, 'courier_type', 'varchar(255)', false, '—', '—', 'text'),
  ('pickup_addresses', 4, 'address_nickname', 'varchar(255)', false, '—', '—', 'text'),
  ('pickup_addresses', 5, 'is_primary', 'tinyint(1)', true, '—', '—', 'text'),
  ('pickup_addresses', 6, 'status', 'tinyint(4)', true, '—', '—', 'text'),
  ('pickup_addresses', 7, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('pickup_addresses', 8, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."pickup_point_translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "pickup_point_id" text NOT NULL,
  "name" text NOT NULL,
  "address" text NOT NULL,
  "lang" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('pickup_point_translations', 1, 'id', 'bigint(20)', false, 'PRI', 'auto_increment', 'text'),
  ('pickup_point_translations', 2, 'pickup_point_id', 'bigint(20)', false, '—', '—', 'text'),
  ('pickup_point_translations', 3, 'name', 'varchar(50)', false, '—', '—', 'text'),
  ('pickup_point_translations', 4, 'address', 'text', false, '—', '—', 'text'),
  ('pickup_point_translations', 5, 'lang', 'varchar(100)', false, '—', '—', 'text'),
  ('pickup_point_translations', 6, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('pickup_point_translations', 7, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."pickup_points" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "staff_id" text NOT NULL,
  "name" text NOT NULL,
  "address" text NOT NULL,
  "phone" text NOT NULL,
  "pick_up_status" text,
  "cash_on_pickup_status" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('pickup_points', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('pickup_points', 2, 'staff_id', 'int(11)', false, '—', '—', 'text'),
  ('pickup_points', 3, 'name', 'varchar(255)', false, '—', '—', 'text'),
  ('pickup_points', 4, 'address', 'mediumtext', false, '—', '—', 'text'),
  ('pickup_points', 5, 'phone', 'varchar(15)', false, '—', '—', 'text'),
  ('pickup_points', 6, 'pick_up_status', 'int(1)', true, '—', '—', 'text'),
  ('pickup_points', 7, 'cash_on_pickup_status', 'int(1)', true, '—', '—', 'text'),
  ('pickup_points', 8, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('pickup_points', 9, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."product_categories" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "product_id" text NOT NULL,
  "category_id" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('product_categories', 1, 'product_id', 'int(11)', false, '—', '—', 'text'),
  ('product_categories', 2, 'category_id', 'int(11)', false, '—', '—', 'text');

CREATE TABLE legacy."product_queries" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "customer_id" text NOT NULL,
  "seller_id" text NOT NULL,
  "product_id" text NOT NULL,
  "question" text NOT NULL,
  "reply" text,
  "created_at" text,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('product_queries', 1, 'id', 'bigint(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('product_queries', 2, 'customer_id', 'int(11)', false, '—', '—', 'text'),
  ('product_queries', 3, 'seller_id', 'int(11)', false, '—', '—', 'text'),
  ('product_queries', 4, 'product_id', 'int(11)', false, '—', '—', 'text'),
  ('product_queries', 5, 'question', 'longtext', false, '—', '—', 'text'),
  ('product_queries', 6, 'reply', 'longtext', true, '—', '—', 'text'),
  ('product_queries', 7, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('product_queries', 8, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."product_stocks" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "product_id" text NOT NULL,
  "variant" text NOT NULL,
  "sku" text,
  "price" text NOT NULL,
  "qty" text NOT NULL,
  "image" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('product_stocks', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('product_stocks', 2, 'product_id', 'int(11)', false, '—', '—', 'text'),
  ('product_stocks', 3, 'variant', 'varchar(255)', false, '—', '—', 'text'),
  ('product_stocks', 4, 'sku', 'varchar(255)', true, '—', '—', 'text'),
  ('product_stocks', 5, 'price', 'double(20,2)', false, '—', '—', 'text'),
  ('product_stocks', 6, 'qty', 'int(11)', false, '—', '—', 'text'),
  ('product_stocks', 7, 'image', 'int(11)', true, '—', '—', 'text'),
  ('product_stocks', 8, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('product_stocks', 9, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."product_taxes" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "product_id" text NOT NULL,
  "tax_id" text NOT NULL,
  "tax" text NOT NULL,
  "tax_type" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('product_taxes', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('product_taxes', 2, 'product_id', 'int(11)', false, '—', '—', 'text'),
  ('product_taxes', 3, 'tax_id', 'int(11)', false, '—', '—', 'text'),
  ('product_taxes', 4, 'tax', 'double(20,2)', false, '—', '—', 'text'),
  ('product_taxes', 5, 'tax_type', 'varchar(10)', false, '—', '—', 'text'),
  ('product_taxes', 6, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('product_taxes', 7, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."product_translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "product_id" text NOT NULL,
  "name" text,
  "unit" text,
  "description" text,
  "lang" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('product_translations', 1, 'id', 'bigint(20)', false, 'PRI', 'auto_increment', 'text'),
  ('product_translations', 2, 'product_id', 'bigint(20)', false, '—', '—', 'text'),
  ('product_translations', 3, 'name', 'varchar(200)', true, '—', '—', 'text'),
  ('product_translations', 4, 'unit', 'varchar(20)', true, '—', '—', 'text'),
  ('product_translations', 5, 'description', 'longtext', true, '—', '—', 'text'),
  ('product_translations', 6, 'lang', 'varchar(100)', false, '—', '—', 'text'),
  ('product_translations', 7, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('product_translations', 8, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."products" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "added_by" text NOT NULL,
  "user_id" text NOT NULL,
  "category_id" text NOT NULL,
  "brand_id" text,
  "photos" text,
  "thumbnail_img" text,
  "short_video" text,
  "short_video_thumbnail" text,
  "video_provider" text,
  "video_link" text,
  "tags" text,
  "description" text,
  "unit_price" text NOT NULL,
  "purchase_price" text,
  "variant_product" text NOT NULL,
  "attributes" text NOT NULL,
  "choice_options" text,
  "colors" text,
  "variations" text,
  "custom_label_id" text,
  "todays_deal" text NOT NULL,
  "published" text NOT NULL,
  "draft" text NOT NULL,
  "promotional" text NOT NULL,
  "gmc" text NOT NULL,
  "facebook_catalogue" text NOT NULL,
  "pos" text NOT NULL,
  "approved" text NOT NULL,
  "stock_visibility_state" text NOT NULL,
  "cash_on_delivery" text NOT NULL,
  "featured" text NOT NULL,
  "seller_featured" text NOT NULL,
  "current_stock" text NOT NULL,
  "old_unit" text,
  "unit" text,
  "weight" text NOT NULL,
  "min_qty" text NOT NULL,
  "low_stock_quantity" text,
  "discount" text NOT NULL,
  "discount_type" text NOT NULL,
  "discount_start_date" text,
  "discount_end_date" text,
  "starting_bid" text,
  "auction_start_date" text,
  "auction_end_date" text,
  "tax" text,
  "tax_type" text,
  "hsn_code" text,
  "gst_rate" text,
  "shipping_type" text,
  "shipping_cost" text NOT NULL,
  "is_quantity_multiplied" text NOT NULL,
  "est_shipping_days" text,
  "show_estimated_shipping_time" text,
  "shipping_note_id" text,
  "show_shipping_note" text,
  "num_of_sale" text NOT NULL,
  "meta_title" text,
  "meta_description" text,
  "meta_keywords" text,
  "meta_img" text,
  "pdf" text,
  "slug" text NOT NULL,
  "refundable" text NOT NULL,
  "refund_note_id" text,
  "show_refund_notes" text,
  "earn_point" text NOT NULL,
  "rating" text NOT NULL,
  "barcode" text,
  "digital" text NOT NULL,
  "auction_product" text NOT NULL,
  "file_name" text,
  "file_path" text,
  "external_link" text,
  "external_link_btn" text,
  "wholesale_product" text NOT NULL,
  "frequently_bought_selection_type" text,
  "has_warranty" text NOT NULL,
  "warranty_id" text,
  "warranty_note_id" text,
  "show_warranty_note" text,
  "delivery_note_id" text,
  "show_delivery_notes" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('products', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('products', 2, 'name', 'varchar(200)', false, 'MUL', '—', 'text'),
  ('products', 3, 'added_by', 'varchar(6)', false, '—', '—', 'text'),
  ('products', 4, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('products', 5, 'category_id', 'int(11)', false, '—', '—', 'text'),
  ('products', 6, 'brand_id', 'int(11)', true, '—', '—', 'text'),
  ('products', 7, 'photos', 'varchar(2000)', true, '—', '—', 'text'),
  ('products', 8, 'thumbnail_img', 'varchar(100)', true, '—', '—', 'text'),
  ('products', 9, 'short_video', 'varchar(255)', true, '—', '—', 'text'),
  ('products', 10, 'short_video_thumbnail', 'varchar(255)', true, '—', '—', 'text'),
  ('products', 11, 'video_provider', 'varchar(20)', true, '—', '—', 'text'),
  ('products', 12, 'video_link', 'longtext', true, '—', '—', 'text'),
  ('products', 13, 'tags', 'varchar(500)', true, 'MUL', '—', 'text'),
  ('products', 14, 'description', 'longtext', true, '—', '—', 'text'),
  ('products', 15, 'unit_price', 'double(20,2)', false, 'MUL', '—', 'text'),
  ('products', 16, 'purchase_price', 'double(20,2)', true, '—', '—', 'text'),
  ('products', 17, 'variant_product', 'int(1)', false, '—', '—', 'text'),
  ('products', 18, 'attributes', 'varchar(1000)', false, '—', '—', 'text'),
  ('products', 19, 'choice_options', 'mediumtext', true, '—', '—', 'text'),
  ('products', 20, 'colors', 'mediumtext', true, '—', '—', 'text'),
  ('products', 21, 'variations', 'text', true, '—', '—', 'text'),
  ('products', 22, 'custom_label_id', 'varchar(1000)', true, '—', '—', 'text'),
  ('products', 23, 'todays_deal', 'int(11)', false, '—', '—', 'text'),
  ('products', 24, 'published', 'int(11)', false, '—', '—', 'text'),
  ('products', 25, 'draft', 'tinyint(1)', false, '—', '—', 'text'),
  ('products', 26, 'promotional', 'tinyint(1)', false, '—', '—', 'text'),
  ('products', 27, 'gmc', 'tinyint(1)', false, '—', '—', 'text'),
  ('products', 28, 'facebook_catalogue', 'tinyint(1)', false, '—', '—', 'text'),
  ('products', 29, 'pos', 'tinyint(1)', false, '—', '—', 'text'),
  ('products', 30, 'approved', 'tinyint(1)', false, '—', '—', 'text'),
  ('products', 31, 'stock_visibility_state', 'varchar(10)', false, '—', '—', 'text'),
  ('products', 32, 'cash_on_delivery', 'tinyint(1)', false, '—', '—', 'text'),
  ('products', 33, 'featured', 'int(11)', false, '—', '—', 'text'),
  ('products', 34, 'seller_featured', 'int(11)', false, '—', '—', 'text'),
  ('products', 35, 'current_stock', 'int(10)', false, '—', '—', 'text'),
  ('products', 36, 'old_unit', 'varchar(191)', true, '—', '—', 'text'),
  ('products', 37, 'unit', 'int(11)', true, '—', '—', 'text'),
  ('products', 38, 'weight', 'double(8,2)', false, '—', '—', 'text'),
  ('products', 39, 'min_qty', 'int(11)', false, '—', '—', 'text'),
  ('products', 40, 'low_stock_quantity', 'int(11)', true, '—', '—', 'text'),
  ('products', 41, 'discount', 'double(20,2)', false, '—', '—', 'text'),
  ('products', 42, 'discount_type', 'varchar(10)', false, '—', '—', 'text'),
  ('products', 43, 'discount_start_date', 'int(11)', true, '—', '—', 'text'),
  ('products', 44, 'discount_end_date', 'int(11)', true, '—', '—', 'text'),
  ('products', 45, 'starting_bid', 'double(20,2)', true, '—', '—', 'text'),
  ('products', 46, 'auction_start_date', 'int(11)', true, '—', '—', 'text'),
  ('products', 47, 'auction_end_date', 'int(11)', true, '—', '—', 'text'),
  ('products', 48, 'tax', 'double(20,2)', true, '—', '—', 'text'),
  ('products', 49, 'tax_type', 'varchar(10)', true, '—', '—', 'text'),
  ('products', 50, 'hsn_code', 'varchar(20)', true, '—', '—', 'text'),
  ('products', 51, 'gst_rate', 'double(20,2)', true, '—', '—', 'text'),
  ('products', 52, 'shipping_type', 'varchar(20)', true, '—', '—', 'text'),
  ('products', 53, 'shipping_cost', 'double(20,2)', false, '—', '—', 'text'),
  ('products', 54, 'is_quantity_multiplied', 'tinyint(1)', false, '—', '—', 'text'),
  ('products', 55, 'est_shipping_days', 'varchar(20)', true, '—', '—', 'text'),
  ('products', 56, 'show_estimated_shipping_time', 'tinyint(1)', true, '—', '—', 'text'),
  ('products', 57, 'shipping_note_id', 'bigint(20)', true, '—', '—', 'text'),
  ('products', 58, 'show_shipping_note', 'tinyint(1)', true, '—', '—', 'text'),
  ('products', 59, 'num_of_sale', 'int(11)', false, '—', '—', 'text'),
  ('products', 60, 'meta_title', 'mediumtext', true, '—', '—', 'text'),
  ('products', 61, 'meta_description', 'longtext', true, '—', '—', 'text'),
  ('products', 62, 'meta_keywords', 'varchar(255)', true, '—', '—', 'text'),
  ('products', 63, 'meta_img', 'varchar(255)', true, '—', '—', 'text'),
  ('products', 64, 'pdf', 'varchar(255)', true, '—', '—', 'text'),
  ('products', 65, 'slug', 'mediumtext', false, '—', '—', 'text'),
  ('products', 66, 'refundable', 'int(1)', false, '—', '—', 'text'),
  ('products', 67, 'refund_note_id', 'bigint(20)', true, '—', '—', 'text'),
  ('products', 68, 'show_refund_notes', 'tinyint(1)', true, '—', '—', 'text'),
  ('products', 69, 'earn_point', 'double(8,2)', false, '—', '—', 'text'),
  ('products', 70, 'rating', 'double(8,2)', false, '—', '—', 'text'),
  ('products', 71, 'barcode', 'varchar(255)', true, '—', '—', 'text'),
  ('products', 72, 'digital', 'int(1)', false, '—', '—', 'text'),
  ('products', 73, 'auction_product', 'int(1)', false, '—', '—', 'text'),
  ('products', 74, 'file_name', 'varchar(255)', true, '—', '—', 'text'),
  ('products', 75, 'file_path', 'varchar(255)', true, '—', '—', 'text'),
  ('products', 76, 'external_link', 'varchar(500)', true, '—', '—', 'text'),
  ('products', 77, 'external_link_btn', 'varchar(255)', true, '—', '—', 'text'),
  ('products', 78, 'wholesale_product', 'int(1)', false, '—', '—', 'text'),
  ('products', 79, 'frequently_bought_selection_type', 'varchar(19)', true, '—', '—', 'text'),
  ('products', 80, 'has_warranty', 'tinyint(4)', false, '—', '—', 'text'),
  ('products', 81, 'warranty_id', 'int(11)', true, '—', '—', 'text'),
  ('products', 82, 'warranty_note_id', 'int(11)', true, '—', '—', 'text'),
  ('products', 83, 'show_warranty_note', 'tinyint(1)', true, '—', '—', 'text'),
  ('products', 84, 'delivery_note_id', 'bigint(20)', true, '—', '—', 'text'),
  ('products', 85, 'show_delivery_notes', 'tinyint(1)', true, '—', '—', 'text'),
  ('products', 86, 'created_at', 'timestamp', false, 'MUL', '—', 'text'),
  ('products', 87, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."proxypay_payments" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "payment_type" text NOT NULL,
  "reference_id" text NOT NULL,
  "order_id" text,
  "package_id" text,
  "user_id" text NOT NULL,
  "amount" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('proxypay_payments', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('proxypay_payments', 2, 'payment_type', 'varchar(20)', false, '—', '—', 'text'),
  ('proxypay_payments', 3, 'reference_id', 'varchar(20)', false, '—', '—', 'text'),
  ('proxypay_payments', 4, 'order_id', 'int(11)', true, '—', '—', 'text'),
  ('proxypay_payments', 5, 'package_id', 'int(11)', true, '—', '—', 'text'),
  ('proxypay_payments', 6, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('proxypay_payments', 7, 'amount', 'double(25,2)', false, '—', '—', 'text'),
  ('proxypay_payments', 8, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('proxypay_payments', 9, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."refund_reason_translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "refund_reason_id" text NOT NULL,
  "reason" text NOT NULL,
  "lang" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('refund_reason_translations', 1, 'id', 'bigint(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('refund_reason_translations', 2, 'refund_reason_id', 'int(11)', false, '—', '—', 'text'),
  ('refund_reason_translations', 3, 'reason', 'varchar(255)', false, '—', '—', 'text'),
  ('refund_reason_translations', 4, 'lang', 'varchar(100)', false, '—', '—', 'text'),
  ('refund_reason_translations', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('refund_reason_translations', 6, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."refund_reasons" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "type" text NOT NULL,
  "reason" text NOT NULL,
  "status" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('refund_reasons', 1, 'id', 'bigint(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('refund_reasons', 2, 'type', 'varchar(255)', false, '—', '—', 'text'),
  ('refund_reasons', 3, 'reason', 'varchar(255)', false, '—', '—', 'text'),
  ('refund_reasons', 4, 'status', 'int(2)', false, '—', '—', 'text'),
  ('refund_reasons', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('refund_reasons', 6, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."refund_requests" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "refund_code" text,
  "user_id" text NOT NULL,
  "order_id" text NOT NULL,
  "order_detail_id" text NOT NULL,
  "seller_id" text NOT NULL,
  "seller_approval" text NOT NULL,
  "admin_approval" text NOT NULL,
  "refund_amount" text NOT NULL,
  "reason" text,
  "dispute_reason" text,
  "dispute_refund_status" text,
  "dispute_images" text,
  "admin_dispute_reject_reason" text,
  "dispute_refund_created_at" text,
  "refund_approval_datatime" text,
  "dispute_refund_approval_datatime" text,
  "seller_refund_approval_datatime" text,
  "dispute_photo" text,
  "dispute_admin_approval" text,
  "images" text,
  "admin_seen" text NOT NULL,
  "refund_status" text NOT NULL,
  "reject_reason" text,
  "preferred_payment_channel" text,
  "payment_information_id" text,
  "transaction_id" text,
  "photo" text,
  "admin_reject_reason" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('refund_requests', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('refund_requests', 2, 'refund_code', 'varchar(100)', true, 'UNI', '—', 'text'),
  ('refund_requests', 3, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('refund_requests', 4, 'order_id', 'int(11)', false, '—', '—', 'text'),
  ('refund_requests', 5, 'order_detail_id', 'int(11)', false, '—', '—', 'text'),
  ('refund_requests', 6, 'seller_id', 'int(11)', false, '—', '—', 'text'),
  ('refund_requests', 7, 'seller_approval', 'int(1)', false, '—', '—', 'text'),
  ('refund_requests', 8, 'admin_approval', 'int(1)', false, '—', '—', 'text'),
  ('refund_requests', 9, 'refund_amount', 'double(8,2)', false, '—', '—', 'text'),
  ('refund_requests', 10, 'reason', 'longtext', true, '—', '—', 'text'),
  ('refund_requests', 11, 'dispute_reason', 'longtext', true, '—', '—', 'text'),
  ('refund_requests', 12, 'dispute_refund_status', 'int(2)', true, '—', '—', 'text'),
  ('refund_requests', 13, 'dispute_images', 'varchar(255)', true, '—', '—', 'text'),
  ('refund_requests', 14, 'admin_dispute_reject_reason', 'varchar(255)', true, '—', '—', 'text'),
  ('refund_requests', 15, 'dispute_refund_created_at', 'timestamp', true, '—', '—', 'text'),
  ('refund_requests', 16, 'refund_approval_datatime', 'timestamp', true, '—', '—', 'text'),
  ('refund_requests', 17, 'dispute_refund_approval_datatime', 'timestamp', true, '—', '—', 'text'),
  ('refund_requests', 18, 'seller_refund_approval_datatime', 'timestamp', true, '—', '—', 'text'),
  ('refund_requests', 19, 'dispute_photo', 'varchar(255)', true, '—', '—', 'text'),
  ('refund_requests', 20, 'dispute_admin_approval', 'int(2)', true, '—', '—', 'text'),
  ('refund_requests', 21, 'images', 'text', true, '—', '—', 'text'),
  ('refund_requests', 22, 'admin_seen', 'int(11)', false, '—', '—', 'text'),
  ('refund_requests', 23, 'refund_status', 'int(1)', false, '—', '—', 'text'),
  ('refund_requests', 24, 'reject_reason', 'longtext', true, '—', '—', 'text'),
  ('refund_requests', 25, 'preferred_payment_channel', 'varchar(100)', true, '—', '—', 'text'),
  ('refund_requests', 26, 'payment_information_id', 'int(11)', true, '—', '—', 'text'),
  ('refund_requests', 27, 'transaction_id', 'varchar(255)', true, '—', '—', 'text'),
  ('refund_requests', 28, 'photo', 'int(11)', true, '—', '—', 'text'),
  ('refund_requests', 29, 'admin_reject_reason', 'varchar(100)', true, '—', '—', 'text'),
  ('refund_requests', 30, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('refund_requests', 31, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."registration_verification_codes" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "email" text,
  "phone" text,
  "code" text NOT NULL,
  "is_verified" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('registration_verification_codes', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('registration_verification_codes', 2, 'email', 'varchar(191)', true, 'UNI', '—', 'text'),
  ('registration_verification_codes', 3, 'phone', 'varchar(20)', true, 'UNI', '—', 'text'),
  ('registration_verification_codes', 4, 'code', 'text', false, '—', '—', 'text'),
  ('registration_verification_codes', 5, 'is_verified', 'tinyint(4)', false, '—', '—', 'text'),
  ('registration_verification_codes', 6, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('registration_verification_codes', 7, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."reviews" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "type" text NOT NULL,
  "product_id" text NOT NULL,
  "user_id" text,
  "custom_reviewer_name" text,
  "custom_reviewer_image" text,
  "rating" text NOT NULL,
  "comment" text NOT NULL,
  "photos" text,
  "status" text NOT NULL,
  "viewed" text NOT NULL,
  "created_at_is_custom" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('reviews', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('reviews', 2, 'type', 'varchar(10)', false, '—', '—', 'text'),
  ('reviews', 3, 'product_id', 'int(11)', false, '—', '—', 'text'),
  ('reviews', 4, 'user_id', 'int(11)', true, '—', '—', 'text'),
  ('reviews', 5, 'custom_reviewer_name', 'varchar(100)', true, '—', '—', 'text'),
  ('reviews', 6, 'custom_reviewer_image', 'varchar(100)', true, '—', '—', 'text'),
  ('reviews', 7, 'rating', 'int(11)', false, '—', '—', 'text'),
  ('reviews', 8, 'comment', 'mediumtext', false, '—', '—', 'text'),
  ('reviews', 9, 'photos', 'varchar(191)', true, '—', '—', 'text'),
  ('reviews', 10, 'status', 'int(1)', false, '—', '—', 'text'),
  ('reviews', 11, 'viewed', 'int(1)', false, '—', '—', 'text'),
  ('reviews', 12, 'created_at_is_custom', 'tinyint(1)', false, '—', '—', 'text'),
  ('reviews', 13, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('reviews', 14, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."role_has_permissions" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "permission_id" text NOT NULL,
  "role_id" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('role_has_permissions', 1, 'permission_id', 'bigint(20) unsigned', false, 'PRI', '—', 'text'),
  ('role_has_permissions', 2, 'role_id', 'bigint(20) unsigned', false, 'PRI', '—', 'text');

CREATE TABLE legacy."role_translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "role_id" text NOT NULL,
  "name" text NOT NULL,
  "lang" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('role_translations', 1, 'id', 'bigint(20)', false, 'PRI', 'auto_increment', 'text'),
  ('role_translations', 2, 'role_id', 'bigint(20)', false, '—', '—', 'text'),
  ('role_translations', 3, 'name', 'varchar(50)', false, '—', '—', 'text'),
  ('role_translations', 4, 'lang', 'varchar(100)', false, '—', '—', 'text'),
  ('role_translations', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('role_translations', 6, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."roles" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "guard_name" text NOT NULL,
  "created_at" text,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('roles', 1, 'id', 'bigint(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('roles', 2, 'name', 'varchar(191)', false, 'MUL', '—', 'text'),
  ('roles', 3, 'guard_name', 'varchar(191)', false, '—', '—', 'text'),
  ('roles', 4, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('roles', 5, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."searches" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "query" text NOT NULL,
  "count" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('searches', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('searches', 2, 'query', 'varchar(1000)', false, '—', '—', 'text'),
  ('searches', 3, 'count', 'int(11)', false, '—', '—', 'text'),
  ('searches', 4, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('searches', 5, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."seller_admin_conversations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "sender_id" text NOT NULL,
  "receiver_id" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('seller_admin_conversations', 1, 'id', 'int(20)', false, 'PRI', 'auto_increment', 'text'),
  ('seller_admin_conversations', 2, 'sender_id', 'int(11)', false, '—', '—', 'text'),
  ('seller_admin_conversations', 3, 'receiver_id', 'int(11)', false, '—', '—', 'text'),
  ('seller_admin_conversations', 4, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('seller_admin_conversations', 5, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."seller_admin_messages" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "seller_admin_conversation_id" text NOT NULL,
  "user_id" text NOT NULL,
  "message" text NOT NULL,
  "seen" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('seller_admin_messages', 1, 'id', 'int(20)', false, 'PRI', 'auto_increment', 'text'),
  ('seller_admin_messages', 2, 'seller_admin_conversation_id', 'int(11)', false, '—', '—', 'text'),
  ('seller_admin_messages', 3, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('seller_admin_messages', 4, 'message', 'longtext', false, '—', '—', 'text'),
  ('seller_admin_messages', 5, 'seen', 'int(2)', false, '—', '—', 'text'),
  ('seller_admin_messages', 6, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('seller_admin_messages', 7, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."seller_admin_notice_sellers" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "seller_admin_notice_id" text NOT NULL,
  "seller_id" text NOT NULL,
  "seen" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('seller_admin_notice_sellers', 1, 'id', 'int(20)', false, 'PRI', 'auto_increment', 'text'),
  ('seller_admin_notice_sellers', 2, 'seller_admin_notice_id', 'int(11)', false, '—', '—', 'text'),
  ('seller_admin_notice_sellers', 3, 'seller_id', 'int(11)', false, '—', '—', 'text'),
  ('seller_admin_notice_sellers', 4, 'seen', 'int(2)', false, '—', '—', 'text'),
  ('seller_admin_notice_sellers', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('seller_admin_notice_sellers', 6, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."seller_admin_notices" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "notice_type" text NOT NULL,
  "notice_datetime" text,
  "message" text,
  "bg_color" text,
  "save_as_preset" text NOT NULL,
  "status" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('seller_admin_notices', 1, 'id', 'int(20)', false, 'PRI', 'auto_increment', 'text'),
  ('seller_admin_notices', 2, 'notice_type', 'varchar(255)', false, '—', '—', 'text'),
  ('seller_admin_notices', 3, 'notice_datetime', 'varchar(255)', true, '—', '—', 'text'),
  ('seller_admin_notices', 4, 'message', 'longtext', true, '—', '—', 'text'),
  ('seller_admin_notices', 5, 'bg_color', 'varchar(255)', true, '—', '—', 'text'),
  ('seller_admin_notices', 6, 'save_as_preset', 'int(2)', false, '—', '—', 'text'),
  ('seller_admin_notices', 7, 'status', 'int(2)', false, '—', '—', 'text'),
  ('seller_admin_notices', 8, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('seller_admin_notices', 9, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."seller_admin_promotion_participate_products" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "seller_admin_promotion_participate_id" text NOT NULL,
  "product_id" text NOT NULL,
  "todays_deal" text NOT NULL,
  "featured" text NOT NULL,
  "flash_sale" text NOT NULL,
  "flash_sale_id" text,
  "discount" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('seller_admin_promotion_participate_products', 1, 'id', 'int(20)', false, 'PRI', 'auto_increment', 'text'),
  ('seller_admin_promotion_participate_products', 2, 'seller_admin_promotion_participate_id', 'int(11)', false, '—', '—', 'text'),
  ('seller_admin_promotion_participate_products', 3, 'product_id', 'int(11)', false, '—', '—', 'text'),
  ('seller_admin_promotion_participate_products', 4, 'todays_deal', 'int(2)', false, '—', '—', 'text'),
  ('seller_admin_promotion_participate_products', 5, 'featured', 'int(2)', false, '—', '—', 'text'),
  ('seller_admin_promotion_participate_products', 6, 'flash_sale', 'int(2)', false, '—', '—', 'text'),
  ('seller_admin_promotion_participate_products', 7, 'flash_sale_id', 'int(11)', true, '—', '—', 'text'),
  ('seller_admin_promotion_participate_products', 8, 'discount', 'double(20,2)', true, '—', '—', 'text'),
  ('seller_admin_promotion_participate_products', 9, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('seller_admin_promotion_participate_products', 10, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."seller_admin_promotion_participates" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "seller_admin_promotion_id" text NOT NULL,
  "seller_id" text NOT NULL,
  "seen" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('seller_admin_promotion_participates', 1, 'id', 'int(20)', false, 'PRI', 'auto_increment', 'text'),
  ('seller_admin_promotion_participates', 2, 'seller_admin_promotion_id', 'int(11)', false, '—', '—', 'text'),
  ('seller_admin_promotion_participates', 3, 'seller_id', 'int(11)', false, '—', '—', 'text'),
  ('seller_admin_promotion_participates', 4, 'seen', 'int(2)', false, '—', '—', 'text'),
  ('seller_admin_promotion_participates', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('seller_admin_promotion_participates', 6, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."seller_admin_promotion_sellers" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "seller_admin_promotion_id" text NOT NULL,
  "seller_id" text NOT NULL,
  "seen" text NOT NULL,
  "responded" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('seller_admin_promotion_sellers', 1, 'id', 'int(20)', false, 'PRI', 'auto_increment', 'text'),
  ('seller_admin_promotion_sellers', 2, 'seller_admin_promotion_id', 'int(11)', false, '—', '—', 'text'),
  ('seller_admin_promotion_sellers', 3, 'seller_id', 'int(11)', false, '—', '—', 'text'),
  ('seller_admin_promotion_sellers', 4, 'seen', 'int(2)', false, '—', '—', 'text'),
  ('seller_admin_promotion_sellers', 5, 'responded', 'int(2)', false, '—', '—', 'text'),
  ('seller_admin_promotion_sellers', 6, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('seller_admin_promotion_sellers', 7, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."seller_admin_promotions" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "todays_deal" text NOT NULL,
  "featured_products" text NOT NULL,
  "flash_sale_id" text,
  "message" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('seller_admin_promotions', 1, 'id', 'int(20)', false, 'PRI', 'auto_increment', 'text'),
  ('seller_admin_promotions', 2, 'todays_deal', 'int(2)', false, '—', '—', 'text'),
  ('seller_admin_promotions', 3, 'featured_products', 'int(2)', false, '—', '—', 'text'),
  ('seller_admin_promotions', 4, 'flash_sale_id', 'int(11)', true, '—', '—', 'text'),
  ('seller_admin_promotions', 5, 'message', 'longtext', true, '—', '—', 'text'),
  ('seller_admin_promotions', 6, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('seller_admin_promotions', 7, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."seller_admin_requests" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "seller_id" text NOT NULL,
  "name" text NOT NULL,
  "category_name" text,
  "brand_name" text,
  "color_name" text,
  "attribute_name" text,
  "unit_name" text,
  "measurement_point_name" text,
  "warranty_name" text,
  "seen" text NOT NULL,
  "message" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('seller_admin_requests', 1, 'id', 'int(20)', false, 'PRI', 'auto_increment', 'text'),
  ('seller_admin_requests', 2, 'seller_id', 'int(11)', false, '—', '—', 'text'),
  ('seller_admin_requests', 3, 'name', 'varchar(255)', false, '—', '—', 'text'),
  ('seller_admin_requests', 4, 'category_name', 'varchar(255)', true, '—', '—', 'text'),
  ('seller_admin_requests', 5, 'brand_name', 'varchar(255)', true, '—', '—', 'text'),
  ('seller_admin_requests', 6, 'color_name', 'varchar(255)', true, '—', '—', 'text'),
  ('seller_admin_requests', 7, 'attribute_name', 'varchar(255)', true, '—', '—', 'text'),
  ('seller_admin_requests', 8, 'unit_name', 'varchar(255)', true, '—', '—', 'text'),
  ('seller_admin_requests', 9, 'measurement_point_name', 'varchar(255)', true, '—', '—', 'text'),
  ('seller_admin_requests', 10, 'warranty_name', 'varchar(255)', true, '—', '—', 'text'),
  ('seller_admin_requests', 11, 'seen', 'int(2)', false, '—', '—', 'text'),
  ('seller_admin_requests', 12, 'message', 'longtext', true, '—', '—', 'text'),
  ('seller_admin_requests', 13, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('seller_admin_requests', 14, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."seller_categories" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "seller_id" text NOT NULL,
  "category_id" text NOT NULL,
  "discount" text NOT NULL,
  "discount_start_date" text,
  "discount_end_date" text,
  "created_at" text,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('seller_categories', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('seller_categories', 2, 'seller_id', 'int(11)', false, '—', '—', 'text'),
  ('seller_categories', 3, 'category_id', 'int(11)', false, '—', '—', 'text'),
  ('seller_categories', 4, 'discount', 'double(20,2)', false, '—', '—', 'text'),
  ('seller_categories', 5, 'discount_start_date', 'int(11)', true, '—', '—', 'text'),
  ('seller_categories', 6, 'discount_end_date', 'int(11)', true, '—', '—', 'text'),
  ('seller_categories', 7, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('seller_categories', 8, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."seller_package_payments" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "seller_package_id" text NOT NULL,
  "amount" text NOT NULL,
  "payment_method" text,
  "payment_details" text,
  "approval" text NOT NULL,
  "offline_payment" text NOT NULL,
  "reciept" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('seller_package_payments', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('seller_package_payments', 2, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('seller_package_payments', 3, 'seller_package_id', 'int(11)', false, '—', '—', 'text'),
  ('seller_package_payments', 4, 'amount', 'double(20,2)', false, '—', '—', 'text'),
  ('seller_package_payments', 5, 'payment_method', 'varchar(255)', true, '—', '—', 'text'),
  ('seller_package_payments', 6, 'payment_details', 'longtext', true, '—', '—', 'text'),
  ('seller_package_payments', 7, 'approval', 'int(1)', false, '—', '—', 'text'),
  ('seller_package_payments', 8, 'offline_payment', 'int(1)', false, '—', '—', 'text'),
  ('seller_package_payments', 9, 'reciept', 'varchar(150)', true, '—', '—', 'text'),
  ('seller_package_payments', 10, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('seller_package_payments', 11, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."seller_package_translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "seller_package_id" text NOT NULL,
  "name" text NOT NULL,
  "lang" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('seller_package_translations', 1, 'id', 'bigint(20)', false, 'PRI', 'auto_increment', 'text'),
  ('seller_package_translations', 2, 'seller_package_id', 'bigint(20)', false, '—', '—', 'text'),
  ('seller_package_translations', 3, 'name', 'varchar(50)', false, '—', '—', 'text'),
  ('seller_package_translations', 4, 'lang', 'varchar(100)', false, '—', '—', 'text'),
  ('seller_package_translations', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('seller_package_translations', 6, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."seller_packages" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text,
  "amount" text NOT NULL,
  "product_upload_limit" text NOT NULL,
  "preorder_product_upload_limit" text NOT NULL,
  "logo" text,
  "duration" text NOT NULL,
  "created_at" text,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('seller_packages', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('seller_packages', 2, 'name', 'varchar(255)', true, '—', '—', 'text'),
  ('seller_packages', 3, 'amount', 'double(11,2)', false, '—', '—', 'text'),
  ('seller_packages', 4, 'product_upload_limit', 'int(11)', false, '—', '—', 'text'),
  ('seller_packages', 5, 'preorder_product_upload_limit', 'int(11)', false, '—', '—', 'text'),
  ('seller_packages', 6, 'logo', 'varchar(255)', true, '—', '—', 'text'),
  ('seller_packages', 7, 'duration', 'int(11)', false, '—', '—', 'text'),
  ('seller_packages', 8, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('seller_packages', 9, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."seller_withdraw_requests" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text,
  "amount" text,
  "message" text,
  "status" text,
  "viewed" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('seller_withdraw_requests', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('seller_withdraw_requests', 2, 'user_id', 'int(11)', true, '—', '—', 'text'),
  ('seller_withdraw_requests', 3, 'amount', 'double(20,2)', true, '—', '—', 'text'),
  ('seller_withdraw_requests', 4, 'message', 'longtext', true, '—', '—', 'text'),
  ('seller_withdraw_requests', 5, 'status', 'int(1)', true, '—', '—', 'text'),
  ('seller_withdraw_requests', 6, 'viewed', 'int(1)', true, '—', '—', 'text'),
  ('seller_withdraw_requests', 7, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('seller_withdraw_requests', 8, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."sellers" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "rating" text NOT NULL,
  "num_of_reviews" text NOT NULL,
  "num_of_sale" text NOT NULL,
  "verification_status" text NOT NULL,
  "verification_info" text,
  "cash_on_delivery_status" text NOT NULL,
  "admin_to_pay" text NOT NULL,
  "bank_name" text,
  "bank_acc_name" text,
  "bank_acc_no" text,
  "bank_routing_no" text,
  "bank_payment_status" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('sellers', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('sellers', 2, 'user_id', 'int(11)', false, 'UNI', '—', 'text'),
  ('sellers', 3, 'rating', 'double(3,2)', false, '—', '—', 'text'),
  ('sellers', 4, 'num_of_reviews', 'int(11)', false, '—', '—', 'text'),
  ('sellers', 5, 'num_of_sale', 'int(11)', false, '—', '—', 'text'),
  ('sellers', 6, 'verification_status', 'int(1)', false, '—', '—', 'text'),
  ('sellers', 7, 'verification_info', 'longtext', true, '—', '—', 'text'),
  ('sellers', 8, 'cash_on_delivery_status', 'int(1)', false, '—', '—', 'text'),
  ('sellers', 9, 'admin_to_pay', 'double(20,2)', false, '—', '—', 'text'),
  ('sellers', 10, 'bank_name', 'varchar(255)', true, '—', '—', 'text'),
  ('sellers', 11, 'bank_acc_name', 'varchar(200)', true, '—', '—', 'text'),
  ('sellers', 12, 'bank_acc_no', 'varchar(50)', true, '—', '—', 'text'),
  ('sellers', 13, 'bank_routing_no', 'int(50)', true, '—', '—', 'text'),
  ('sellers', 14, 'bank_payment_status', 'int(11)', false, '—', '—', 'text'),
  ('sellers', 15, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('sellers', 16, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."shipping_box_sizes" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "courier_type" text NOT NULL,
  "user_id" text NOT NULL,
  "length" text NOT NULL,
  "breadth" text NOT NULL,
  "height" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('shipping_box_sizes', 1, 'id', 'bigint(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('shipping_box_sizes', 2, 'courier_type', 'varchar(255)', false, '—', '—', 'text'),
  ('shipping_box_sizes', 3, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('shipping_box_sizes', 4, 'length', 'float', false, '—', '—', 'text'),
  ('shipping_box_sizes', 5, 'breadth', 'float', false, '—', '—', 'text'),
  ('shipping_box_sizes', 6, 'height', 'float', false, '—', '—', 'text'),
  ('shipping_box_sizes', 7, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('shipping_box_sizes', 8, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."shipping_systems" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "active" text NOT NULL,
  "addon_identifier" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('shipping_systems', 1, 'id', 'bigint(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('shipping_systems', 2, 'name', 'varchar(255)', false, '—', '—', 'text'),
  ('shipping_systems', 3, 'active', 'tinyint(1)', false, '—', '—', 'text'),
  ('shipping_systems', 4, 'addon_identifier', 'varchar(255)', true, '—', '—', 'text'),
  ('shipping_systems', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('shipping_systems', 6, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."shops" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "name" text,
  "logo" text,
  "sliders" text,
  "top_banner" text,
  "banner_full_width_1" text,
  "banners_half_width" text,
  "banner_full_width_2" text,
  "phone" text,
  "address" text,
  "rating" text NOT NULL,
  "num_of_reviews" text NOT NULL,
  "num_of_sale" text NOT NULL,
  "seller_package_id" text,
  "product_upload_limit" text NOT NULL,
  "package_invalid_at" text,
  "registration_approval" text NOT NULL,
  "verification_status" text NOT NULL,
  "verification_info" text,
  "business_info" text,
  "gst_verification" text NOT NULL,
  "cash_on_delivery_status" text NOT NULL,
  "admin_to_pay" text NOT NULL,
  "facebook" text,
  "instagram" text,
  "google" text,
  "twitter" text,
  "youtube" text,
  "slug" text,
  "navbar_bg_color" text,
  "navbar_text_color" text,
  "meta_title" text,
  "meta_description" text,
  "pick_up_point_id" text,
  "shipping_cost" text NOT NULL,
  "commission_percentage" text NOT NULL,
  "delivery_pickup_latitude" text,
  "delivery_pickup_longitude" text,
  "bank_name" text,
  "bank_acc_name" text,
  "bank_acc_no" text,
  "bank_routing_no" text,
  "bank_payment_status" text NOT NULL,
  "thermal_printer_width" text,
  "top_banner_image" text,
  "top_banner_link" text,
  "slider_images" text,
  "slider_links" text,
  "banner_full_width_1_images" text,
  "banner_full_width_1_links" text,
  "banners_half_width_images" text,
  "banners_half_width_links" text,
  "banner_full_width_2_images" text,
  "banner_full_width_2_links" text,
  "custom_followers" text,
  "created_at" text NOT NULL,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('shops', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('shops', 2, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('shops', 3, 'name', 'varchar(200)', true, '—', '—', 'text'),
  ('shops', 4, 'logo', 'varchar(255)', true, '—', '—', 'text'),
  ('shops', 5, 'sliders', 'longtext', true, '—', '—', 'text'),
  ('shops', 6, 'top_banner', 'varchar(191)', true, '—', '—', 'text'),
  ('shops', 7, 'banner_full_width_1', 'varchar(191)', true, '—', '—', 'text'),
  ('shops', 8, 'banners_half_width', 'varchar(191)', true, '—', '—', 'text'),
  ('shops', 9, 'banner_full_width_2', 'varchar(191)', true, '—', '—', 'text'),
  ('shops', 10, 'phone', 'varchar(255)', true, '—', '—', 'text'),
  ('shops', 11, 'address', 'varchar(500)', true, '—', '—', 'text'),
  ('shops', 12, 'rating', 'double(3,2)', false, '—', '—', 'text'),
  ('shops', 13, 'num_of_reviews', 'int(11)', false, '—', '—', 'text'),
  ('shops', 14, 'num_of_sale', 'int(11)', false, '—', '—', 'text'),
  ('shops', 15, 'seller_package_id', 'int(11)', true, '—', '—', 'text'),
  ('shops', 16, 'product_upload_limit', 'int(11)', false, '—', '—', 'text'),
  ('shops', 17, 'package_invalid_at', 'date', true, '—', '—', 'text'),
  ('shops', 18, 'registration_approval', 'tinyint(1)', false, '—', '—', 'text'),
  ('shops', 19, 'verification_status', 'int(1)', false, '—', '—', 'text'),
  ('shops', 20, 'verification_info', 'longtext', true, '—', '—', 'text'),
  ('shops', 21, 'business_info', 'longtext', true, '—', '—', 'text'),
  ('shops', 22, 'gst_verification', 'tinyint(2)', false, '—', '—', 'text'),
  ('shops', 23, 'cash_on_delivery_status', 'int(1)', false, '—', '—', 'text'),
  ('shops', 24, 'admin_to_pay', 'double(20,2)', false, '—', '—', 'text'),
  ('shops', 25, 'facebook', 'varchar(255)', true, '—', '—', 'text'),
  ('shops', 26, 'instagram', 'varchar(255)', true, '—', '—', 'text'),
  ('shops', 27, 'google', 'varchar(255)', true, '—', '—', 'text'),
  ('shops', 28, 'twitter', 'varchar(255)', true, '—', '—', 'text'),
  ('shops', 29, 'youtube', 'varchar(255)', true, '—', '—', 'text'),
  ('shops', 30, 'slug', 'varchar(255)', true, '—', '—', 'text'),
  ('shops', 31, 'navbar_bg_color', 'varchar(255)', true, '—', '—', 'text'),
  ('shops', 32, 'navbar_text_color', 'varchar(255)', true, '—', '—', 'text'),
  ('shops', 33, 'meta_title', 'varchar(255)', true, '—', '—', 'text'),
  ('shops', 34, 'meta_description', 'text', true, '—', '—', 'text'),
  ('shops', 35, 'pick_up_point_id', 'text', true, '—', '—', 'text'),
  ('shops', 36, 'shipping_cost', 'double(20,2)', false, '—', '—', 'text'),
  ('shops', 37, 'commission_percentage', 'double(8,2)', false, '—', '—', 'text'),
  ('shops', 38, 'delivery_pickup_latitude', 'float(17,15)', true, '—', '—', 'text'),
  ('shops', 39, 'delivery_pickup_longitude', 'float(17,15)', true, '—', '—', 'text'),
  ('shops', 40, 'bank_name', 'varchar(255)', true, '—', '—', 'text'),
  ('shops', 41, 'bank_acc_name', 'varchar(200)', true, '—', '—', 'text'),
  ('shops', 42, 'bank_acc_no', 'varchar(50)', true, '—', '—', 'text'),
  ('shops', 43, 'bank_routing_no', 'int(50)', true, '—', '—', 'text'),
  ('shops', 44, 'bank_payment_status', 'int(11)', false, '—', '—', 'text'),
  ('shops', 45, 'thermal_printer_width', 'int(11)', true, '—', '—', 'text'),
  ('shops', 46, 'top_banner_image', 'longtext', true, '—', '—', 'text'),
  ('shops', 47, 'top_banner_link', 'longtext', true, '—', '—', 'text'),
  ('shops', 48, 'slider_images', 'longtext', true, '—', '—', 'text'),
  ('shops', 49, 'slider_links', 'longtext', true, '—', '—', 'text'),
  ('shops', 50, 'banner_full_width_1_images', 'longtext', true, '—', '—', 'text'),
  ('shops', 51, 'banner_full_width_1_links', 'longtext', true, '—', '—', 'text'),
  ('shops', 52, 'banners_half_width_images', 'longtext', true, '—', '—', 'text'),
  ('shops', 53, 'banners_half_width_links', 'longtext', true, '—', '—', 'text'),
  ('shops', 54, 'banner_full_width_2_images', 'longtext', true, '—', '—', 'text'),
  ('shops', 55, 'banner_full_width_2_links', 'longtext', true, '—', '—', 'text'),
  ('shops', 56, 'custom_followers', 'int(11)', true, '—', '—', 'text'),
  ('shops', 57, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('shops', 58, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."size_chart_details" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "size_chart_id" text NOT NULL,
  "measurement_point_id" text NOT NULL,
  "attribute_value_id" text NOT NULL,
  "inch_value" text,
  "cen_value" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('size_chart_details', 1, 'id', 'int(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('size_chart_details', 2, 'size_chart_id', 'int(20)', false, '—', '—', 'text'),
  ('size_chart_details', 3, 'measurement_point_id', 'int(20)', false, '—', '—', 'text'),
  ('size_chart_details', 4, 'attribute_value_id', 'int(20)', false, '—', '—', 'text'),
  ('size_chart_details', 5, 'inch_value', 'varchar(191)', true, '—', '—', 'text'),
  ('size_chart_details', 6, 'cen_value', 'varchar(191)', true, '—', '—', 'text'),
  ('size_chart_details', 7, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('size_chart_details', 8, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."size_charts" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "category_id" text,
  "product_ids" text,
  "user_id" text NOT NULL,
  "seller_access" text NOT NULL,
  "fit_type" text,
  "stretch_type" text,
  "photos" text,
  "description" text,
  "measurement_points" text NOT NULL,
  "size_options" text NOT NULL,
  "measurement_option" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('size_charts', 1, 'id', 'int(20) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('size_charts', 2, 'name', 'varchar(255)', false, '—', '—', 'text'),
  ('size_charts', 3, 'category_id', 'int(11)', true, 'UNI', '—', 'text'),
  ('size_charts', 4, 'product_ids', 'varchar(255)', true, '—', '—', 'text'),
  ('size_charts', 5, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('size_charts', 6, 'seller_access', 'int(2)', false, '—', '—', 'text'),
  ('size_charts', 7, 'fit_type', 'varchar(191)', true, '—', '—', 'text'),
  ('size_charts', 8, 'stretch_type', 'varchar(191)', true, '—', '—', 'text'),
  ('size_charts', 9, 'photos', 'varchar(191)', true, '—', '—', 'text'),
  ('size_charts', 10, 'description', 'text', true, '—', '—', 'text'),
  ('size_charts', 11, 'measurement_points', 'varchar(255)', false, '—', '—', 'text'),
  ('size_charts', 12, 'size_options', 'varchar(255)', false, '—', '—', 'text'),
  ('size_charts', 13, 'measurement_option', 'varchar(191)', true, '—', '—', 'text'),
  ('size_charts', 14, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('size_charts', 15, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."sms_templates" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "identifier" text NOT NULL,
  "sms_body" text NOT NULL,
  "template_id" text,
  "status" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('sms_templates', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('sms_templates', 2, 'identifier', 'varchar(100)', false, '—', '—', 'text'),
  ('sms_templates', 3, 'sms_body', 'longtext', false, '—', '—', 'text'),
  ('sms_templates', 4, 'template_id', 'varchar(100)', true, '—', '—', 'text'),
  ('sms_templates', 5, 'status', 'tinyint(1)', false, '—', '—', 'text'),
  ('sms_templates', 6, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('sms_templates', 7, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."staff" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "role_id" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('staff', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('staff', 2, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('staff', 3, 'role_id', 'int(11)', false, '—', '—', 'text'),
  ('staff', 4, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('staff', 5, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."states" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "country_id" text NOT NULL,
  "status" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL,
  "deleted_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('states', 1, 'id', 'bigint(20)', false, 'PRI', 'auto_increment', 'text'),
  ('states', 2, 'name', 'varchar(255)', false, '—', '—', 'text'),
  ('states', 3, 'country_id', 'int(11)', false, '—', '—', 'text'),
  ('states', 4, 'status', 'int(11)', false, '—', '—', 'text'),
  ('states', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('states', 6, 'updated_at', 'timestamp', false, '—', '—', 'text'),
  ('states', 7, 'deleted_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."subscribers" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "email" text NOT NULL,
  "created_at" text,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('subscribers', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('subscribers', 2, 'email', 'varchar(50)', false, 'UNI', '—', 'text'),
  ('subscribers', 3, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('subscribers', 4, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."taxes" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "tax_status" text NOT NULL,
  "created_at" text,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('taxes', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('taxes', 2, 'name', 'varchar(255)', false, '—', '—', 'text'),
  ('taxes', 3, 'tax_status', 'tinyint(1)', false, '—', '—', 'text'),
  ('taxes', 4, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('taxes', 5, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."ticket_replies" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "ticket_id" text NOT NULL,
  "user_id" text NOT NULL,
  "reply" text NOT NULL,
  "files" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('ticket_replies', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('ticket_replies', 2, 'ticket_id', 'int(11)', false, '—', '—', 'text'),
  ('ticket_replies', 3, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('ticket_replies', 4, 'reply', 'longtext', false, '—', '—', 'text'),
  ('ticket_replies', 5, 'files', 'longtext', true, '—', '—', 'text'),
  ('ticket_replies', 6, 'created_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text'),
  ('ticket_replies', 7, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."tickets" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "code" text NOT NULL,
  "user_id" text NOT NULL,
  "subject" text NOT NULL,
  "details" text,
  "files" text,
  "status" text NOT NULL,
  "viewed" text NOT NULL,
  "client_viewed" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('tickets', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('tickets', 2, 'code', 'bigint(23)', false, '—', '—', 'text'),
  ('tickets', 3, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('tickets', 4, 'subject', 'varchar(255)', false, '—', '—', 'text'),
  ('tickets', 5, 'details', 'longtext', true, '—', '—', 'text'),
  ('tickets', 6, 'files', 'longtext', true, '—', '—', 'text'),
  ('tickets', 7, 'status', 'varchar(10)', false, '—', '—', 'text'),
  ('tickets', 8, 'viewed', 'int(1)', false, '—', '—', 'text'),
  ('tickets', 9, 'client_viewed', 'int(1)', false, '—', '—', 'text'),
  ('tickets', 10, 'created_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text'),
  ('tickets', 11, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."top_banner_translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "top_banner_id" text NOT NULL,
  "text" text NOT NULL,
  "lang" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('top_banner_translations', 1, 'id', 'bigint(20)', false, 'PRI', 'auto_increment', 'text'),
  ('top_banner_translations', 2, 'top_banner_id', 'bigint(20)', false, '—', '—', 'text'),
  ('top_banner_translations', 3, 'text', 'longtext', false, '—', '—', 'text'),
  ('top_banner_translations', 4, 'lang', 'varchar(100)', false, '—', '—', 'text'),
  ('top_banner_translations', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('top_banner_translations', 6, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."top_banners" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "text" text NOT NULL,
  "link" text,
  "status" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('top_banners', 1, 'id', 'bigint(20)', false, 'PRI', 'auto_increment', 'text'),
  ('top_banners', 2, 'text', 'longtext', false, '—', '—', 'text'),
  ('top_banners', 3, 'link', 'varchar(100)', true, '—', '—', 'text'),
  ('top_banners', 4, 'status', 'int(11)', false, '—', '—', 'text'),
  ('top_banners', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('top_banners', 6, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."transactions" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "gateway" text,
  "payment_type" text,
  "additional_content" text,
  "mpesa_request" text,
  "mpesa_receipt" text,
  "status" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('transactions', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('transactions', 2, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('transactions', 3, 'gateway', 'varchar(255)', true, '—', '—', 'text'),
  ('transactions', 4, 'payment_type', 'varchar(255)', true, '—', '—', 'text'),
  ('transactions', 5, 'additional_content', 'text', true, '—', '—', 'text'),
  ('transactions', 6, 'mpesa_request', 'varchar(255)', true, '—', '—', 'text'),
  ('transactions', 7, 'mpesa_receipt', 'varchar(255)', true, '—', '—', 'text'),
  ('transactions', 8, 'status', 'int(1)', false, '—', '—', 'text'),
  ('transactions', 9, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('transactions', 10, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "lang" text,
  "lang_key" text,
  "lang_value" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('translations', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('translations', 2, 'lang', 'varchar(10)', true, '—', '—', 'text'),
  ('translations', 3, 'lang_key', 'text', true, '—', '—', 'text'),
  ('translations', 4, 'lang_value', 'text', true, '—', '—', 'text'),
  ('translations', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('translations', 6, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."units" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('units', 1, 'id', 'int(20)', false, 'PRI', 'auto_increment', 'text'),
  ('units', 2, 'name', 'varchar(191)', false, '—', '—', 'text'),
  ('units', 3, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('units', 4, 'updated_at', 'timestamp', false, '—', 'on update current_timestamp()', 'text');

CREATE TABLE legacy."uploads" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "file_original_name" text,
  "file_name" text,
  "user_id" text,
  "file_size" text,
  "extension" text,
  "type" text,
  "external_link" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL,
  "deleted_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('uploads', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('uploads', 2, 'file_original_name', 'varchar(255)', true, '—', '—', 'text'),
  ('uploads', 3, 'file_name', 'varchar(255)', true, '—', '—', 'text'),
  ('uploads', 4, 'user_id', 'int(11)', true, '—', '—', 'text'),
  ('uploads', 5, 'file_size', 'int(11)', true, '—', '—', 'text'),
  ('uploads', 6, 'extension', 'varchar(10)', true, '—', '—', 'text'),
  ('uploads', 7, 'type', 'varchar(15)', true, '—', '—', 'text'),
  ('uploads', 8, 'external_link', 'varchar(500)', true, '—', '—', 'text'),
  ('uploads', 9, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('uploads', 10, 'updated_at', 'timestamp', false, '—', '—', 'text'),
  ('uploads', 11, 'deleted_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."user_coupons" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "user_id" text NOT NULL,
  "coupon_id" text NOT NULL,
  "coupon_code" text NOT NULL,
  "min_buy" text NOT NULL,
  "validation_days" text NOT NULL,
  "discount" text NOT NULL,
  "discount_type" text NOT NULL,
  "expiry_date" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('user_coupons', 1, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('user_coupons', 2, 'coupon_id', 'int(11)', false, '—', '—', 'text'),
  ('user_coupons', 3, 'coupon_code', 'varchar(255)', false, '—', '—', 'text'),
  ('user_coupons', 4, 'min_buy', 'double(20,2)', false, '—', '—', 'text'),
  ('user_coupons', 5, 'validation_days', 'int(11)', false, '—', '—', 'text'),
  ('user_coupons', 6, 'discount', 'double(20,2)', false, '—', '—', 'text'),
  ('user_coupons', 7, 'discount_type', 'varchar(20)', false, '—', '—', 'text'),
  ('user_coupons', 8, 'expiry_date', 'int(11)', false, '—', '—', 'text');

CREATE TABLE legacy."users" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "referred_by" text,
  "provider" text,
  "provider_id" text,
  "refresh_token" text,
  "access_token" text,
  "user_type" text NOT NULL,
  "name" text NOT NULL,
  "email" text,
  "email_verified_at" text,
  "verification_code" text,
  "otp_code" text,
  "otp_sent_time" text,
  "verification_status" text NOT NULL,
  "verification_info" text,
  "new_email_verificiation_code" text,
  "password" text,
  "remember_token" text,
  "device_token" text,
  "avatar" text,
  "avatar_original" text,
  "address" text,
  "country" text,
  "state" text,
  "city" text,
  "postal_code" text,
  "phone" text,
  "otp_activation_purchase_cod_wallet" text,
  "otp_alert_seen" text,
  "balance" text NOT NULL,
  "banned" text NOT NULL,
  "seller_monthly_token_limit" text,
  "seller_monthly_token_limit_setup_date" text,
  "is_suspicious" text,
  "referral_code" text,
  "customer_package_id" text,
  "remaining_uploads" text,
  "created_at" text,
  "updated_at" text
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('users', 1, 'id', 'int(9) unsigned', false, 'PRI', 'auto_increment', 'text'),
  ('users', 2, 'referred_by', 'int(11)', true, '—', '—', 'text'),
  ('users', 3, 'provider', 'varchar(255)', true, '—', '—', 'text'),
  ('users', 4, 'provider_id', 'varchar(50)', true, '—', '—', 'text'),
  ('users', 5, 'refresh_token', 'text', true, '—', '—', 'text'),
  ('users', 6, 'access_token', 'longtext', true, '—', '—', 'text'),
  ('users', 7, 'user_type', 'varchar(20)', false, '—', '—', 'text'),
  ('users', 8, 'name', 'varchar(191)', false, '—', '—', 'text'),
  ('users', 9, 'email', 'varchar(191)', true, 'UNI', '—', 'text'),
  ('users', 10, 'email_verified_at', 'timestamp', true, '—', '—', 'text'),
  ('users', 11, 'verification_code', 'text', true, '—', '—', 'text'),
  ('users', 12, 'otp_code', 'int(11)', true, '—', '—', 'text'),
  ('users', 13, 'otp_sent_time', 'timestamp', true, '—', '—', 'text'),
  ('users', 14, 'verification_status', 'int(1)', false, '—', '—', 'text'),
  ('users', 15, 'verification_info', 'longtext', true, '—', '—', 'text'),
  ('users', 16, 'new_email_verificiation_code', 'text', true, '—', '—', 'text'),
  ('users', 17, 'password', 'varchar(191)', true, '—', '—', 'text'),
  ('users', 18, 'remember_token', 'varchar(100)', true, '—', '—', 'text'),
  ('users', 19, 'device_token', 'varchar(255)', true, '—', '—', 'text'),
  ('users', 20, 'avatar', 'varchar(256)', true, '—', '—', 'text'),
  ('users', 21, 'avatar_original', 'varchar(256)', true, '—', '—', 'text'),
  ('users', 22, 'address', 'varchar(300)', true, '—', '—', 'text'),
  ('users', 23, 'country', 'varchar(30)', true, '—', '—', 'text'),
  ('users', 24, 'state', 'varchar(30)', true, '—', '—', 'text'),
  ('users', 25, 'city', 'varchar(30)', true, '—', '—', 'text'),
  ('users', 26, 'postal_code', 'varchar(20)', true, '—', '—', 'text'),
  ('users', 27, 'phone', 'varchar(20)', true, '—', '—', 'text'),
  ('users', 28, 'otp_activation_purchase_cod_wallet', 'int(11)', true, '—', '—', 'text'),
  ('users', 29, 'otp_alert_seen', 'int(11)', true, '—', '—', 'text'),
  ('users', 30, 'balance', 'double(20,2)', false, '—', '—', 'text'),
  ('users', 31, 'banned', 'tinyint(4)', false, '—', '—', 'text'),
  ('users', 32, 'seller_monthly_token_limit', 'int(2)', true, '—', '—', 'text'),
  ('users', 33, 'seller_monthly_token_limit_setup_date', 'datetime', true, '—', '—', 'text'),
  ('users', 34, 'is_suspicious', 'tinyint(4)', true, '—', '—', 'text'),
  ('users', 35, 'referral_code', 'varchar(255)', true, '—', '—', 'text'),
  ('users', 36, 'customer_package_id', 'int(11)', true, '—', '—', 'text'),
  ('users', 37, 'remaining_uploads', 'int(11)', true, '—', '—', 'text'),
  ('users', 38, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('users', 39, 'updated_at', 'timestamp', true, '—', '—', 'text');

CREATE TABLE legacy."wallets" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "added_by" text,
  "amount" text NOT NULL,
  "payment_method" text,
  "payment_details" text,
  "approval" text NOT NULL,
  "offline_payment" text NOT NULL,
  "reciept" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('wallets', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('wallets', 2, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('wallets', 3, 'added_by', 'varchar(100)', true, '—', '—', 'text'),
  ('wallets', 4, 'amount', 'double(20,2)', false, '—', '—', 'text'),
  ('wallets', 5, 'payment_method', 'varchar(255)', true, '—', '—', 'text'),
  ('wallets', 6, 'payment_details', 'longtext', true, '—', '—', 'text'),
  ('wallets', 7, 'approval', 'int(1)', false, '—', '—', 'text'),
  ('wallets', 8, 'offline_payment', 'int(1)', false, '—', '—', 'text'),
  ('wallets', 9, 'reciept', 'varchar(150)', true, '—', '—', 'text'),
  ('wallets', 10, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('wallets', 11, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."warranties" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "text" text NOT NULL,
  "logo" text,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('warranties', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('warranties', 2, 'text', 'varchar(100)', false, '—', '—', 'text'),
  ('warranties', 3, 'logo', 'int(11)', true, '—', '—', 'text'),
  ('warranties', 4, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('warranties', 5, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."warranty_translations" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "warranty_id" text NOT NULL,
  "text" text NOT NULL,
  "lang" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('warranty_translations', 1, 'id', 'bigint(20)', false, 'PRI', 'auto_increment', 'text'),
  ('warranty_translations', 2, 'warranty_id', 'bigint(20)', false, '—', '—', 'text'),
  ('warranty_translations', 3, 'text', 'varchar(50)', false, '—', '—', 'text'),
  ('warranty_translations', 4, 'lang', 'varchar(100)', false, '—', '—', 'text'),
  ('warranty_translations', 5, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('warranty_translations', 6, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."wholesale_prices" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "product_stock_id" text NOT NULL,
  "min_qty" text NOT NULL,
  "max_qty" text NOT NULL,
  "price" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('wholesale_prices', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('wholesale_prices', 2, 'product_stock_id', 'int(11)', false, '—', '—', 'text'),
  ('wholesale_prices', 3, 'min_qty', 'int(11)', false, '—', '—', 'text'),
  ('wholesale_prices', 4, 'max_qty', 'int(11)', false, '—', '—', 'text'),
  ('wholesale_prices', 5, 'price', 'double(20,2)', false, '—', '—', 'text'),
  ('wholesale_prices', 6, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('wholesale_prices', 7, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."wishlists" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "user_id" text NOT NULL,
  "product_id" text NOT NULL,
  "created_at" text,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('wishlists', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('wishlists', 2, 'user_id', 'int(11)', false, '—', '—', 'text'),
  ('wishlists', 3, 'product_id', 'int(11)', false, '—', '—', 'text'),
  ('wishlists', 4, 'created_at', 'timestamp', true, '—', '—', 'text'),
  ('wishlists', 5, 'updated_at', 'timestamp', false, '—', '—', 'text');

CREATE TABLE legacy."zones" (
  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "status" text NOT NULL,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES
  ('zones', 1, 'id', 'int(11)', false, 'PRI', 'auto_increment', 'text'),
  ('zones', 2, 'name', 'varchar(255)', false, '—', '—', 'text'),
  ('zones', 3, 'status', 'tinyint(1)', false, '—', '—', 'text'),
  ('zones', 4, 'created_at', 'timestamp', false, '—', '—', 'text'),
  ('zones', 5, 'updated_at', 'timestamp', false, '—', '—', 'text');

INSERT INTO legacy.source_indexes (source_table, index_name, index_kind, ordered_columns, index_method) VALUES
  ('addons', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('addresses', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('affiliate_configs', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('affiliate_logs', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('affiliate_options', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('affiliate_payments', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('affiliate_stats', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('affiliate_users', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('affiliate_withdraw_requests', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('ai_prompts', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('ai_usage_logs', 'ai_usage_logs_created_at_index', 'nonunique', '`created_at`', 'BTREE'),
  ('ai_usage_logs', 'ai_usage_logs_user_id_index', 'nonunique', '`user_id`', 'BTREE'),
  ('ai_usage_logs', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('app_translations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('area_translations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('areas', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('attribute_category', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('attribute_translations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('attribute_values', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('attributes', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('auction_product_bids', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('blog_categories', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('blogs', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('brand_translations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('brands', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('business_settings', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('carrier_range_prices', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('carrier_ranges', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('carriers', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('carts', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('categories', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('categories', 'slug', 'nonunique', '`slug`', 'BTREE'),
  ('category_translations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('cities', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('city_translations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('club_point_details', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('club_points', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('colors', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('combined_orders', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('commission_histories', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('contacts', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('conversations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('countries', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('coupon_usages', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('coupons', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('courier_integrations', 'courier_integrations_provider_unique', 'unique', '`provider`', 'BTREE'),
  ('courier_integrations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('courier_shipments', 'courier_shipments_order_id_unique', 'unique', '`order_id`', 'BTREE'),
  ('courier_shipments', 'courier_shipments_provider_index', 'nonunique', '`provider`', 'BTREE'),
  ('courier_shipments', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('currencies', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('custom_alerts', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('custom_label_translations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('custom_labels', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('custom_sale_alerts', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('customer_package_payments', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('customer_package_translations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('customer_packages', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('customer_product_translations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('customer_products', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('delivery_boy_collections', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('delivery_boy_payments', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('delivery_boys', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('delivery_histories', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('dynamic_popups', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('element_styles', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('element_types', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('elements', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('email_templates', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('external_sourcing_orders', 'external_sourcing_orders_linked_order_id_index', 'nonunique', '`linked_order_id`', 'BTREE'),
  ('external_sourcing_orders', 'external_sourcing_orders_order_code_unique', 'unique', '`order_code`', 'BTREE'),
  ('external_sourcing_orders', 'external_sourcing_orders_status_index', 'nonunique', '`status`', 'BTREE'),
  ('external_sourcing_orders', 'external_sourcing_orders_user_id_index', 'nonunique', '`user_id`', 'BTREE'),
  ('external_sourcing_orders', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('firebase_notifications', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('flash_deal_products', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('flash_deal_translations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('flash_deals', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('guest_otp_verifications', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('home_categories', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('languages', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('last_viewed_products', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('manual_payment_methods', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('measurement_points', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('messages', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('migrations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('model_has_permissions', 'model_has_permissions_model_id_model_type_index', 'nonunique', '`model_id`, `model_type`', 'BTREE'),
  ('model_has_permissions', 'PRIMARY', 'primary', '`permission_id`, `model_id`, `model_type`', 'BTREE'),
  ('model_has_roles', 'model_has_roles_model_id_model_type_index', 'nonunique', '`model_id`, `model_type`', 'BTREE'),
  ('model_has_roles', 'PRIMARY', 'primary', '`role_id`, `model_id`, `model_type`', 'BTREE'),
  ('note_translations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('notes', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('notification_type_translations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('notification_types', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('notifications', 'notifications_notifiable_type_notifiable_id_index', 'nonunique', '`notifiable_type`, `notifiable_id`', 'BTREE'),
  ('notifications', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('offline_payout_methods', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('order_details', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('orders', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('otp_configurations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('page_translations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('pages', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('password_resets', 'password_resets_email_index', 'nonunique', '`email`', 'BTREE'),
  ('payku_payments', 'payku_payments_transaction_id_unique', 'unique', '`transaction_id`', 'BTREE'),
  ('payku_transactions', 'payku_transactions_id_unique', 'unique', '`id`', 'BTREE'),
  ('payku_transactions', 'payku_transactions_order_unique', 'unique', '`order`', 'BTREE'),
  ('payment_informations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('payment_methods', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('payments', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('permissions', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('personal_access_tokens', 'personal_access_tokens_token_unique', 'unique', '`token`', 'BTREE'),
  ('personal_access_tokens', 'personal_access_tokens_tokenable_type_tokenable_id_index', 'nonunique', '`tokenable_type`, `tokenable_id`', 'BTREE'),
  ('personal_access_tokens', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('pickup_addresses', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('pickup_point_translations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('pickup_points', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('product_queries', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('product_stocks', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('product_taxes', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('product_translations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('products', 'created_at', 'nonunique', '`created_at`', 'BTREE'),
  ('products', 'name', 'nonunique', '`name`', 'BTREE'),
  ('products', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('products', 'tags', 'nonunique', '`tags` (255)', 'BTREE'),
  ('products', 'unit_price', 'nonunique', '`unit_price`', 'BTREE'),
  ('proxypay_payments', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('refund_reason_translations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('refund_reasons', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('refund_requests', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('refund_requests', 'refund_code', 'unique', '`refund_code`', 'BTREE'),
  ('registration_verification_codes', 'email', 'unique', '`email`', 'BTREE'),
  ('registration_verification_codes', 'phone', 'unique', '`phone`', 'BTREE'),
  ('registration_verification_codes', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('reviews', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('role_has_permissions', 'PRIMARY', 'primary', '`permission_id`, `role_id`', 'BTREE'),
  ('role_has_permissions', 'role_has_permissions_role_id_foreign', 'nonunique', '`role_id`', 'BTREE'),
  ('role_translations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('roles', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('roles', 'roles_name_guard_name_unique', 'unique', '`name`, `guard_name`', 'BTREE'),
  ('searches', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('seller_admin_conversations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('seller_admin_messages', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('seller_admin_notice_sellers', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('seller_admin_notices', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('seller_admin_promotion_participate_products', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('seller_admin_promotion_participates', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('seller_admin_promotion_sellers', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('seller_admin_promotions', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('seller_admin_requests', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('seller_categories', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('seller_package_payments', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('seller_package_translations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('seller_packages', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('seller_withdraw_requests', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('sellers', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('sellers', 'user_id', 'unique', '`user_id`', 'BTREE'),
  ('shipping_box_sizes', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('shipping_systems', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('shops', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('size_chart_details', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('size_charts', 'category_id', 'unique', '`category_id`', 'BTREE'),
  ('size_charts', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('sms_templates', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('staff', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('states', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('subscribers', 'email', 'unique', '`email`', 'BTREE'),
  ('subscribers', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('taxes', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('ticket_replies', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('tickets', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('top_banner_translations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('top_banners', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('transactions', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('translations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('units', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('uploads', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('users', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('users', 'users_email_unique', 'unique', '`email`', 'BTREE'),
  ('wallets', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('warranties', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('warranty_translations', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('wholesale_prices', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('wishlists', 'PRIMARY', 'primary', '`id`', 'BTREE'),
  ('zones', 'PRIMARY', 'primary', '`id`', 'BTREE');

INSERT INTO legacy.source_foreign_keys (source_table, column_name, referenced_table, referenced_column, constraint_name) VALUES
  ('model_has_permissions', 'permission_id', 'permissions', 'id', 'model_has_permissions_permission_id_foreign'),
  ('model_has_roles', 'role_id', 'roles', 'id', 'model_has_roles_role_id_foreign'),
  ('payku_payments', 'transaction_id', 'payku_transactions', 'id', 'payku_payments_transaction_id_foreign'),
  ('role_has_permissions', 'permission_id', 'permissions', 'id', 'role_has_permissions_permission_id_foreign'),
  ('role_has_permissions', 'role_id', 'roles', 'id', 'role_has_permissions_role_id_foreign');
