package main

import (
	"context"
	"log/slog"
	"os"
	"time"

	"github.com/kaz2cu/omkan-v2/backend/internal/config"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/migrate"
)

func main() {
	log := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	cfg, err := config.Load()
	if err != nil {
		log.Error("configuration invalid", "error", err)
		os.Exit(1)
	}
	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Minute)
	defer cancel()
	dir := os.Getenv("DATABASE_MIGRATIONS_DIR")
	if dir == "" {
		dir = "../database/migrations"
	}
	if err := migrate.Run(ctx, cfg.DatabaseURL, dir); err != nil {
		log.Error("migration failed", "error", err)
		os.Exit(1)
	}
	log.Info("migrations applied")
}
