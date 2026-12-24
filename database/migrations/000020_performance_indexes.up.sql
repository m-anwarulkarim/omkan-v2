-- Hot-path composite and partial indexes for storefront, order, and notification queries.
CREATE INDEX IF NOT EXISTS catalog_products_active_slug_idx
    ON catalog.products (lower(slug)) WHERE status = 'published' AND deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS marketing_flash_deals_active_idx
    ON marketing.flash_deals (status, ends_at) WHERE status = 'active';

CREATE INDEX IF NOT EXISTS notifications_messages_unread_idx
    ON notifications.messages (user_id, is_read, created_at DESC);

CREATE INDEX IF NOT EXISTS riders_cancel_requests_status_idx
    ON riders.cancel_requests (status, created_at DESC);
