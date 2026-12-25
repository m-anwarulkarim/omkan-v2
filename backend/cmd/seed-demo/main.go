package main

import (
	"context"
	"database/sql"
	"fmt"
	"log/slog"
	"os"
	"time"

	_ "github.com/jackc/pgx/v5/stdlib"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
)

type demoUser struct {
	Name     string
	Email    string
	Password string
	Role     string
}

var demoUsers = []demoUser{
	{Name: "Demo Admin", Email: "admin@omkan.demo", Password: "Admin@12345678", Role: "super_admin"},
	{Name: "Demo Seller", Email: "seller@omkan.demo", Password: "Seller@12345678", Role: "seller"},
	{Name: "Demo Rider", Email: "rider@omkan.demo", Password: "Rider@12345678", Role: "rider"},
	{Name: "Demo Customer", Email: "customer@omkan.demo", Password: "Customer@12345678", Role: "customer"},
}

func main() {
	log := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		log.Error("DATABASE_URL is required")
		os.Exit(1)
	}

	db, err := sql.Open("pgx", dsn)
	if err != nil {
		log.Error("database configuration invalid", "error", err)
		os.Exit(1)
	}
	defer db.Close()

	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	tx, err := db.BeginTx(ctx, &sql.TxOptions{Isolation: sql.LevelSerializable})
	if err != nil {
		log.Error("transaction start failed", "error", err)
		os.Exit(1)
	}
	defer tx.Rollback()

	for _, u := range demoUsers {
		if err := seedUser(ctx, tx, log, u); err != nil {
			log.Error("seed failed", "email", u.Email, "error", err)
			os.Exit(1)
		}
	}

	if err := tx.Commit(); err != nil {
		log.Error("commit failed", "error", err)
		os.Exit(1)
	}
	log.Info("demo users seeded successfully")
	fmt.Println("\n--- Demo Credentials ---")
	fmt.Println("Admin:    admin@omkan.demo    / Admin@12345678     → /login/admin")
	fmt.Println("Seller:   seller@omkan.demo   / Seller@12345678   → /login/seller")
	fmt.Println("Rider:    rider@omkan.demo    / Rider@12345678    → /login/rider")
	fmt.Println("Customer: customer@omkan.demo / Customer@12345678 → /login")
}

func seedUser(ctx context.Context, tx *sql.Tx, log *slog.Logger, u demoUser) error {
	var exists bool
	if err := tx.QueryRowContext(ctx,
		`SELECT EXISTS(SELECT 1 FROM identity.users WHERE lower(email)=$1 AND deleted_at IS NULL)`,
		u.Email).Scan(&exists); err != nil {
		return fmt.Errorf("check user: %w", err)
	}
	if exists {
		log.Info("user already exists, skipping", "email", u.Email)
		return nil
	}

	hash, err := identity.HashPassword(u.Password)
	if err != nil {
		return fmt.Errorf("hash password: %w", err)
	}

	var userID string
	if err := tx.QueryRowContext(ctx,
		`INSERT INTO identity.users (name, email, password_hash, status)
		 VALUES ($1, $2, $3, 'active') RETURNING id::text`,
		u.Name, u.Email, hash).Scan(&userID); err != nil {
		return fmt.Errorf("insert user: %w", err)
	}

	if _, err := tx.ExecContext(ctx,
		`INSERT INTO identity.user_roles (user_id, role_id)
		 SELECT $1::uuid, id FROM identity.roles WHERE code=$2`,
		userID, u.Role); err != nil {
		return fmt.Errorf("assign role: %w", err)
	}

	switch u.Role {
	case "seller":
		var sellerID string
		if err := tx.QueryRowContext(ctx,
			`INSERT INTO sellers.profiles (user_id, verification_status)
			 VALUES ($1::uuid, 'approved') RETURNING id::text`,
			userID).Scan(&sellerID); err != nil {
			return fmt.Errorf("create seller profile: %w", err)
		}
		if _, err := tx.ExecContext(ctx,
			`INSERT INTO sellers.shops (seller_id, name, slug, status)
			 VALUES ($1::uuid, 'Demo Shop', 'demo-shop', 'active')`,
			sellerID); err != nil {
			return fmt.Errorf("create seller shop: %w", err)
		}
	case "rider":
		if _, err := tx.ExecContext(ctx,
			`INSERT INTO riders.profiles (user_id, status, vehicle_type)
			 VALUES ($1::uuid, 'active', 'motorcycle')`,
			userID); err != nil {
			return fmt.Errorf("create rider profile: %w", err)
		}
	}

	log.Info("user created", "email", u.Email, "role", u.Role, "id", userID)
	return nil
}
