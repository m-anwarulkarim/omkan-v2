-- 09: Support — conversations, messages, tickets, ticket_replies, reviews.
-- Depends on: 02_identity.sql, 04_catalog.sql.

BEGIN;

CREATE SCHEMA IF NOT EXISTS support;

CREATE TABLE IF NOT EXISTS support.conversations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    sender_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    receiver_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    title text, status text NOT NULL DEFAULT 'open',
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS support.messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    conversation_id uuid NOT NULL REFERENCES support.conversations(id) ON DELETE CASCADE,
    sender_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    body text, attachment text,
    is_seen boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS support_messages_conv_idx ON support.messages (conversation_id, created_at);

CREATE TABLE IF NOT EXISTS support.tickets (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    code text UNIQUE, subject text NOT NULL,
    details text, status text NOT NULL DEFAULT 'open',
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS support.ticket_replies (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    ticket_id uuid NOT NULL REFERENCES support.tickets(id) ON DELETE CASCADE,
    user_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    reply text, files text,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- NOTE: product reviews are migrated in 04_catalog.sql into the canonical
-- catalog.reviews table, not here.

-- Conversations
INSERT INTO support.conversations (legacy_id, sender_id, receiver_id, title, created_at)
SELECT c.id::bigint,
       s.id, r.id,
       c.title,
       c.created_at::timestamptz
FROM legacy.conversations c
LEFT JOIN identity.users s ON s.legacy_id = c.sender_id::bigint
LEFT JOIN identity.users r ON r.legacy_id = c.receiver_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- Messages
INSERT INTO support.messages (legacy_id, conversation_id, sender_id, body, is_seen, created_at)
SELECT m.id::bigint,
       sc.id,
       iu.id,
       m.message,
       COALESCE(m.is_seen::int, 0) = 1,
       m.created_at::timestamptz
FROM legacy.messages m
JOIN support.conversations sc ON sc.legacy_id = m.conversation_id::bigint
LEFT JOIN identity.users iu ON iu.legacy_id = m.user_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- Tickets
INSERT INTO support.tickets (legacy_id, user_id, code, subject, details, status, created_at)
SELECT t.id::bigint,
       iu.id,
       t.code,
       COALESCE(t.subject, 'Ticket #' || t.id),
       t.details,
       CASE
           WHEN t.status = 'open' THEN 'open'
           WHEN t.status = 'solved' THEN 'solved'
           ELSE 'pending'
       END,
       t.created_at::timestamptz
FROM legacy.tickets t
LEFT JOIN identity.users iu ON iu.legacy_id = t.user_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- Ticket replies
INSERT INTO support.ticket_replies (legacy_id, ticket_id, user_id, reply, files, created_at)
SELECT tr.id::bigint,
       st.id,
       iu.id,
       tr.reply,
       tr.files,
       tr.created_at::timestamptz
FROM legacy.ticket_replies tr
JOIN support.tickets st ON st.legacy_id = tr.ticket_id::bigint
LEFT JOIN identity.users iu ON iu.legacy_id = tr.user_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- id_map
INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'conversations', legacy_id, 'support.conversations', id FROM support.conversations WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'tickets', legacy_id, 'support.tickets', id FROM support.tickets WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

COMMIT;
