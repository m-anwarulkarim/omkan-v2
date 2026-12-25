package main

import (
	"context"
	"database/sql"
	"flag"
	"fmt"
	"log/slog"
	"os"
	"os/signal"
	"path/filepath"
	"sort"
	"syscall"
	"time"

	_ "github.com/jackc/pgx/v5/stdlib"
)

func main() {
	transformDir := flag.String("dir", "", "directory containing transform SQL files (default: ../database/transforms)")
	fromStep := flag.Int("from", 1, "start from this step number (e.g. 5 to skip 01-04)")
	onlyStep := flag.Int("only", 0, "run only this step number")
	dryRun := flag.Bool("dry-run", false, "print which scripts would run without executing")
	flag.Parse()

	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))

	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		logger.Error("DATABASE_URL is required")
		os.Exit(1)
	}

	dir := *transformDir
	if dir == "" {
		exe, _ := os.Executable()
		dir = filepath.Join(filepath.Dir(exe), "..", "..", "database", "transforms")
		if _, err := os.Stat(dir); err != nil {
			dir = filepath.Join(".", "database", "transforms")
		}
	}

	scripts, err := discoverScripts(dir)
	if err != nil {
		logger.Error("failed to discover transform scripts", "dir", dir, "error", err)
		os.Exit(1)
	}

	if len(scripts) == 0 {
		logger.Error("no transform scripts found", "dir", dir)
		os.Exit(1)
	}

	var filtered []scriptEntry
	for _, s := range scripts {
		if *onlyStep > 0 && s.step != *onlyStep {
			continue
		}
		if s.step < *fromStep {
			continue
		}
		filtered = append(filtered, s)
	}

	if *dryRun {
		logger.Info("dry run — scripts that would execute:")
		for _, s := range filtered {
			logger.Info("  " + s.name)
		}
		return
	}

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	db, err := sql.Open("pgx", dbURL)
	if err != nil {
		logger.Error("failed to open database", "error", err)
		os.Exit(1)
	}
	defer db.Close()

	if err := db.PingContext(ctx); err != nil {
		logger.Error("failed to connect to database", "error", err)
		os.Exit(1)
	}

	logger.Info("starting legacy transforms", "scripts", len(filtered), "dir", dir)

	for _, s := range filtered {
		if ctx.Err() != nil {
			logger.Error("interrupted", "error", ctx.Err())
			os.Exit(1)
		}
		if err := executeScript(ctx, db, s, logger); err != nil {
			logger.Error("transform failed", "script", s.name, "error", err)
			os.Exit(1)
		}
	}

	logger.Info("all transforms completed successfully")
}

type scriptEntry struct {
	step int
	name string
	path string
}

func discoverScripts(dir string) ([]scriptEntry, error) {
	entries, err := os.ReadDir(dir)
	if err != nil {
		return nil, fmt.Errorf("reading dir %s: %w", dir, err)
	}

	var scripts []scriptEntry
	for _, e := range entries {
		if e.IsDir() || filepath.Ext(e.Name()) != ".sql" {
			continue
		}
		var step int
		if _, err := fmt.Sscanf(e.Name(), "%02d_", &step); err != nil {
			continue
		}
		scripts = append(scripts, scriptEntry{
			step: step,
			name: e.Name(),
			path: filepath.Join(dir, e.Name()),
		})
	}

	sort.Slice(scripts, func(i, j int) bool {
		return scripts[i].step < scripts[j].step
	})

	return scripts, nil
}

func executeScript(ctx context.Context, db *sql.DB, s scriptEntry, logger *slog.Logger) error {
	content, err := os.ReadFile(s.path)
	if err != nil {
		return fmt.Errorf("reading %s: %w", s.name, err)
	}

	logger.Info("executing transform", "script", s.name, "step", s.step)
	start := time.Now()

	_, err = db.ExecContext(ctx, string(content))
	if err != nil {
		return fmt.Errorf("executing %s: %w", s.name, err)
	}

	logger.Info("transform completed", "script", s.name, "duration", time.Since(start).Round(time.Millisecond))
	return nil
}
