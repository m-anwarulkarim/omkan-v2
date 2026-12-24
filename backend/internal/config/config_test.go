package config

import "testing"

func TestProductionNeedsStrongJWTSecret(t *testing.T) {
	t.Setenv("APP_ENV", "production")
	t.Setenv("DATABASE_URL", "postgres://example.invalid/test")
	t.Setenv("REDIS_URL", "redis://example.invalid:6379")
	t.Setenv("JWT_SECRET", "short")
	if _, err := Load(); err == nil {
		t.Fatal("expected production secret validation")
	}
}

func TestProductionNeedsHTTPSAssetOrigin(t *testing.T) {
	t.Setenv("APP_ENV", "production")
	t.Setenv("DATABASE_URL", "postgres://example.invalid/test")
	t.Setenv("JWT_SECRET", "12345678901234567890123456789012")
	t.Setenv("PUBLIC_ASSET_BASE_URL", "http://cdn.example.invalid")
	if _, err := Load(); err == nil {
		t.Fatal("expected HTTPS asset origin validation")
	}
}

func TestStorageNeedsCompleteCredentials(t *testing.T) {
	t.Setenv("APP_ENV", "development")
	t.Setenv("DATABASE_URL", "postgres://example.invalid/test")
	t.Setenv("JWT_SECRET", "12345678901234567890123456789012")
	t.Setenv("S3_BUCKET", "media")
	t.Setenv("S3_ACCESS_KEY_ID", "")
	if _, err := Load(); err == nil {
		t.Fatal("expected incomplete storage credentials to fail")
	}
}
