-- Increment this value after a password change or an administrator's forced
-- session reset. Every access token carries the value it was issued with.
ALTER TABLE identity.users ADD COLUMN token_version bigint NOT NULL DEFAULT 0
    CHECK (token_version >= 0);

CREATE INDEX identity_refresh_family_idx ON identity.refresh_tokens (family_id)
    WHERE revoked_at IS NULL;
