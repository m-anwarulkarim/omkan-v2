package main

import (
	"context"
	"database/sql"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/kaz2cu/omkan-v2/backend/internal/config"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/database"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("config error: %v", err)
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	connectCtx, cancel := context.WithTimeout(ctx, 10*time.Second)
	defer cancel()
	db, err := database.Open(connectCtx, cfg.DatabaseURL, cfg.DBMaxOpenConns, cfg.DBMaxIdleConns)
	if err != nil {
		log.Fatalf("database error: %v", err)
	}
	sqlDB, err := db.DB()
	if err != nil {
		log.Fatalf("sql db error: %v", err)
	}
	defer sqlDB.Close()

	log.Println("omkan-v2 background worker started")
	ticker := time.NewTicker(1 * time.Minute)
	defer ticker.Stop()

	for {
		select {
		case <-ctx.Done():
			log.Println("omkan-v2 background worker shutting down")
			return
		case <-ticker.C:
			runMaintenanceTick(ctx, sqlDB)
		}
	}
}

func runMaintenanceTick(ctx context.Context, db *sql.DB) {
	_, _ = db.ExecContext(ctx, `DELETE FROM commerce.checkout_quotes WHERE expires_at < now() - interval '1 day'`)
	_, _ = db.ExecContext(ctx, `UPDATE auction.listings SET status='ended' WHERE status='active' AND ends_at <= now()`)
	_, _ = db.ExecContext(ctx, `UPDATE outbox_events SET processed_at=now() WHERE processed_at IS NULL AND created_at < now() - interval '7 days'`)
}
