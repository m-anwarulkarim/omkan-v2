package main

import (
	"context"
	"flag"
	"log/slog"
	"os"
	"os/signal"
	"syscall"

	"github.com/kaz2cu/omkan-v2/backend/internal/legacy"
)

func main() {
	replace := flag.Bool("replace-staging", false, "replace existing legacy staging rows (never changes MySQL source)")
	onlyTable := flag.String("table", "", "import or validate one documented source table")
	validateOnly := flag.Bool("validate-only", false, "check source columns, indexes and foreign keys without importing rows")
	flag.Parse()
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	options := legacy.ImportOptions{MySQLDSN: os.Getenv("SOURCE_MYSQL_DSN"), PostgreSQLURL: os.Getenv("DATABASE_URL"), ReplaceStaging: *replace, OnlyTable: *onlyTable, ValidateOnly: *validateOnly}
	options.ManifestPath = os.Getenv("SOURCE_MANIFEST_PATH")
	if options.ManifestPath == "" {
		options.ManifestPath = "../database/source/manifest.json"
	}
	if options.MySQLDSN == "" || (!options.ValidateOnly && options.PostgreSQLURL == "") {
		logger.Error("SOURCE_MYSQL_DSN is required; DATABASE_URL is also required unless --validate-only is set")
		os.Exit(1)
	}
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()
	err := legacy.Import(ctx, options, func(result legacy.Result) {
		logger.Info("staged table", "table", result.Table, "rows", result.Rows, "sha256", result.SHA256)
	})
	if err != nil {
		logger.Error("legacy import failed", "error", err)
		os.Exit(1)
	}
	logger.Info("legacy staging complete")
}
