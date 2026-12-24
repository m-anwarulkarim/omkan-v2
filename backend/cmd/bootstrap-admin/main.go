package main

import (
	"context"
	"database/sql"
	"log/slog"
	"os"
	"strings"
	"time"

	_ "github.com/jackc/pgx/v5/stdlib"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
)

func main() {
	log := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	dsn := os.Getenv("DATABASE_URL")
	email := strings.TrimSpace(strings.ToLower(os.Getenv("ADMIN_EMAIL")))
	name := strings.TrimSpace(os.Getenv("ADMIN_NAME"))
	password := os.Getenv("ADMIN_PASSWORD")
	if dsn == "" || email == "" || name == "" || password == "" {
		log.Error("DATABASE_URL, ADMIN_EMAIL, ADMIN_NAME and ADMIN_PASSWORD are required")
		os.Exit(1)
	}
	hash, err := identity.HashPassword(password)
	if err != nil {
		log.Error("admin password invalid", "error", err)
		os.Exit(1)
	}
	db, err := sql.Open("pgx", dsn)
	if err != nil {
		log.Error("database configuration invalid")
		os.Exit(1)
	}
	defer db.Close()
	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()
	tx, err := db.BeginTx(ctx, &sql.TxOptions{Isolation: sql.LevelSerializable})
	if err != nil {
		log.Error("bootstrap unavailable", "error", err)
		os.Exit(1)
	}
	defer tx.Rollback()
	var exists bool
	if err := tx.QueryRowContext(ctx, `SELECT EXISTS(SELECT 1 FROM identity.users WHERE lower(email)=$1 AND deleted_at IS NULL)`, email).Scan(&exists); err != nil || exists {
		log.Error("admin email already exists or database unavailable")
		os.Exit(1)
	}
	if _, err := tx.ExecContext(ctx, `INSERT INTO identity.roles (code,label,is_system) VALUES ('super_admin','Super admin',true)
        ON CONFLICT (code) DO NOTHING`); err != nil {
		log.Error("role setup failed", "error", err)
		os.Exit(1)
	}
	var userID string
	if err := tx.QueryRowContext(ctx, `INSERT INTO identity.users (name,email,password_hash,status) VALUES ($1,$2,$3,'active') RETURNING id::text`, name, email, hash).Scan(&userID); err != nil {
		log.Error("admin creation failed", "error", err)
		os.Exit(1)
	}
	if _, err := tx.ExecContext(ctx, `INSERT INTO identity.user_roles (user_id,role_id)
        SELECT $1::uuid,id FROM identity.roles WHERE code='super_admin'`, userID); err != nil {
		log.Error("admin role assignment failed", "error", err)
		os.Exit(1)
	}
	if err := tx.Commit(); err != nil {
		log.Error("admin bootstrap failed", "error", err)
		os.Exit(1)
	}
	log.Info("admin account created", "user_id", userID)
}
