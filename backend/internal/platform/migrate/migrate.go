package migrate

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strings"

	"github.com/jackc/pgx/v5"
)

// Run applies checked-in SQL files in order. Simple protocol is required because
// a migration file can contain multiple statements inside one transaction.
func Run(ctx context.Context, dsn, migrationDir string) error {
	config, err := pgx.ParseConfig(dsn)
	if err != nil {
		return err
	}
	config.DefaultQueryExecMode = pgx.QueryExecModeSimpleProtocol
	conn, err := pgx.ConnectConfig(ctx, config)
	if err != nil {
		return err
	}
	defer conn.Close(context.Background())
	if _, err := conn.Exec(ctx, "SELECT pg_advisory_lock(72651231)"); err != nil {
		return err
	}
	defer conn.Exec(context.Background(), "SELECT pg_advisory_unlock(72651231)")
	if _, err := conn.Exec(ctx, `CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())`); err != nil {
		return err
	}
	files, err := os.ReadDir(migrationDir)
	if err != nil {
		return err
	}
	entries := make([]string, 0, len(files))
	for _, file := range files {
		if !file.IsDir() && strings.HasSuffix(file.Name(), ".up.sql") {
			entries = append(entries, file.Name())
		}
	}
	if len(entries) == 0 {
		return errors.New("no database migrations found")
	}
	sort.Strings(entries)
	for _, name := range entries {
		body, err := os.ReadFile(filepath.Join(migrationDir, name))
		if err != nil {
			return err
		}
		fingerprint := sha256.Sum256(body)
		checksum := hex.EncodeToString(fingerprint[:])
		base := name
		var current string
		err = conn.QueryRow(ctx, "SELECT checksum FROM schema_migrations WHERE name=$1", base).Scan(&current)
		if err == nil {
			if current != checksum {
				return fmt.Errorf("migration %s changed after application", base)
			}
			continue
		}
		if !errors.Is(err, pgx.ErrNoRows) {
			return err
		}
		tx, err := conn.Begin(ctx)
		if err != nil {
			return err
		}
		if _, err = tx.Exec(ctx, string(body)); err == nil {
			_, err = tx.Exec(ctx, "INSERT INTO schema_migrations (name, checksum) VALUES ($1, $2)", base, checksum)
		}
		if err != nil {
			_ = tx.Rollback(ctx)
			return fmt.Errorf("migration %s: %w", base, err)
		}
		if err := tx.Commit(ctx); err != nil {
			return err
		}
	}
	return nil
}
