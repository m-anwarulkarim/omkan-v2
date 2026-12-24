# Live MySQL column inventory for `omkan.shop`

Checked: 2026-12-24 (Asia/Dhaka). Generated from a read-only `information_schema.COLUMNS` query against the live database: **160 tables and 1,513 columns**. Names, types and key flags only; no row values or secrets are included. This is the source schema for migration planning, not the proposed PostgreSQL schema.

## How to use this file

- For each table, record an explicit target table/field mapping and a migration decision in [12_DATA_MIGRATION_PLAN.md](../../plans/12_DATA_MIGRATION_PLAN.md).
- `Key` is MySQL `COLUMN_KEY` (`PRI`, `UNI`, `MUL` or blank). It does not show complete composite indexes or foreign-key definitions; inspect `SHOW CREATE TABLE` before writing target constraints.
- `Extra` may include `auto_increment` or generated-column metadata. Nullability and types are current live facts; proposed money/time/UUID changes in [03_DATABASE_SCHEMA.md](../../plans/03_DATABASE_SCHEMA.md) need explicit transformations.

## Tables and columns

### `addons` (9 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `name` | `varchar(255)` | YES | — | — |
| `unique_identifier` | `varchar(255)` | YES | — | — |
| `version` | `varchar(255)` | YES | — | — |
| `activated` | `int(1)` | NO | — | — |
| `image` | `varchar(1000)` | YES | — | — |
| `purchase_code` | `varchar(255)` | YES | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `addresses` (15 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | — | — |
| `address` | `varchar(255)` | YES | — | — |
| `country_id` | `int(11)` | YES | — | — |
| `state_id` | `int(11)` | YES | — | — |
| `city_id` | `int(11)` | YES | — | — |
| `area_id` | `int(11)` | YES | — | — |
| `longitude` | `float(17,15)` | YES | — | — |
| `latitude` | `float(17,15)` | YES | — | — |
| `postal_code` | `varchar(255)` | YES | — | — |
| `phone` | `varchar(255)` | YES | — | — |
| `set_default` | `int(1)` | NO | — | — |
| `set_billing` | `varchar(20)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `affiliate_configs` (5 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `type` | `varchar(1000)` | YES | — | — |
| `value` | `text` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `affiliate_logs` (11 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | YES | — | — |
| `guest_id` | `int(11)` | YES | — | — |
| `referred_by_user` | `int(11)` | NO | — | — |
| `amount` | `double(20,2)` | NO | — | — |
| `order_id` | `bigint(20)` | YES | — | — |
| `order_detail_id` | `bigint(20)` | YES | — | — |
| `affiliate_type` | `varchar(255)` | NO | — | — |
| `status` | `tinyint(4)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `affiliate_options` (7 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `type` | `varchar(255)` | YES | — | — |
| `details` | `longtext` | YES | — | — |
| `percentage` | `double` | NO | — | — |
| `status` | `int(1)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `affiliate_payments` (7 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `affiliate_user_id` | `int(11)` | NO | — | — |
| `amount` | `double(8,2)` | NO | — | — |
| `payment_method` | `varchar(255)` | NO | — | — |
| `payment_details` | `longtext` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `affiliate_stats` (8 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `affiliate_user_id` | `int(11)` | NO | — | — |
| `no_of_click` | `int(11)` | NO | — | — |
| `no_of_order_item` | `int(11)` | NO | — | — |
| `no_of_delivered` | `int(11)` | NO | — | — |
| `no_of_cancel` | `int(11)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `affiliate_users` (9 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `paypal_email` | `varchar(255)` | YES | — | — |
| `bank_information` | `text` | YES | — | — |
| `user_id` | `int(11)` | NO | — | — |
| `informations` | `text` | YES | — | — |
| `balance` | `double(10,2)` | NO | — | — |
| `status` | `int(1)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `affiliate_withdraw_requests` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | — | — |
| `amount` | `double(10,2)` | NO | — | — |
| `status` | `int(1)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `ai_prompts` (5 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20) unsigned` | NO | PRI | auto_increment |
| `identifier` | `varchar(255)` | NO | — | — |
| `prompt` | `text` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `ai_usage_logs` (8 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20) unsigned` | NO | PRI | auto_increment |
| `user_id` | `bigint(20) unsigned` | NO | MUL | — |
| `prompt_tokens` | `int(11)` | YES | — | — |
| `completion_tokens` | `int(11)` | YES | — | — |
| `total_tokens` | `int(11)` | YES | — | — |
| `model` | `varchar(255)` | YES | — | — |
| `created_at` | `timestamp` | YES | MUL | — |
| `updated_at` | `timestamp` | YES | — | — |

### `app_translations` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `lang` | `varchar(10)` | YES | — | — |
| `lang_key` | `varchar(255)` | YES | — | — |
| `lang_value` | `varchar(255)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `area_translations` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `area_id` | `int(11)` | NO | — | — |
| `name` | `varchar(255)` | NO | — | — |
| `lang` | `varchar(10)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `areas` (8 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20)` | NO | PRI | auto_increment |
| `name` | `varchar(255)` | NO | — | — |
| `city_id` | `int(11)` | NO | — | — |
| `cost` | `double(20,2)` | NO | — | — |
| `status` | `int(11)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |
| `deleted_at` | `timestamp` | YES | — | — |

### `attribute_category` (5 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `category_id` | `int(11)` | NO | — | — |
| `attribute_id` | `int(11)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `attribute_translations` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20)` | NO | PRI | auto_increment |
| `attribute_id` | `bigint(20)` | NO | — | — |
| `name` | `varchar(50)` | NO | — | — |
| `lang` | `varchar(100)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `attribute_values` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `attribute_id` | `int(11)` | NO | — | — |
| `value` | `varchar(255)` | NO | — | — |
| `color_code` | `varchar(100)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `attributes` (4 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `name` | `varchar(255)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `auction_product_bids` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `product_id` | `bigint(20) unsigned` | NO | — | — |
| `user_id` | `bigint(20) unsigned` | NO | — | — |
| `amount` | `double(8,2)` | NO | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |

### `blog_categories` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20) unsigned` | NO | PRI | auto_increment |
| `category_name` | `varchar(255)` | NO | — | — |
| `slug` | `varchar(255)` | NO | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |
| `deleted_at` | `timestamp` | YES | — | — |

### `blogs` (18 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20) unsigned` | NO | PRI | auto_increment |
| `category_id` | `int(11)` | NO | — | — |
| `title` | `varchar(255)` | NO | — | — |
| `slug` | `varchar(255)` | NO | — | — |
| `short_description` | `text` | YES | — | — |
| `description` | `longtext` | YES | — | — |
| `banner` | `int(11)` | YES | — | — |
| `meta_title` | `varchar(255)` | YES | — | — |
| `meta_img` | `int(11)` | YES | — | — |
| `meta_description` | `text` | YES | — | — |
| `meta_keywords` | `text` | YES | — | — |
| `status` | `int(1)` | NO | — | — |
| `news` | `int(1)` | NO | — | — |
| `event` | `int(1)` | NO | — | — |
| `going_on` | `int(1)` | NO | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |
| `deleted_at` | `timestamp` | YES | — | — |

### `brand_translations` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20)` | NO | PRI | auto_increment |
| `brand_id` | `bigint(20)` | NO | — | — |
| `name` | `varchar(50)` | NO | — | — |
| `lang` | `varchar(100)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `brands` (10 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `name` | `varchar(50)` | NO | — | — |
| `logo` | `varchar(100)` | YES | — | — |
| `top` | `int(1)` | NO | — | — |
| `slug` | `varchar(255)` | YES | — | — |
| `meta_title` | `varchar(255)` | YES | — | — |
| `meta_description` | `text` | YES | — | — |
| `meta_keywords` | `varchar(255)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `business_settings` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `type` | `varchar(255)` | NO | — | — |
| `value` | `longtext` | YES | — | — |
| `lang` | `varchar(30)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | YES | — | — |

### `carrier_range_prices` (7 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `carrier_id` | `int(11)` | NO | — | — |
| `carrier_range_id` | `int(11)` | NO | — | — |
| `zone_id` | `int(11)` | NO | — | — |
| `price` | `double(8,2)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `carrier_ranges` (7 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `carrier_id` | `int(11)` | NO | — | — |
| `billing_type` | `varchar(20)` | NO | — | — |
| `delimiter1` | `double(25,2)` | NO | — | — |
| `delimiter2` | `double(25,2)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `carriers` (8 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `name` | `varchar(255)` | NO | — | — |
| `logo` | `int(11)` | YES | — | — |
| `transit_time` | `varchar(255)` | NO | — | — |
| `free_shipping` | `tinyint(1)` | NO | — | — |
| `status` | `tinyint(1)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `carts` (22 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11) unsigned` | NO | PRI | auto_increment |
| `status` | `tinyint(1)` | NO | — | — |
| `owner_id` | `int(11)` | YES | — | — |
| `user_id` | `int(11)` | YES | — | — |
| `temp_user_id` | `varchar(255)` | YES | — | — |
| `address_id` | `int(11)` | NO | — | — |
| `billing_address` | `int(11)` | NO | — | — |
| `product_id` | `int(11)` | YES | — | — |
| `variation` | `text` | YES | — | — |
| `price` | `double(20,2)` | YES | — | — |
| `tax` | `double(20,2)` | YES | — | — |
| `shipping_cost` | `double(20,2)` | NO | — | — |
| `shipping_type` | `varchar(30)` | NO | — | — |
| `pickup_point` | `int(11)` | YES | — | — |
| `carrier_id` | `int(11)` | YES | — | — |
| `discount` | `double(10,2)` | NO | — | — |
| `product_referral_code` | `varchar(255)` | YES | — | — |
| `coupon_code` | `varchar(255)` | YES | — | — |
| `coupon_applied` | `tinyint(4)` | NO | — | — |
| `quantity` | `int(11)` | NO | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |

### `categories` (23 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `parent_id` | `int(11)` | YES | — | — |
| `level` | `int(11)` | NO | — | — |
| `name` | `varchar(50)` | NO | — | — |
| `order_level` | `int(11)` | NO | — | — |
| `commision_rate` | `double(8,2)` | NO | — | — |
| `discount` | `double(20,2)` | NO | — | — |
| `discount_start_date` | `int(11)` | YES | — | — |
| `discount_end_date` | `int(11)` | YES | — | — |
| `banner` | `varchar(100)` | YES | — | — |
| `icon` | `varchar(100)` | YES | — | — |
| `cover_image` | `varchar(100)` | YES | — | — |
| `featured` | `int(1)` | NO | — | — |
| `hot_category` | `enum('0','1')` | NO | — | — |
| `top` | `int(1)` | NO | — | — |
| `digital` | `int(1)` | NO | — | — |
| `slug` | `varchar(255)` | YES | MUL | — |
| `refund_request_time` | `int(10) unsigned` | YES | — | — |
| `meta_title` | `varchar(255)` | YES | — | — |
| `meta_description` | `text` | YES | — | — |
| `meta_keywords` | `varchar(255)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | on update current_timestamp() |
| `updated_at` | `timestamp` | YES | — | — |

### `category_translations` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20)` | NO | PRI | auto_increment |
| `category_id` | `bigint(20)` | NO | — | — |
| `name` | `varchar(50)` | NO | — | — |
| `lang` | `varchar(100)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `cities` (9 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20)` | NO | PRI | auto_increment |
| `name` | `varchar(255)` | NO | — | — |
| `state_id` | `int(11)` | YES | — | — |
| `country_id` | `int(11)` | YES | — | — |
| `cost` | `double(20,2)` | NO | — | — |
| `status` | `int(11)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |
| `deleted_at` | `timestamp` | YES | — | — |

### `city_translations` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `city_id` | `int(11)` | NO | — | — |
| `name` | `varchar(255)` | NO | — | — |
| `lang` | `varchar(10)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `club_point_details` (9 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `club_point_id` | `int(11)` | NO | — | — |
| `product_id` | `int(11)` | NO | — | — |
| `product_qty` | `int(11)` | NO | — | — |
| `point` | `double(8,2)` | NO | — | — |
| `converted_amount` | `double(8,2)` | YES | — | — |
| `refunded` | `int(1)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `club_points` (7 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | — | — |
| `points` | `double(18,2)` | NO | — | — |
| `order_id` | `int(11)` | NO | — | — |
| `convert_status` | `int(1)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `colors` (5 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `name` | `varchar(30)` | YES | — | — |
| `code` | `varchar(10)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `combined_orders` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | — | — |
| `shipping_address` | `text` | YES | — | — |
| `grand_total` | `double(20,2)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `commission_histories` (8 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `order_id` | `int(11)` | NO | — | — |
| `order_detail_id` | `int(11)` | NO | — | — |
| `seller_id` | `int(11)` | NO | — | — |
| `admin_commission` | `double(25,2)` | NO | — | — |
| `seller_earning` | `double(25,2)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `contacts` (9 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11) unsigned` | NO | PRI | auto_increment |
| `name` | `varchar(255)` | NO | — | — |
| `email` | `varchar(191)` | NO | — | — |
| `phone` | `varchar(20)` | YES | — | — |
| `content` | `text` | NO | — | — |
| `image` | `varchar(191)` | YES | — | — |
| `reply` | `text` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `conversations` (8 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `sender_id` | `int(11)` | NO | — | — |
| `receiver_id` | `int(11)` | NO | — | — |
| `title` | `varchar(1000)` | YES | — | — |
| `sender_viewed` | `int(1)` | NO | — | — |
| `receiver_viewed` | `int(1)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `countries` (8 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `code` | `varchar(2)` | NO | — | — |
| `name` | `varchar(100)` | NO | — | — |
| `zone_id` | `int(11)` | NO | — | — |
| `status` | `int(1)` | NO | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |
| `deleted_at` | `timestamp` | YES | — | — |

### `coupon_usages` (5 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | — | — |
| `coupon_id` | `int(11)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `coupons` (12 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | — | — |
| `type` | `varchar(255)` | NO | — | — |
| `code` | `varchar(255)` | NO | — | — |
| `details` | `longtext` | NO | — | — |
| `discount` | `double(20,2)` | NO | — | — |
| `discount_type` | `varchar(100)` | NO | — | — |
| `start_date` | `int(15)` | YES | — | — |
| `end_date` | `int(15)` | YES | — | — |
| `status` | `tinyint(1)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `courier_integrations` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20) unsigned` | NO | PRI | auto_increment |
| `provider` | `varchar(40)` | NO | UNI | — |
| `enabled` | `tinyint(1)` | NO | — | — |
| `credentials` | `text` | YES | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |

### `courier_shipments` (12 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20) unsigned` | NO | PRI | auto_increment |
| `order_id` | `bigint(20) unsigned` | NO | UNI | — |
| `provider` | `varchar(40)` | NO | MUL | — |
| `booking_mode` | `varchar(20)` | NO | — | — |
| `status` | `varchar(80)` | NO | — | — |
| `consignment_id` | `varchar(100)` | YES | — | — |
| `tracking_code` | `varchar(100)` | YES | — | — |
| `cod_amount` | `decimal(12,2)` | NO | — | — |
| `notes` | `text` | YES | — | — |
| `last_checked_at` | `timestamp` | YES | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |

### `currencies` (8 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `name` | `varchar(255)` | NO | — | — |
| `symbol` | `varchar(255)` | NO | — | — |
| `exchange_rate` | `double(10,5)` | NO | — | — |
| `status` | `int(10)` | NO | — | — |
| `code` | `varchar(20)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `custom_alerts` (11 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(20) unsigned` | NO | PRI | auto_increment |
| `status` | `int(1)` | NO | — | — |
| `type` | `varchar(191)` | NO | — | — |
| `banner` | `varchar(191)` | YES | — | — |
| `link` | `varchar(191)` | NO | — | — |
| `description` | `text` | NO | — | — |
| `text_color` | `varchar(191)` | YES | — | — |
| `background_color` | `varchar(191)` | YES | — | — |
| `auto_hide` | `int(11)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `custom_label_translations` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20) unsigned` | NO | PRI | auto_increment |
| `custom_label_id` | `bigint(20)` | NO | — | — |
| `text` | `varchar(255)` | NO | — | — |
| `lang` | `varchar(100)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `custom_labels` (9 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20) unsigned` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | — | — |
| `text` | `varchar(255)` | NO | — | — |
| `background_color` | `varchar(255)` | NO | — | — |
| `text_color` | `varchar(255)` | NO | — | — |
| `seller_access` | `tinyint(4)` | NO | — | — |
| `status` | `tinyint(1)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `custom_sale_alerts` (4 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `product_id` | `int(11)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `customer_package_payments` (11 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | — | — |
| `customer_package_id` | `int(11)` | NO | — | — |
| `payment_method` | `varchar(255)` | NO | — | — |
| `amount` | `double(20,2)` | NO | — | — |
| `payment_details` | `longtext` | YES | — | — |
| `approval` | `int(1)` | NO | — | — |
| `offline_payment` | `int(1)` | NO | — | — |
| `reciept` | `varchar(150)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `customer_package_translations` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20)` | NO | PRI | auto_increment |
| `customer_package_id` | `bigint(20)` | NO | — | — |
| `name` | `varchar(50)` | NO | — | — |
| `lang` | `varchar(100)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `customer_packages` (7 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `name` | `varchar(255)` | YES | — | — |
| `amount` | `double(20,2)` | YES | — | — |
| `product_upload` | `int(11)` | YES | — | — |
| `logo` | `varchar(150)` | YES | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |

### `customer_product_translations` (8 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20)` | NO | PRI | auto_increment |
| `customer_product_id` | `bigint(20)` | NO | — | — |
| `name` | `varchar(200)` | YES | — | — |
| `unit` | `varchar(20)` | YES | — | — |
| `description` | `longtext` | YES | — | — |
| `lang` | `varchar(100)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `customer_products` (27 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `name` | `varchar(255)` | YES | — | — |
| `published` | `int(1)` | NO | — | — |
| `status` | `int(1)` | NO | — | — |
| `added_by` | `varchar(50)` | YES | — | — |
| `user_id` | `int(11)` | YES | — | — |
| `category_id` | `int(11)` | YES | — | — |
| `subcategory_id` | `int(11)` | YES | — | — |
| `subsubcategory_id` | `int(11)` | YES | — | — |
| `brand_id` | `int(11)` | YES | — | — |
| `photos` | `varchar(255)` | YES | — | — |
| `thumbnail_img` | `varchar(150)` | YES | — | — |
| `conditon` | `varchar(50)` | YES | — | — |
| `location` | `text` | YES | — | — |
| `video_provider` | `varchar(100)` | YES | — | — |
| `video_link` | `varchar(200)` | YES | — | — |
| `unit` | `varchar(200)` | YES | — | — |
| `tags` | `varchar(255)` | YES | — | — |
| `description` | `mediumtext` | YES | — | — |
| `unit_price` | `double(20,2)` | YES | — | — |
| `meta_title` | `varchar(200)` | YES | — | — |
| `meta_description` | `varchar(500)` | YES | — | — |
| `meta_img` | `varchar(150)` | YES | — | — |
| `pdf` | `varchar(200)` | YES | — | — |
| `slug` | `varchar(200)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `delivery_boy_collections` (5 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | — | — |
| `collection_amount` | `double(25,2)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `delivery_boy_payments` (5 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | — | — |
| `payment` | `double(25,2)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `delivery_boys` (8 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | — | — |
| `total_collection` | `double(25,2)` | NO | — | — |
| `total_earning` | `double(25,2)` | NO | — | — |
| `monthly_salary` | `double(25,2)` | YES | — | — |
| `order_commission` | `double(25,2)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `delivery_histories` (9 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `delivery_boy_id` | `int(11)` | YES | — | — |
| `order_id` | `int(11)` | NO | — | — |
| `delivery_status` | `varchar(255)` | NO | — | — |
| `payment_type` | `varchar(20)` | NO | — | — |
| `earning` | `double(25,2)` | NO | — | — |
| `collection` | `double(25,2)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `dynamic_popups` (12 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(20) unsigned` | NO | PRI | auto_increment |
| `status` | `int(1)` | NO | — | — |
| `title` | `varchar(191)` | NO | — | — |
| `summary` | `text` | NO | — | — |
| `banner` | `varchar(191)` | YES | — | — |
| `btn_link` | `varchar(191)` | NO | — | — |
| `btn_text` | `varchar(191)` | YES | — | — |
| `btn_text_color` | `varchar(191)` | YES | — | — |
| `btn_background_color` | `varchar(191)` | YES | — | — |
| `show_subscribe_form` | `varchar(191)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `element_styles` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `element_type_id` | `int(11)` | NO | — | — |
| `name` | `varchar(100)` | NO | — | — |
| `value` | `text` | YES | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |

### `element_translations` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20)` | NO | — | — |
| `element_id` | `bigint(20)` | NO | — | — |
| `name` | `varchar(50)` | NO | — | — |
| `lang` | `varchar(100)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `element_types` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `element_id` | `int(11)` | NO | — | — |
| `name` | `varchar(100)` | NO | — | — |
| `is_default` | `tinyint(1)` | NO | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |

### `elements` (4 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `name` | `varchar(255)` | NO | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |

### `email_templates` (12 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `receiver` | `varchar(20)` | NO | — | — |
| `identifier` | `varchar(100)` | NO | — | — |
| `email_type` | `varchar(255)` | NO | — | — |
| `subject` | `varchar(255)` | NO | — | — |
| `default_text` | `text` | YES | — | — |
| `status` | `tinyint(1)` | NO | — | — |
| `is_status_changeable` | `tinyint(1)` | NO | — | — |
| `is_dafault_text_editable` | `tinyint(1)` | NO | — | — |
| `addon` | `varchar(50)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `external_sourcing_orders` (25 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20) unsigned` | NO | PRI | auto_increment |
| `order_code` | `varchar(40)` | NO | UNI | — |
| `user_id` | `bigint(20) unsigned` | YES | MUL | — |
| `linked_order_id` | `bigint(20) unsigned` | YES | MUL | — |
| `source_tier` | `varchar(20)` | NO | — | — |
| `product_title` | `varchar(500)` | NO | — | — |
| `brand` | `varchar(150)` | YES | — | — |
| `image_url` | `text` | YES | — | — |
| `eta_label` | `varchar(120)` | YES | — | — |
| `product_snapshot` | `longtext` | YES | — | — |
| `currency` | `varchar(10)` | NO | — | — |
| `source_unit_price` | `decimal(12,2)` | NO | — | — |
| `markup_pct` | `decimal(6,2)` | NO | — | — |
| `unit_price` | `decimal(12,2)` | NO | — | — |
| `quantity` | `int(10) unsigned` | NO | — | — |
| `total_amount` | `decimal(12,2)` | NO | — | — |
| `customer_name` | `varchar(150)` | NO | — | — |
| `customer_phone` | `varchar(40)` | NO | — | — |
| `customer_email` | `varchar(150)` | YES | — | — |
| `delivery_address` | `text` | NO | — | — |
| `customer_notes` | `text` | YES | — | — |
| `status` | `varchar(30)` | NO | MUL | — |
| `admin_notes` | `text` | YES | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |

### `firebase_notifications` (9 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `title` | `varchar(255)` | YES | — | — |
| `text` | `text` | YES | — | — |
| `item_type` | `varchar(255)` | NO | — | — |
| `item_type_id` | `int(11)` | NO | — | — |
| `receiver_id` | `int(11)` | NO | — | — |
| `is_read` | `tinyint(1)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `flash_deal_products` (7 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `flash_deal_id` | `int(11)` | NO | — | — |
| `product_id` | `int(11)` | NO | — | — |
| `discount` | `double(20,2)` | YES | — | — |
| `discount_type` | `varchar(20)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `flash_deal_translations` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20)` | NO | PRI | auto_increment |
| `flash_deal_id` | `bigint(20)` | NO | — | — |
| `title` | `varchar(50)` | NO | — | — |
| `lang` | `varchar(100)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `flash_deals` (12 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `title` | `varchar(255)` | YES | — | — |
| `start_date` | `int(20)` | YES | — | — |
| `end_date` | `int(20)` | YES | — | — |
| `status` | `int(1)` | NO | — | — |
| `featured` | `int(1)` | NO | — | — |
| `background_color` | `varchar(255)` | YES | — | — |
| `text_color` | `varchar(255)` | YES | — | — |
| `banner` | `varchar(255)` | YES | — | — |
| `slug` | `varchar(255)` | YES | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `follow_sellers` (2 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `user_id` | `bigint(20)` | NO | — | — |
| `shop_id` | `bigint(20)` | NO | — | — |

### `frequently_bought_products` (3 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `product_id` | `int(11)` | NO | — | — |
| `frequently_bought_product_id` | `int(11)` | YES | — | — |
| `category_id` | `int(11)` | YES | — | — |

### `guest_otp_verifications` (7 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(20)` | NO | PRI | auto_increment |
| `phone` | `varchar(255)` | NO | — | — |
| `otp_code` | `varchar(255)` | NO | — | — |
| `otp_sent_time` | `timestamp` | YES | — | — |
| `is_verified` | `tinyint(1)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `home_categories` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `category_id` | `int(11)` | NO | — | — |
| `subsubcategories` | `varchar(1000)` | YES | — | — |
| `status` | `int(1)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `languages` (8 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `name` | `varchar(100)` | NO | — | — |
| `code` | `varchar(100)` | NO | — | — |
| `app_lang_code` | `varchar(255)` | YES | — | — |
| `rtl` | `int(1)` | NO | — | — |
| `status` | `tinyint(1)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `last_viewed_products` (5 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(20)` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | — | — |
| `product_id` | `int(11)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `manual_payment_methods` (8 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `type` | `varchar(255)` | YES | — | — |
| `heading` | `varchar(255)` | YES | — | — |
| `description` | `text` | YES | — | — |
| `bank_info` | `text` | YES | — | — |
| `photo` | `varchar(255)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `measurement_points` (4 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(20)` | NO | PRI | auto_increment |
| `name` | `varchar(191)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `messages` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `conversation_id` | `int(11)` | NO | — | — |
| `user_id` | `int(11)` | NO | — | — |
| `message` | `text` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `migrations` (3 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(10) unsigned` | NO | PRI | auto_increment |
| `migration` | `varchar(191)` | NO | — | — |
| `batch` | `int(11)` | NO | — | — |

### `model_has_permissions` (3 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `permission_id` | `bigint(20) unsigned` | NO | PRI | — |
| `model_type` | `varchar(191)` | NO | PRI | — |
| `model_id` | `bigint(20) unsigned` | NO | PRI | — |

### `model_has_roles` (3 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `role_id` | `bigint(20) unsigned` | NO | PRI | — |
| `model_type` | `varchar(191)` | NO | PRI | — |
| `model_id` | `bigint(20) unsigned` | NO | PRI | — |

### `note_translations` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20)` | NO | PRI | auto_increment |
| `note_id` | `bigint(20)` | NO | — | — |
| `description` | `longtext` | NO | — | — |
| `lang` | `varchar(100)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `notes` (7 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20)` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | — | — |
| `note_type` | `varchar(50)` | NO | — | — |
| `description` | `longtext` | NO | — | — |
| `seller_access` | `tinyint(4)` | NO | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |

### `notification_type_translations` (7 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20)` | NO | PRI | auto_increment |
| `notification_type_id` | `int(11)` | NO | — | — |
| `name` | `varchar(100)` | NO | — | — |
| `default_text` | `varchar(255)` | NO | — | — |
| `lang` | `varchar(100)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `notification_types` (10 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `user_type` | `varchar(20)` | NO | — | — |
| `type` | `varchar(100)` | NO | — | — |
| `name` | `varchar(100)` | NO | — | — |
| `image` | `varchar(100)` | YES | — | — |
| `default_text` | `varchar(255)` | NO | — | — |
| `status` | `tinyint(4)` | NO | — | — |
| `addon` | `varchar(50)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `notifications` (9 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `char(36)` | NO | PRI | — |
| `notification_type_id` | `int(11)` | NO | — | — |
| `type` | `varchar(191)` | NO | — | — |
| `notifiable_type` | `varchar(191)` | NO | MUL | — |
| `notifiable_id` | `bigint(20) unsigned` | NO | — | — |
| `data` | `text` | NO | — | — |
| `read_at` | `timestamp` | YES | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |

### `offline_payout_methods` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20) unsigned` | NO | PRI | auto_increment |
| `type` | `varchar(255)` | NO | — | — |
| `name` | `varchar(255)` | NO | — | — |
| `image` | `varchar(255)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `order_details` (23 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `order_id` | `int(11)` | NO | — | — |
| `seller_id` | `int(11)` | YES | — | — |
| `product_id` | `int(11)` | NO | — | — |
| `variation` | `longtext` | YES | — | — |
| `price` | `double(20,2)` | YES | — | — |
| `coupon_discount` | `double(20,2)` | YES | — | — |
| `tax` | `double(20,2)` | NO | — | — |
| `gst_rate` | `double(20,2)` | YES | — | — |
| `gst_amount` | `double(20,2)` | YES | — | — |
| `shipping_cost` | `double(20,2)` | NO | — | — |
| `quantity` | `int(11)` | YES | — | — |
| `payment_status` | `varchar(10)` | NO | — | — |
| `delivery_status` | `varchar(20)` | YES | — | — |
| `refund_days` | `int(11)` | NO | — | — |
| `dispute_refund_days` | `int(11)` | NO | — | — |
| `reviewed` | `tinyint(1)` | NO | — | — |
| `shipping_type` | `varchar(255)` | YES | — | — |
| `pickup_point_id` | `int(11)` | YES | — | — |
| `product_referral_code` | `varchar(255)` | YES | — | — |
| `earn_point` | `double(25,2)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `orders` (64 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `combined_order_id` | `int(11)` | YES | — | — |
| `user_id` | `int(11)` | YES | — | — |
| `guest_id` | `int(11)` | YES | — | — |
| `seller_id` | `int(11)` | YES | — | — |
| `assign_delivery_boy` | `int(11)` | YES | — | — |
| `shipping_address` | `longtext` | YES | — | — |
| `billing_address` | `longtext` | YES | — | — |
| `additional_info` | `longtext` | YES | — | — |
| `shipping_type` | `varchar(50)` | NO | — | — |
| `shipping_method` | `varchar(255)` | YES | — | — |
| `order_from` | `varchar(20)` | NO | — | — |
| `order_source` | `varchar(255)` | YES | — | — |
| `operator` | `int(11)` | YES | — | — |
| `pickup_point_id` | `int(11)` | NO | — | — |
| `carrier_id` | `int(11)` | YES | — | — |
| `delivery_status` | `varchar(20)` | YES | — | — |
| `delivery_status_update_datetime` | `varchar(255)` | YES | — | — |
| `payment_type` | `varchar(20)` | YES | — | — |
| `manual_payment` | `int(1)` | NO | — | — |
| `manual_payment_data` | `text` | YES | — | — |
| `payment_status` | `varchar(20)` | YES | — | — |
| `payment_details` | `longtext` | YES | — | — |
| `grand_total` | `double(20,2)` | YES | — | — |
| `coupon_discount` | `double(20,2)` | NO | — | — |
| `code` | `mediumtext` | YES | — | — |
| `invoice_number` | `varchar(255)` | YES | — | — |
| `order_note` | `varchar(255)` | YES | — | — |
| `tracking_code` | `varchar(255)` | YES | — | — |
| `shiprocket_order_id` | `bigint(20) unsigned` | YES | — | — |
| `shiprocket_shipment_id` | `bigint(20) unsigned` | YES | — | — |
| `shiprocket_status` | `varchar(50)` | YES | — | — |
| `shiprocket_order_status` | `varchar(255)` | YES | — | — |
| `shiprocket_status_code` | `bigint(20)` | NO | — | — |
| `pickup_address_id` | `bigint(20) unsigned` | YES | — | — |
| `shiprocket_awb` | `varchar(255)` | YES | — | — |
| `shiprocket_courier_id` | `bigint(20) unsigned` | YES | — | — |
| `shiprocket_courier_name` | `varchar(255)` | YES | — | — |
| `awb_assigned_at` | `timestamp` | YES | — | — |
| `shiprocket_label_url` | `text` | YES | — | — |
| `shiprocket_manifest_url` | `text` | YES | — | — |
| `pickup_scheduled_at` | `timestamp` | YES | — | — |
| `pickup_token` | `varchar(100)` | YES | — | — |
| `steadfast_consignment_id` | `varchar(100)` | YES | — | — |
| `steadfast_tracking_code` | `varchar(100)` | YES | — | — |
| `steadfast_status` | `varchar(100)` | YES | — | — |
| `pathao_consignment_id` | `varchar(100)` | YES | — | — |
| `pathao_status` | `varchar(100)` | YES | — | — |
| `redx_tracking_id` | `varchar(100)` | YES | — | — |
| `redx_status` | `varchar(100)` | YES | — | — |
| `redx_charge` | `varchar(100)` | YES | — | — |
| `pathao_delivery_fee` | `int(11)` | YES | — | — |
| `date` | `int(20)` | NO | — | — |
| `viewed` | `int(1)` | NO | — | — |
| `delivery_viewed` | `int(1)` | NO | — | — |
| `cancel_request` | `tinyint(1)` | NO | — | — |
| `cancel_request_at` | `tinyint(1)` | NO | — | — |
| `payment_status_viewed` | `int(1)` | YES | — | — |
| `commission_calculated` | `int(11)` | NO | — | — |
| `delivery_history_date` | `timestamp` | NO | — | — |
| `notified` | `tinyint(1)` | NO | — | — |
| `delivered_date` | `timestamp` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `otp_configurations` (5 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `type` | `varchar(200)` | YES | — | — |
| `value` | `varchar(255)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `page_translations` (7 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20)` | NO | PRI | auto_increment |
| `page_id` | `bigint(20)` | NO | — | — |
| `title` | `varchar(255)` | NO | — | — |
| `content` | `longtext` | NO | — | — |
| `lang` | `varchar(100)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `pages` (11 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `type` | `varchar(50)` | NO | — | — |
| `title` | `varchar(255)` | YES | — | — |
| `slug` | `varchar(255)` | YES | — | — |
| `content` | `longtext` | YES | — | — |
| `meta_title` | `text` | YES | — | — |
| `meta_description` | `varchar(1000)` | YES | — | — |
| `keywords` | `varchar(1000)` | YES | — | — |
| `meta_image` | `varchar(255)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `password_resets` (3 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `email` | `varchar(191)` | NO | MUL | — |
| `token` | `varchar(191)` | NO | — | — |
| `created_at` | `timestamp` | YES | — | — |

### `payku_payments` (15 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `transaction_id` | `varchar(191)` | NO | PRI | — |
| `start` | `date` | NO | — | — |
| `end` | `date` | NO | — | — |
| `media` | `varchar(191)` | NO | — | — |
| `transaction_key` | `varchar(255)` | YES | — | — |
| `payment_key` | `varchar(255)` | YES | — | — |
| `verification_key` | `varchar(191)` | NO | — | — |
| `authorization_code` | `varchar(191)` | NO | — | — |
| `last_4_digits` | `int(10) unsigned` | YES | — | — |
| `installments` | `varchar(191)` | YES | — | — |
| `card_type` | `varchar(191)` | YES | — | — |
| `additional_parameters` | `varchar(191)` | YES | — | — |
| `currency` | `varchar(191)` | NO | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |

### `payku_transactions` (10 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `varchar(191)` | NO | PRI | — |
| `status` | `varchar(191)` | YES | — | — |
| `order` | `varchar(191)` | YES | UNI | — |
| `email` | `varchar(191)` | YES | — | — |
| `subject` | `varchar(191)` | YES | — | — |
| `url` | `text` | YES | — | — |
| `amount` | `int(10) unsigned` | YES | — | — |
| `notified_at` | `datetime` | YES | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |

### `payment_informations` (12 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20) unsigned` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | — | — |
| `payment_type` | `varchar(255)` | NO | — | — |
| `payment_name` | `varchar(255)` | YES | — | — |
| `payment_instruction` | `varchar(255)` | YES | — | — |
| `bank_name` | `varchar(255)` | YES | — | — |
| `account_name` | `varchar(255)` | YES | — | — |
| `account_number` | `varchar(255)` | YES | — | — |
| `routing_number` | `varchar(255)` | YES | — | — |
| `set_default` | `varchar(20)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `payment_methods` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `tinyint(3) unsigned` | NO | PRI | auto_increment |
| `name` | `varchar(255)` | NO | — | — |
| `active` | `tinyint(1)` | NO | — | — |
| `addon_identifier` | `varchar(191)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `payments` (8 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `seller_id` | `int(11)` | NO | — | — |
| `amount` | `double(20,2)` | NO | — | — |
| `payment_details` | `longtext` | YES | — | — |
| `payment_method` | `varchar(255)` | YES | — | — |
| `txn_code` | `varchar(100)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `permissions` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20) unsigned` | NO | PRI | auto_increment |
| `name` | `varchar(191)` | NO | — | — |
| `section` | `varchar(50)` | YES | — | — |
| `guard_name` | `varchar(191)` | NO | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |

### `personal_access_tokens` (10 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20) unsigned` | NO | PRI | auto_increment |
| `tokenable_type` | `varchar(191)` | NO | MUL | — |
| `tokenable_id` | `bigint(20) unsigned` | NO | — | — |
| `name` | `varchar(191)` | NO | — | — |
| `token` | `varchar(64)` | NO | UNI | — |
| `abilities` | `text` | YES | — | — |
| `last_used_at` | `timestamp` | YES | — | — |
| `expires_at` | `timestamp` | YES | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |

### `pickup_addresses` (8 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20) unsigned` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | — | — |
| `courier_type` | `varchar(255)` | NO | — | — |
| `address_nickname` | `varchar(255)` | NO | — | — |
| `is_primary` | `tinyint(1)` | YES | — | — |
| `status` | `tinyint(4)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `pickup_point_translations` (7 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20)` | NO | PRI | auto_increment |
| `pickup_point_id` | `bigint(20)` | NO | — | — |
| `name` | `varchar(50)` | NO | — | — |
| `address` | `text` | NO | — | — |
| `lang` | `varchar(100)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `pickup_points` (9 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `staff_id` | `int(11)` | NO | — | — |
| `name` | `varchar(255)` | NO | — | — |
| `address` | `mediumtext` | NO | — | — |
| `phone` | `varchar(15)` | NO | — | — |
| `pick_up_status` | `int(1)` | YES | — | — |
| `cash_on_pickup_status` | `int(1)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `product_categories` (2 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `product_id` | `int(11)` | NO | — | — |
| `category_id` | `int(11)` | NO | — | — |

### `product_queries` (8 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20) unsigned` | NO | PRI | auto_increment |
| `customer_id` | `int(11)` | NO | — | — |
| `seller_id` | `int(11)` | NO | — | — |
| `product_id` | `int(11)` | NO | — | — |
| `question` | `longtext` | NO | — | — |
| `reply` | `longtext` | YES | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |

### `product_stocks` (9 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `product_id` | `int(11)` | NO | — | — |
| `variant` | `varchar(255)` | NO | — | — |
| `sku` | `varchar(255)` | YES | — | — |
| `price` | `double(20,2)` | NO | — | — |
| `qty` | `int(11)` | NO | — | — |
| `image` | `int(11)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `product_taxes` (7 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `product_id` | `int(11)` | NO | — | — |
| `tax_id` | `int(11)` | NO | — | — |
| `tax` | `double(20,2)` | NO | — | — |
| `tax_type` | `varchar(10)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `product_translations` (8 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20)` | NO | PRI | auto_increment |
| `product_id` | `bigint(20)` | NO | — | — |
| `name` | `varchar(200)` | YES | — | — |
| `unit` | `varchar(20)` | YES | — | — |
| `description` | `longtext` | YES | — | — |
| `lang` | `varchar(100)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `products` (87 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `name` | `varchar(200)` | NO | MUL | — |
| `added_by` | `varchar(6)` | NO | — | — |
| `user_id` | `int(11)` | NO | — | — |
| `category_id` | `int(11)` | NO | — | — |
| `brand_id` | `int(11)` | YES | — | — |
| `photos` | `varchar(2000)` | YES | — | — |
| `thumbnail_img` | `varchar(100)` | YES | — | — |
| `short_video` | `varchar(255)` | YES | — | — |
| `short_video_thumbnail` | `varchar(255)` | YES | — | — |
| `video_provider` | `varchar(20)` | YES | — | — |
| `video_link` | `longtext` | YES | — | — |
| `tags` | `varchar(500)` | YES | MUL | — |
| `description` | `longtext` | YES | — | — |
| `unit_price` | `double(20,2)` | NO | MUL | — |
| `purchase_price` | `double(20,2)` | YES | — | — |
| `variant_product` | `int(1)` | NO | — | — |
| `attributes` | `varchar(1000)` | NO | — | — |
| `choice_options` | `mediumtext` | YES | — | — |
| `colors` | `mediumtext` | YES | — | — |
| `variations` | `text` | YES | — | — |
| `custom_label_id` | `varchar(1000)` | YES | — | — |
| `todays_deal` | `int(11)` | NO | — | — |
| `published` | `int(11)` | NO | — | — |
| `draft` | `tinyint(1)` | NO | — | — |
| `promotional` | `tinyint(1)` | NO | — | — |
| `gmc` | `tinyint(1)` | NO | — | — |
| `facebook_catalogue` | `tinyint(1)` | NO | — | — |
| `pos` | `tinyint(1)` | NO | — | — |
| `approved` | `tinyint(1)` | NO | — | — |
| `stock_visibility_state` | `varchar(10)` | NO | — | — |
| `cash_on_delivery` | `tinyint(1)` | NO | — | — |
| `featured` | `int(11)` | NO | — | — |
| `seller_featured` | `int(11)` | NO | — | — |
| `current_stock` | `int(10)` | NO | — | — |
| `old_unit` | `varchar(191)` | YES | — | — |
| `unit` | `int(11)` | YES | — | — |
| `weight` | `double(8,2)` | NO | — | — |
| `min_qty` | `int(11)` | NO | — | — |
| `low_stock_quantity` | `int(11)` | YES | — | — |
| `discount` | `double(20,2)` | NO | — | — |
| `discount_type` | `varchar(10)` | NO | — | — |
| `discount_start_date` | `int(11)` | YES | — | — |
| `discount_end_date` | `int(11)` | YES | — | — |
| `starting_bid` | `double(20,2)` | YES | — | — |
| `auction_start_date` | `int(11)` | YES | — | — |
| `auction_end_date` | `int(11)` | YES | — | — |
| `tax` | `double(20,2)` | YES | — | — |
| `tax_type` | `varchar(10)` | YES | — | — |
| `hsn_code` | `varchar(20)` | YES | — | — |
| `gst_rate` | `double(20,2)` | YES | — | — |
| `shipping_type` | `varchar(20)` | YES | — | — |
| `shipping_cost` | `double(20,2)` | NO | — | — |
| `is_quantity_multiplied` | `tinyint(1)` | NO | — | — |
| `est_shipping_days` | `varchar(20)` | YES | — | — |
| `show_estimated_shipping_time` | `tinyint(1)` | YES | — | — |
| `shipping_note_id` | `bigint(20)` | YES | — | — |
| `show_shipping_note` | `tinyint(1)` | YES | — | — |
| `num_of_sale` | `int(11)` | NO | — | — |
| `meta_title` | `mediumtext` | YES | — | — |
| `meta_description` | `longtext` | YES | — | — |
| `meta_keywords` | `varchar(255)` | YES | — | — |
| `meta_img` | `varchar(255)` | YES | — | — |
| `pdf` | `varchar(255)` | YES | — | — |
| `slug` | `mediumtext` | NO | — | — |
| `refundable` | `int(1)` | NO | — | — |
| `refund_note_id` | `bigint(20)` | YES | — | — |
| `show_refund_notes` | `tinyint(1)` | YES | — | — |
| `earn_point` | `double(8,2)` | NO | — | — |
| `rating` | `double(8,2)` | NO | — | — |
| `barcode` | `varchar(255)` | YES | — | — |
| `digital` | `int(1)` | NO | — | — |
| `auction_product` | `int(1)` | NO | — | — |
| `file_name` | `varchar(255)` | YES | — | — |
| `file_path` | `varchar(255)` | YES | — | — |
| `external_link` | `varchar(500)` | YES | — | — |
| `external_link_btn` | `varchar(255)` | YES | — | — |
| `wholesale_product` | `int(1)` | NO | — | — |
| `frequently_bought_selection_type` | `varchar(19)` | YES | — | — |
| `has_warranty` | `tinyint(4)` | NO | — | — |
| `warranty_id` | `int(11)` | YES | — | — |
| `warranty_note_id` | `int(11)` | YES | — | — |
| `show_warranty_note` | `tinyint(1)` | YES | — | — |
| `delivery_note_id` | `bigint(20)` | YES | — | — |
| `show_delivery_notes` | `tinyint(1)` | YES | — | — |
| `created_at` | `timestamp` | NO | MUL | — |
| `updated_at` | `timestamp` | NO | — | — |

### `proxypay_payments` (9 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `payment_type` | `varchar(20)` | NO | — | — |
| `reference_id` | `varchar(20)` | NO | — | — |
| `order_id` | `int(11)` | YES | — | — |
| `package_id` | `int(11)` | YES | — | — |
| `user_id` | `int(11)` | NO | — | — |
| `amount` | `double(25,2)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `refund_reason_translations` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20) unsigned` | NO | PRI | auto_increment |
| `refund_reason_id` | `int(11)` | NO | — | — |
| `reason` | `varchar(255)` | NO | — | — |
| `lang` | `varchar(100)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `refund_reasons` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20) unsigned` | NO | PRI | auto_increment |
| `type` | `varchar(255)` | NO | — | — |
| `reason` | `varchar(255)` | NO | — | — |
| `status` | `int(2)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `refund_requests` (31 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `refund_code` | `varchar(100)` | YES | UNI | — |
| `user_id` | `int(11)` | NO | — | — |
| `order_id` | `int(11)` | NO | — | — |
| `order_detail_id` | `int(11)` | NO | — | — |
| `seller_id` | `int(11)` | NO | — | — |
| `seller_approval` | `int(1)` | NO | — | — |
| `admin_approval` | `int(1)` | NO | — | — |
| `refund_amount` | `double(8,2)` | NO | — | — |
| `reason` | `longtext` | YES | — | — |
| `dispute_reason` | `longtext` | YES | — | — |
| `dispute_refund_status` | `int(2)` | YES | — | — |
| `dispute_images` | `varchar(255)` | YES | — | — |
| `admin_dispute_reject_reason` | `varchar(255)` | YES | — | — |
| `dispute_refund_created_at` | `timestamp` | YES | — | — |
| `refund_approval_datatime` | `timestamp` | YES | — | — |
| `dispute_refund_approval_datatime` | `timestamp` | YES | — | — |
| `seller_refund_approval_datatime` | `timestamp` | YES | — | — |
| `dispute_photo` | `varchar(255)` | YES | — | — |
| `dispute_admin_approval` | `int(2)` | YES | — | — |
| `images` | `text` | YES | — | — |
| `admin_seen` | `int(11)` | NO | — | — |
| `refund_status` | `int(1)` | NO | — | — |
| `reject_reason` | `longtext` | YES | — | — |
| `preferred_payment_channel` | `varchar(100)` | YES | — | — |
| `payment_information_id` | `int(11)` | YES | — | — |
| `transaction_id` | `varchar(255)` | YES | — | — |
| `photo` | `int(11)` | YES | — | — |
| `admin_reject_reason` | `varchar(100)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `registration_verification_codes` (7 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `email` | `varchar(191)` | YES | UNI | — |
| `phone` | `varchar(20)` | YES | UNI | — |
| `code` | `text` | NO | — | — |
| `is_verified` | `tinyint(4)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `reviews` (14 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `type` | `varchar(10)` | NO | — | — |
| `product_id` | `int(11)` | NO | — | — |
| `user_id` | `int(11)` | YES | — | — |
| `custom_reviewer_name` | `varchar(100)` | YES | — | — |
| `custom_reviewer_image` | `varchar(100)` | YES | — | — |
| `rating` | `int(11)` | NO | — | — |
| `comment` | `mediumtext` | NO | — | — |
| `photos` | `varchar(191)` | YES | — | — |
| `status` | `int(1)` | NO | — | — |
| `viewed` | `int(1)` | NO | — | — |
| `created_at_is_custom` | `tinyint(1)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `role_has_permissions` (2 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `permission_id` | `bigint(20) unsigned` | NO | PRI | — |
| `role_id` | `bigint(20) unsigned` | NO | PRI | — |

### `role_translations` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20)` | NO | PRI | auto_increment |
| `role_id` | `bigint(20)` | NO | — | — |
| `name` | `varchar(50)` | NO | — | — |
| `lang` | `varchar(100)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `roles` (5 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20) unsigned` | NO | PRI | auto_increment |
| `name` | `varchar(191)` | NO | MUL | — |
| `guard_name` | `varchar(191)` | NO | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |

### `searches` (5 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `query` | `varchar(1000)` | NO | — | — |
| `count` | `int(11)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `seller_admin_conversations` (5 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(20)` | NO | PRI | auto_increment |
| `sender_id` | `int(11)` | NO | — | — |
| `receiver_id` | `int(11)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `seller_admin_messages` (7 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(20)` | NO | PRI | auto_increment |
| `seller_admin_conversation_id` | `int(11)` | NO | — | — |
| `user_id` | `int(11)` | NO | — | — |
| `message` | `longtext` | NO | — | — |
| `seen` | `int(2)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `seller_admin_notice_sellers` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(20)` | NO | PRI | auto_increment |
| `seller_admin_notice_id` | `int(11)` | NO | — | — |
| `seller_id` | `int(11)` | NO | — | — |
| `seen` | `int(2)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `seller_admin_notices` (9 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(20)` | NO | PRI | auto_increment |
| `notice_type` | `varchar(255)` | NO | — | — |
| `notice_datetime` | `varchar(255)` | YES | — | — |
| `message` | `longtext` | YES | — | — |
| `bg_color` | `varchar(255)` | YES | — | — |
| `save_as_preset` | `int(2)` | NO | — | — |
| `status` | `int(2)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `seller_admin_promotion_participate_products` (10 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(20)` | NO | PRI | auto_increment |
| `seller_admin_promotion_participate_id` | `int(11)` | NO | — | — |
| `product_id` | `int(11)` | NO | — | — |
| `todays_deal` | `int(2)` | NO | — | — |
| `featured` | `int(2)` | NO | — | — |
| `flash_sale` | `int(2)` | NO | — | — |
| `flash_sale_id` | `int(11)` | YES | — | — |
| `discount` | `double(20,2)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `seller_admin_promotion_participates` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(20)` | NO | PRI | auto_increment |
| `seller_admin_promotion_id` | `int(11)` | NO | — | — |
| `seller_id` | `int(11)` | NO | — | — |
| `seen` | `int(2)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `seller_admin_promotion_sellers` (7 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(20)` | NO | PRI | auto_increment |
| `seller_admin_promotion_id` | `int(11)` | NO | — | — |
| `seller_id` | `int(11)` | NO | — | — |
| `seen` | `int(2)` | NO | — | — |
| `responded` | `int(2)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `seller_admin_promotions` (7 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(20)` | NO | PRI | auto_increment |
| `todays_deal` | `int(2)` | NO | — | — |
| `featured_products` | `int(2)` | NO | — | — |
| `flash_sale_id` | `int(11)` | YES | — | — |
| `message` | `longtext` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `seller_admin_requests` (14 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(20)` | NO | PRI | auto_increment |
| `seller_id` | `int(11)` | NO | — | — |
| `name` | `varchar(255)` | NO | — | — |
| `category_name` | `varchar(255)` | YES | — | — |
| `brand_name` | `varchar(255)` | YES | — | — |
| `color_name` | `varchar(255)` | YES | — | — |
| `attribute_name` | `varchar(255)` | YES | — | — |
| `unit_name` | `varchar(255)` | YES | — | — |
| `measurement_point_name` | `varchar(255)` | YES | — | — |
| `warranty_name` | `varchar(255)` | YES | — | — |
| `seen` | `int(2)` | NO | — | — |
| `message` | `longtext` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `seller_categories` (8 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `seller_id` | `int(11)` | NO | — | — |
| `category_id` | `int(11)` | NO | — | — |
| `discount` | `double(20,2)` | NO | — | — |
| `discount_start_date` | `int(11)` | YES | — | — |
| `discount_end_date` | `int(11)` | YES | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |

### `seller_package_payments` (11 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | — | — |
| `seller_package_id` | `int(11)` | NO | — | — |
| `amount` | `double(20,2)` | NO | — | — |
| `payment_method` | `varchar(255)` | YES | — | — |
| `payment_details` | `longtext` | YES | — | — |
| `approval` | `int(1)` | NO | — | — |
| `offline_payment` | `int(1)` | NO | — | — |
| `reciept` | `varchar(150)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `seller_package_translations` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20)` | NO | PRI | auto_increment |
| `seller_package_id` | `bigint(20)` | NO | — | — |
| `name` | `varchar(50)` | NO | — | — |
| `lang` | `varchar(100)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `seller_packages` (9 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `name` | `varchar(255)` | YES | — | — |
| `amount` | `double(11,2)` | NO | — | — |
| `product_upload_limit` | `int(11)` | NO | — | — |
| `preorder_product_upload_limit` | `int(11)` | NO | — | — |
| `logo` | `varchar(255)` | YES | — | — |
| `duration` | `int(11)` | NO | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `seller_withdraw_requests` (8 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | YES | — | — |
| `amount` | `double(20,2)` | YES | — | — |
| `message` | `longtext` | YES | — | — |
| `status` | `int(1)` | YES | — | — |
| `viewed` | `int(1)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `sellers` (16 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | UNI | — |
| `rating` | `double(3,2)` | NO | — | — |
| `num_of_reviews` | `int(11)` | NO | — | — |
| `num_of_sale` | `int(11)` | NO | — | — |
| `verification_status` | `int(1)` | NO | — | — |
| `verification_info` | `longtext` | YES | — | — |
| `cash_on_delivery_status` | `int(1)` | NO | — | — |
| `admin_to_pay` | `double(20,2)` | NO | — | — |
| `bank_name` | `varchar(255)` | YES | — | — |
| `bank_acc_name` | `varchar(200)` | YES | — | — |
| `bank_acc_no` | `varchar(50)` | YES | — | — |
| `bank_routing_no` | `int(50)` | YES | — | — |
| `bank_payment_status` | `int(11)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `shipping_box_sizes` (8 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20) unsigned` | NO | PRI | auto_increment |
| `courier_type` | `varchar(255)` | NO | — | — |
| `user_id` | `int(11)` | NO | — | — |
| `length` | `float` | NO | — | — |
| `breadth` | `float` | NO | — | — |
| `height` | `float` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `shipping_systems` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20) unsigned` | NO | PRI | auto_increment |
| `name` | `varchar(255)` | NO | — | — |
| `active` | `tinyint(1)` | NO | — | — |
| `addon_identifier` | `varchar(255)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `shops` (58 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | — | — |
| `name` | `varchar(200)` | YES | — | — |
| `logo` | `varchar(255)` | YES | — | — |
| `sliders` | `longtext` | YES | — | — |
| `top_banner` | `varchar(191)` | YES | — | — |
| `banner_full_width_1` | `varchar(191)` | YES | — | — |
| `banners_half_width` | `varchar(191)` | YES | — | — |
| `banner_full_width_2` | `varchar(191)` | YES | — | — |
| `phone` | `varchar(255)` | YES | — | — |
| `address` | `varchar(500)` | YES | — | — |
| `rating` | `double(3,2)` | NO | — | — |
| `num_of_reviews` | `int(11)` | NO | — | — |
| `num_of_sale` | `int(11)` | NO | — | — |
| `seller_package_id` | `int(11)` | YES | — | — |
| `product_upload_limit` | `int(11)` | NO | — | — |
| `package_invalid_at` | `date` | YES | — | — |
| `registration_approval` | `tinyint(1)` | NO | — | — |
| `verification_status` | `int(1)` | NO | — | — |
| `verification_info` | `longtext` | YES | — | — |
| `business_info` | `longtext` | YES | — | — |
| `gst_verification` | `tinyint(2)` | NO | — | — |
| `cash_on_delivery_status` | `int(1)` | NO | — | — |
| `admin_to_pay` | `double(20,2)` | NO | — | — |
| `facebook` | `varchar(255)` | YES | — | — |
| `instagram` | `varchar(255)` | YES | — | — |
| `google` | `varchar(255)` | YES | — | — |
| `twitter` | `varchar(255)` | YES | — | — |
| `youtube` | `varchar(255)` | YES | — | — |
| `slug` | `varchar(255)` | YES | — | — |
| `navbar_bg_color` | `varchar(255)` | YES | — | — |
| `navbar_text_color` | `varchar(255)` | YES | — | — |
| `meta_title` | `varchar(255)` | YES | — | — |
| `meta_description` | `text` | YES | — | — |
| `pick_up_point_id` | `text` | YES | — | — |
| `shipping_cost` | `double(20,2)` | NO | — | — |
| `commission_percentage` | `double(8,2)` | NO | — | — |
| `delivery_pickup_latitude` | `float(17,15)` | YES | — | — |
| `delivery_pickup_longitude` | `float(17,15)` | YES | — | — |
| `bank_name` | `varchar(255)` | YES | — | — |
| `bank_acc_name` | `varchar(200)` | YES | — | — |
| `bank_acc_no` | `varchar(50)` | YES | — | — |
| `bank_routing_no` | `int(50)` | YES | — | — |
| `bank_payment_status` | `int(11)` | NO | — | — |
| `thermal_printer_width` | `int(11)` | YES | — | — |
| `top_banner_image` | `longtext` | YES | — | — |
| `top_banner_link` | `longtext` | YES | — | — |
| `slider_images` | `longtext` | YES | — | — |
| `slider_links` | `longtext` | YES | — | — |
| `banner_full_width_1_images` | `longtext` | YES | — | — |
| `banner_full_width_1_links` | `longtext` | YES | — | — |
| `banners_half_width_images` | `longtext` | YES | — | — |
| `banners_half_width_links` | `longtext` | YES | — | — |
| `banner_full_width_2_images` | `longtext` | YES | — | — |
| `banner_full_width_2_links` | `longtext` | YES | — | — |
| `custom_followers` | `int(11)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | YES | — | — |

### `size_chart_details` (8 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(20) unsigned` | NO | PRI | auto_increment |
| `size_chart_id` | `int(20)` | NO | — | — |
| `measurement_point_id` | `int(20)` | NO | — | — |
| `attribute_value_id` | `int(20)` | NO | — | — |
| `inch_value` | `varchar(191)` | YES | — | — |
| `cen_value` | `varchar(191)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `size_charts` (15 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(20) unsigned` | NO | PRI | auto_increment |
| `name` | `varchar(255)` | NO | — | — |
| `category_id` | `int(11)` | YES | UNI | — |
| `product_ids` | `varchar(255)` | YES | — | — |
| `user_id` | `int(11)` | NO | — | — |
| `seller_access` | `int(2)` | NO | — | — |
| `fit_type` | `varchar(191)` | YES | — | — |
| `stretch_type` | `varchar(191)` | YES | — | — |
| `photos` | `varchar(191)` | YES | — | — |
| `description` | `text` | YES | — | — |
| `measurement_points` | `varchar(255)` | NO | — | — |
| `size_options` | `varchar(255)` | NO | — | — |
| `measurement_option` | `varchar(191)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `sms_templates` (7 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `identifier` | `varchar(100)` | NO | — | — |
| `sms_body` | `longtext` | NO | — | — |
| `template_id` | `varchar(100)` | YES | — | — |
| `status` | `tinyint(1)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `staff` (5 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | — | — |
| `role_id` | `int(11)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `states` (7 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20)` | NO | PRI | auto_increment |
| `name` | `varchar(255)` | NO | — | — |
| `country_id` | `int(11)` | NO | — | — |
| `status` | `int(11)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |
| `deleted_at` | `timestamp` | YES | — | — |

### `subscribers` (4 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `email` | `varchar(50)` | NO | UNI | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `taxes` (5 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `name` | `varchar(255)` | NO | — | — |
| `tax_status` | `tinyint(1)` | NO | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `ticket_replies` (7 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `ticket_id` | `int(11)` | NO | — | — |
| `user_id` | `int(11)` | NO | — | — |
| `reply` | `longtext` | NO | — | — |
| `files` | `longtext` | YES | — | — |
| `created_at` | `timestamp` | NO | — | on update current_timestamp() |
| `updated_at` | `timestamp` | NO | — | — |

### `tickets` (11 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `code` | `bigint(23)` | NO | — | — |
| `user_id` | `int(11)` | NO | — | — |
| `subject` | `varchar(255)` | NO | — | — |
| `details` | `longtext` | YES | — | — |
| `files` | `longtext` | YES | — | — |
| `status` | `varchar(10)` | NO | — | — |
| `viewed` | `int(1)` | NO | — | — |
| `client_viewed` | `int(1)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | on update current_timestamp() |
| `updated_at` | `timestamp` | NO | — | — |

### `top_banner_translations` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20)` | NO | PRI | auto_increment |
| `top_banner_id` | `bigint(20)` | NO | — | — |
| `text` | `longtext` | NO | — | — |
| `lang` | `varchar(100)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `top_banners` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20)` | NO | PRI | auto_increment |
| `text` | `longtext` | NO | — | — |
| `link` | `varchar(100)` | YES | — | — |
| `status` | `int(11)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `transactions` (10 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | — | — |
| `gateway` | `varchar(255)` | YES | — | — |
| `payment_type` | `varchar(255)` | YES | — | — |
| `additional_content` | `text` | YES | — | — |
| `mpesa_request` | `varchar(255)` | YES | — | — |
| `mpesa_receipt` | `varchar(255)` | YES | — | — |
| `status` | `int(1)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `translations` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `lang` | `varchar(10)` | YES | — | — |
| `lang_key` | `text` | YES | — | — |
| `lang_value` | `text` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `units` (4 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(20)` | NO | PRI | auto_increment |
| `name` | `varchar(191)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | on update current_timestamp() |

### `uploads` (11 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `file_original_name` | `varchar(255)` | YES | — | — |
| `file_name` | `varchar(255)` | YES | — | — |
| `user_id` | `int(11)` | YES | — | — |
| `file_size` | `int(11)` | YES | — | — |
| `extension` | `varchar(10)` | YES | — | — |
| `type` | `varchar(15)` | YES | — | — |
| `external_link` | `varchar(500)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |
| `deleted_at` | `timestamp` | YES | — | — |

### `user_coupons` (8 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `user_id` | `int(11)` | NO | — | — |
| `coupon_id` | `int(11)` | NO | — | — |
| `coupon_code` | `varchar(255)` | NO | — | — |
| `min_buy` | `double(20,2)` | NO | — | — |
| `validation_days` | `int(11)` | NO | — | — |
| `discount` | `double(20,2)` | NO | — | — |
| `discount_type` | `varchar(20)` | NO | — | — |
| `expiry_date` | `int(11)` | NO | — | — |

### `users` (39 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(9) unsigned` | NO | PRI | auto_increment |
| `referred_by` | `int(11)` | YES | — | — |
| `provider` | `varchar(255)` | YES | — | — |
| `provider_id` | `varchar(50)` | YES | — | — |
| `refresh_token` | `text` | YES | — | — |
| `access_token` | `longtext` | YES | — | — |
| `user_type` | `varchar(20)` | NO | — | — |
| `name` | `varchar(191)` | NO | — | — |
| `email` | `varchar(191)` | YES | UNI | — |
| `email_verified_at` | `timestamp` | YES | — | — |
| `verification_code` | `text` | YES | — | — |
| `otp_code` | `int(11)` | YES | — | — |
| `otp_sent_time` | `timestamp` | YES | — | — |
| `verification_status` | `int(1)` | NO | — | — |
| `verification_info` | `longtext` | YES | — | — |
| `new_email_verificiation_code` | `text` | YES | — | — |
| `password` | `varchar(191)` | YES | — | — |
| `remember_token` | `varchar(100)` | YES | — | — |
| `device_token` | `varchar(255)` | YES | — | — |
| `avatar` | `varchar(256)` | YES | — | — |
| `avatar_original` | `varchar(256)` | YES | — | — |
| `address` | `varchar(300)` | YES | — | — |
| `country` | `varchar(30)` | YES | — | — |
| `state` | `varchar(30)` | YES | — | — |
| `city` | `varchar(30)` | YES | — | — |
| `postal_code` | `varchar(20)` | YES | — | — |
| `phone` | `varchar(20)` | YES | — | — |
| `otp_activation_purchase_cod_wallet` | `int(11)` | YES | — | — |
| `otp_alert_seen` | `int(11)` | YES | — | — |
| `balance` | `double(20,2)` | NO | — | — |
| `banned` | `tinyint(4)` | NO | — | — |
| `seller_monthly_token_limit` | `int(2)` | YES | — | — |
| `seller_monthly_token_limit_setup_date` | `datetime` | YES | — | — |
| `is_suspicious` | `tinyint(4)` | YES | — | — |
| `referral_code` | `varchar(255)` | YES | — | — |
| `customer_package_id` | `int(11)` | YES | — | — |
| `remaining_uploads` | `int(11)` | YES | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | YES | — | — |

### `wallets` (11 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | — | — |
| `added_by` | `varchar(100)` | YES | — | — |
| `amount` | `double(20,2)` | NO | — | — |
| `payment_method` | `varchar(255)` | YES | — | — |
| `payment_details` | `longtext` | YES | — | — |
| `approval` | `int(1)` | NO | — | — |
| `offline_payment` | `int(1)` | NO | — | — |
| `reciept` | `varchar(150)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `warranties` (5 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `text` | `varchar(100)` | NO | — | — |
| `logo` | `int(11)` | YES | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `warranty_translations` (6 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `bigint(20)` | NO | PRI | auto_increment |
| `warranty_id` | `bigint(20)` | NO | — | — |
| `text` | `varchar(50)` | NO | — | — |
| `lang` | `varchar(100)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `wholesale_prices` (7 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `product_stock_id` | `int(11)` | NO | — | — |
| `min_qty` | `int(11)` | NO | — | — |
| `max_qty` | `int(11)` | NO | — | — |
| `price` | `double(20,2)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `wishlists` (5 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `user_id` | `int(11)` | NO | — | — |
| `product_id` | `int(11)` | NO | — | — |
| `created_at` | `timestamp` | YES | — | — |
| `updated_at` | `timestamp` | NO | — | — |

### `zones` (5 columns)

| Column | MySQL type | Nullable | Key | Extra |
| --- | --- | --- | --- | --- |
| `id` | `int(11)` | NO | PRI | auto_increment |
| `name` | `varchar(255)` | NO | — | — |
| `status` | `tinyint(1)` | NO | — | — |
| `created_at` | `timestamp` | NO | — | — |
| `updated_at` | `timestamp` | NO | — | — |


