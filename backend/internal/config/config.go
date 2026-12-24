package config

import (
	"errors"
	"fmt"
	"net/url"
	"os"
	"strconv"
	"strings"
	"time"
)

type Config struct {
	Environment        string
	HTTPAddr           string
	DatabaseURL        string
	RedisURL           string
	JWTSecret          string
	PublicAppURL       string
	StoreTimezone      string
	SteadfastAPIKey    string
	SteadfastSecretKey string
	OTPSecret          string
	SMTPHost           string
	SMTPPort           int
	SMTPUsername       string
	SMTPPassword       string
	SMTPFrom           string
	PublicAssetBase    string
	S3Endpoint         string
	S3Region           string
	S3Bucket           string
	S3AccessKeyID      string
	S3SecretAccessKey  string
	S3ForcePathStyle   bool
	AllowedOrigins     []string
	DBMaxOpenConns     int
	DBMaxIdleConns     int
}

func Load() (Config, error) {
	c := Config{
		Environment:        value("APP_ENV", "development"),
		HTTPAddr:           value("HTTP_ADDR", ":8080"),
		DatabaseURL:        os.Getenv("DATABASE_URL"),
		RedisURL:           value("REDIS_URL", "redis://localhost:6379/0"),
		JWTSecret:          os.Getenv("JWT_SECRET"),
		PublicAppURL:       value("PUBLIC_APP_URL", "http://localhost:8080"),
		StoreTimezone:      value("STORE_TIMEZONE", "Asia/Dhaka"),
		SteadfastAPIKey:    os.Getenv("STEADFAST_API_KEY"),
		SteadfastSecretKey: os.Getenv("STEADFAST_SECRET_KEY"),
		OTPSecret:          os.Getenv("OTP_SECRET"),
		SMTPHost:           os.Getenv("SMTP_HOST"),
		SMTPPort:           intValue("SMTP_PORT", 465),
		SMTPUsername:       os.Getenv("SMTP_USERNAME"),
		SMTPPassword:       os.Getenv("SMTP_PASSWORD"),
		SMTPFrom:           os.Getenv("SMTP_FROM"),
		PublicAssetBase:    strings.TrimRight(os.Getenv("PUBLIC_ASSET_BASE_URL"), "/"),
		S3Endpoint:         strings.TrimRight(os.Getenv("S3_ENDPOINT"), "/"),
		S3Region:           value("S3_REGION", "auto"),
		S3Bucket:           os.Getenv("S3_BUCKET"),
		S3AccessKeyID:      os.Getenv("S3_ACCESS_KEY_ID"),
		S3SecretAccessKey:  os.Getenv("S3_SECRET_ACCESS_KEY"),
		S3ForcePathStyle:   os.Getenv("S3_FORCE_PATH_STYLE") == "true",
		DBMaxOpenConns:     intValue("DB_MAX_OPEN_CONNS", 30),
		DBMaxIdleConns:     intValue("DB_MAX_IDLE_CONNS", 10),
	}
	if raw := strings.TrimSpace(os.Getenv("CORS_ALLOWED_ORIGINS")); raw != "" {
		for _, origin := range strings.Split(raw, ",") {
			origin = strings.TrimSpace(origin)
			if origin != "" {
				c.AllowedOrigins = append(c.AllowedOrigins, origin)
			}
		}
	}
	if c.DatabaseURL == "" {
		return Config{}, errors.New("DATABASE_URL is required")
	}
	if c.DBMaxOpenConns < 1 || c.DBMaxIdleConns < 0 || c.DBMaxIdleConns > c.DBMaxOpenConns {
		return Config{}, errors.New("invalid database pool limits")
	}
	if len(c.JWTSecret) < 32 {
		return Config{}, errors.New("JWT_SECRET must contain at least 32 characters")
	}
	if (c.SteadfastAPIKey == "") != (c.SteadfastSecretKey == "") {
		return Config{}, errors.New("STEADFAST_API_KEY and STEADFAST_SECRET_KEY must be configured together")
	}
	mailConfigured := c.SMTPHost != "" || c.SMTPUsername != "" || c.SMTPPassword != "" || c.SMTPFrom != ""
	if mailConfigured && (c.SMTPHost == "" || c.SMTPUsername == "" || c.SMTPPassword == "" || c.SMTPFrom == "" || c.SMTPPort < 1 || c.SMTPPort > 65535) {
		return Config{}, errors.New("SMTP_HOST, SMTP_USERNAME, SMTP_PASSWORD and SMTP_FROM must be configured together")
	}
	if c.OTPSecret == "" && c.Environment != "production" {
		c.OTPSecret = c.JWTSecret
	}
	if mailConfigured && len(c.OTPSecret) < 32 {
		return Config{}, errors.New("OTP_SECRET must contain at least 32 characters when SMTP is configured")
	}
	if _, err := time.LoadLocation(c.StoreTimezone); err != nil {
		return Config{}, errors.New("STORE_TIMEZONE is invalid")
	}
	appURL, err := url.Parse(c.PublicAppURL)
	if err != nil || appURL.Host == "" || (appURL.Scheme != "https" && !(c.Environment != "production" && appURL.Scheme == "http")) {
		return Config{}, errors.New("PUBLIC_APP_URL must be an absolute HTTPS URL in production")
	}
	if c.PublicAssetBase != "" {
		u, err := url.Parse(c.PublicAssetBase)
		if err != nil || (u.Scheme != "https" && !(c.Environment != "production" && u.Scheme == "http")) || u.Host == "" {
			return Config{}, errors.New("PUBLIC_ASSET_BASE_URL must be an absolute HTTPS URL in production")
		}
	}
	if c.S3Bucket != "" || c.S3Endpoint != "" || c.S3AccessKeyID != "" || c.S3SecretAccessKey != "" {
		if c.S3Bucket == "" || c.S3AccessKeyID == "" || c.S3SecretAccessKey == "" {
			return Config{}, errors.New("S3_BUCKET, S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY must be configured together")
		}
		if c.S3Endpoint != "" {
			u, err := url.Parse(c.S3Endpoint)
			if err != nil || u.Host == "" || (u.Scheme != "https" && !(c.Environment != "production" && u.Scheme == "http")) {
				return Config{}, errors.New("S3_ENDPOINT must use HTTPS in production")
			}
		}
	}
	return c, nil
}

func value(key, fallback string) string {
	if v := strings.TrimSpace(os.Getenv(key)); v != "" {
		return v
	}
	return fallback
}

func intValue(key string, fallback int) int {
	if v, err := strconv.Atoi(os.Getenv(key)); err == nil {
		return v
	}
	return fallback
}

func (c Config) String() string {
	return fmt.Sprintf("env=%s addr=%s db_pool=%d", c.Environment, c.HTTPAddr, c.DBMaxOpenConns)
}
