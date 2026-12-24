-- Support and delivery messages are scoped to their participants and events.
CREATE SCHEMA IF NOT EXISTS support;
CREATE SCHEMA IF NOT EXISTS notifications;

CREATE TABLE support.conversations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    customer_id uuid REFERENCES identity.users(id) ON DELETE RESTRICT,
    shop_id uuid REFERENCES sellers.shops(id) ON DELETE RESTRICT,
    subject text, status text NOT NULL DEFAULT 'open',
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK (customer_id IS NOT NULL OR shop_id IS NOT NULL)
);
CREATE INDEX support_conversations_customer_idx ON support.conversations (customer_id, updated_at DESC);
CREATE INDEX support_conversations_shop_idx ON support.conversations (shop_id, updated_at DESC);
CREATE TABLE support.messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    conversation_id uuid NOT NULL REFERENCES support.conversations(id) ON DELETE RESTRICT,
    sender_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    body text NOT NULL, asset_id uuid REFERENCES media_assets(id) ON DELETE RESTRICT,
    sent_at timestamptz NOT NULL DEFAULT now(), read_at timestamptz
);
CREATE INDEX support_messages_conversation_idx ON support.messages (conversation_id, sent_at DESC);
CREATE TABLE support.tickets (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    reference text NOT NULL UNIQUE,
    requester_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE RESTRICT,
    assignee_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    subject text NOT NULL, status text NOT NULL DEFAULT 'open',
    priority text NOT NULL DEFAULT 'normal',
    created_at timestamptz NOT NULL DEFAULT now(), closed_at timestamptz
);
CREATE INDEX support_tickets_assignee_idx ON support.tickets (assignee_id, status, created_at DESC);
CREATE TABLE support.ticket_replies (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    ticket_id uuid NOT NULL REFERENCES support.tickets(id) ON DELETE RESTRICT,
    author_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE RESTRICT,
    body text NOT NULL, asset_id uuid REFERENCES media_assets(id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX support_ticket_replies_ticket_idx ON support.ticket_replies (ticket_id, created_at);
CREATE TABLE support.contacts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    name text NOT NULL, email text, phone text, message text NOT NULL,
    status text NOT NULL DEFAULT 'new',
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE support.seller_requests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    shop_id uuid NOT NULL REFERENCES sellers.shops(id) ON DELETE RESTRICT,
    request_type text NOT NULL, subject text NOT NULL, body text,
    status text NOT NULL DEFAULT 'open',
    reviewed_by uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now(), resolved_at timestamptz
);
CREATE TABLE support.seller_notices (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    title text NOT NULL, body text NOT NULL,
    created_by uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    published_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE support.seller_notice_recipients (
    notice_id uuid NOT NULL REFERENCES support.seller_notices(id) ON DELETE CASCADE,
    shop_id uuid NOT NULL REFERENCES sellers.shops(id) ON DELETE CASCADE,
    read_at timestamptz,
    PRIMARY KEY (notice_id, shop_id)
);

CREATE TABLE notifications.types (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    code text NOT NULL UNIQUE, default_channel text NOT NULL,
    is_enabled boolean NOT NULL DEFAULT true
);
CREATE TABLE notifications.templates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    type_id uuid REFERENCES notifications.types(id) ON DELETE RESTRICT,
    channel text NOT NULL CHECK (channel IN ('in_app','email','sms','push')),
    language_code text REFERENCES geo.languages(code) ON DELETE RESTRICT,
    subject text, body text NOT NULL,
    is_active boolean NOT NULL DEFAULT true,
    UNIQUE (type_id, channel, language_code)
);
CREATE TABLE notifications.device_tokens (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE CASCADE,
    token_hash char(64) NOT NULL UNIQUE,
    encrypted_token text NOT NULL,
    platform text NOT NULL, last_seen_at timestamptz NOT NULL DEFAULT now(),
    revoked_at timestamptz
);
CREATE TABLE notifications.messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    recipient_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE RESTRICT,
    type_id uuid REFERENCES notifications.types(id) ON DELETE RESTRICT,
    title text, body text NOT NULL,
    payload jsonb NOT NULL DEFAULT '{}'::jsonb,
    source_event_id uuid,
    created_at timestamptz NOT NULL DEFAULT now(), read_at timestamptz
);
CREATE UNIQUE INDEX notifications_source_recipient_unique ON notifications.messages (source_event_id, recipient_id) WHERE source_event_id IS NOT NULL;
CREATE INDEX notifications_recipient_unread_idx ON notifications.messages (recipient_id, created_at DESC) WHERE read_at IS NULL;
CREATE TABLE notifications.delivery_attempts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id uuid NOT NULL REFERENCES notifications.messages(id) ON DELETE RESTRICT,
    channel text NOT NULL,
    attempt_number integer NOT NULL CHECK (attempt_number > 0),
    provider text, provider_reference text,
    status text NOT NULL DEFAULT 'pending',
    error_code text, attempted_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (message_id, channel, attempt_number)
);
CREATE UNIQUE INDEX notifications_provider_ref_unique ON notifications.delivery_attempts (provider, provider_reference) WHERE provider IS NOT NULL AND provider_reference IS NOT NULL;
