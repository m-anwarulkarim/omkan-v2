package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/kaz2cu/omkan-v2/backend/internal/config"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	tokens "github.com/kaz2cu/omkan-v2/backend/internal/platform/auth"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/cache"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/database"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpserver"
	mailtransport "github.com/kaz2cu/omkan-v2/backend/internal/platform/mail"
)

func main() {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	cfg, err := config.Load()
	if err != nil {
		logger.Error("configuration invalid", "error", err)
		os.Exit(1)
	}
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()
	connectCtx, cancel := context.WithTimeout(ctx, 10*time.Second)
	defer cancel()
	db, err := database.Open(connectCtx, cfg.DatabaseURL, cfg.DBMaxOpenConns, cfg.DBMaxIdleConns)
	if err != nil {
		logger.Error("database unavailable", "error", err)
		os.Exit(1)
	}
	defer func() {
		sqlDB, _ := db.DB()
		if sqlDB != nil {
			_ = sqlDB.Close()
		}
	}()
	redisClient, err := cache.Open(connectCtx, cfg.RedisURL)
	if err != nil {
		logger.Error("cache unavailable", "error", err)
		os.Exit(1)
	}
	defer redisClient.Close()
	sqlDB, err := db.DB()
	if err != nil {
		logger.Error("database handle unavailable", "error", err)
		os.Exit(1)
	}
	signer, err := tokens.New(cfg.JWTSecret)
	if err != nil {
		logger.Error("token configuration invalid", "error", err)
		os.Exit(1)
	}
	identityService := identity.NewService(identity.SQLRepository{DB: sqlDB}, signer)
	var mailer mailtransport.Sender
	if cfg.SMTPHost != "" {
		mailer = mailtransport.SMTP{Host: cfg.SMTPHost, Port: cfg.SMTPPort, Username: cfg.SMTPUsername, Password: cfg.SMTPPassword, From: cfg.SMTPFrom}
	}
	storeLocation, _ := time.LoadLocation(cfg.StoreTimezone)
	server := &http.Server{
		Addr:              cfg.HTTPAddr,
		Handler:           httpserver.Router(httpserver.Dependencies{DB: db, Cache: redisClient, AssetBase: cfg.PublicAssetBase, Identity: identityService, PublicAppURL: cfg.PublicAppURL, Production: cfg.Environment == "production", StoreTimezone: storeLocation, SteadfastAPIKey: cfg.SteadfastAPIKey, SteadfastSecretKey: cfg.SteadfastSecretKey, OTPSecret: cfg.OTPSecret, Mailer: mailer}),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      20 * time.Second,
		IdleTimeout:       60 * time.Second,
	}
	go func() {
		<-ctx.Done()
		shutdownCtx, shutdownCancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer shutdownCancel()
		_ = server.Shutdown(shutdownCtx)
	}()
	logger.Info("api listening", "address", cfg.HTTPAddr, "environment", cfg.Environment)
	if err := server.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
		logger.Error("api stopped", "error", err)
		os.Exit(1)
	}
}
