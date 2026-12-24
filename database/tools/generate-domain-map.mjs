import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const source = JSON.parse(readFileSync(resolve(root, "database/source/manifest.json"), "utf8"));
const output = resolve(root, "database/source/domain-map.json");
const groups = {
  admin: `addons business_settings migrations`,
  identity: `addresses guest_otp_verifications model_has_permissions model_has_roles otp_configurations password_resets personal_access_tokens permissions registration_verification_codes role_has_permissions role_translations roles staff users follow_sellers last_viewed_products searches`,
  geo: `app_translations area_translations areas cities city_translations countries currencies languages states translations zones`,
  catalog: `attribute_category attribute_translations attribute_values attributes brand_translations brands categories category_translations colors custom_label_translations custom_labels frequently_bought_products measurement_points note_translations notes product_categories product_queries product_stocks product_taxes product_translations products reviews size_chart_details size_charts taxes units warranties warranty_translations wholesale_prices wishlists`,
  media: `uploads`,
  commerce: `carts combined_orders order_details orders`,
  shipping: `carrier_range_prices carrier_ranges carriers pickup_addresses pickup_point_translations pickup_points shipping_box_sizes shipping_systems`,
  sellers: `commission_histories offline_payout_methods seller_categories seller_package_payments seller_package_translations seller_packages seller_withdraw_requests sellers shops`,
  riders: `delivery_boy_collections delivery_boy_payments delivery_boys delivery_histories`,
  couriers: `courier_integrations courier_shipments`,
  payments: `manual_payment_methods payment_informations payment_methods payments payku_payments payku_transactions proxypay_payments`,
  loyalty: `club_point_details club_points transactions wallets`,
  refunds: `refund_reason_translations refund_reasons refund_requests`,
  marketing: `coupon_usages coupons flash_deal_products flash_deal_translations flash_deals seller_admin_promotion_participate_products seller_admin_promotion_participates seller_admin_promotion_sellers seller_admin_promotions subscribers top_banner_translations top_banners user_coupons`,
  content: `blog_categories blogs element_styles element_translations element_types elements home_categories page_translations pages`,
  support: `contacts conversations messages seller_admin_conversations seller_admin_messages seller_admin_notice_sellers seller_admin_notices seller_admin_requests ticket_replies tickets`,
  notifications: `email_templates firebase_notifications notification_type_translations notification_types notifications sms_templates`,
  affiliate: `affiliate_configs affiliate_logs affiliate_options affiliate_payments affiliate_stats affiliate_users affiliate_withdraw_requests`,
  auction: `auction_product_bids`,
  sourcing: `external_sourcing_orders`,
  classified: `customer_package_payments customer_package_translations customer_packages customer_product_translations customer_products`,
  ai: `ai_prompts ai_usage_logs`,
  archive: `custom_alerts custom_sale_alerts dynamic_popups`,
};
const assignment = new Map();
for (const [domain, value] of Object.entries(groups)) {
  for (const table of value.trim().split(/\s+/)) {
    if (assignment.has(table)) throw new Error(`${table} assigned twice`);
    assignment.set(table, domain);
  }
}
const sourceNames = new Set(source.tables.map(t => t.name));
const missing = [...sourceNames].filter(name => !assignment.has(name));
const extra = [...assignment.keys()].filter(name => !sourceNames.has(name));
if (missing.length || extra.length || source.tables.length !== 160) {
  throw new Error(`Domain map mismatch. Missing: ${missing.join(", ")}. Extra: ${extra.join(", ")}`);
}
const records = source.tables.map(table => ({
  sourceTable: table.name,
  sourceColumns: table.columns.length,
  domain: assignment.get(table.name),
  handling: assignment.get(table.name) === "archive" || table.name === "migrations" ? "archive" : ["frequently_bought_products", "affiliate_stats"].includes(table.name) ? "derive_or_archive" : "transform",
  fieldMapping: "pending_live_data_reconciliation",
}));
const json = JSON.stringify({ sourceTableCount: 160, sourceColumnCount: 1513, records }, null, 2) + "\n";
if (process.argv.includes("--check")) {
  if (readFileSync(output, "utf8") !== json) throw new Error("Domain map is stale");
  console.log("Verified 160 source tables have one domain decision each.");
} else {
  writeFileSync(output, json, "utf8");
  console.log("Generated source-to-domain coverage map for 160 tables.");
}
