package legacy

import (
	"context"
	"crypto/sha256"
	"database/sql"
	"encoding/binary"
	"encoding/hex"
	"errors"
	"fmt"
	"hash"
	"regexp"
	"strings"
	"unicode/utf8"

	"github.com/go-sql-driver/mysql"
	"github.com/jackc/pgx/v5"
)

type ImportOptions struct {
	MySQLDSN       string
	PostgreSQLURL  string
	ManifestPath   string
	ReplaceStaging bool
	OnlyTable      string
	ValidateOnly   bool
}

type Result struct {
	Table  string
	Rows   int64
	SHA256 string
}

// Import reads a consistent, read-only MySQL snapshot and copies it into the
// isolated legacy schema. It never changes the source database.
func Import(ctx context.Context, options ImportOptions, report func(Result)) error {
	manifest, err := Load(options.ManifestPath)
	if err != nil {
		return err
	}
	identifier := regexp.MustCompile(`^[a-z][a-z0-9_]*$`)
	for _, table := range manifest.Tables {
		if !identifier.MatchString(table.Name) {
			return errors.New("invalid manifest table name")
		}
		for _, column := range table.Columns {
			if !identifier.MatchString(column.Name) {
				return errors.New("invalid manifest column name")
			}
		}
	}
	if options.OnlyTable != "" {
		found := false
		for _, table := range manifest.Tables {
			if table.Name == options.OnlyTable {
				found = true
				break
			}
		}
		if !found {
			return fmt.Errorf("unknown source table %q", options.OnlyTable)
		}
	}
	if !options.ValidateOnly && options.PostgreSQLURL == "" {
		return errors.New("DATABASE_URL is required for import")
	}
	dsn, err := mysql.ParseDSN(options.MySQLDSN)
	if err != nil {
		return errors.New("invalid source MySQL DSN")
	}
	if dsn.ParseTime {
		return errors.New("source MySQL DSN must use parseTime=false to preserve date values")
	}
	if dsn.Params["charset"] != "utf8mb4" {
		return errors.New("source MySQL DSN must set charset=utf8mb4")
	}
	source, err := sql.Open("mysql", options.MySQLDSN)
	if err != nil {
		return err
	}
	defer source.Close()
	source.SetMaxOpenConns(1)
	if err := source.PingContext(ctx); err != nil {
		return fmt.Errorf("source MySQL unavailable: %w", err)
	}
	sourceTx, err := source.BeginTx(ctx, &sql.TxOptions{Isolation: sql.LevelRepeatableRead, ReadOnly: true})
	if err != nil {
		return err
	}
	defer sourceTx.Rollback()
	var schema string
	if err := sourceTx.QueryRowContext(ctx, "SELECT DATABASE()").Scan(&schema); err != nil || schema == "" {
		return errors.New("source MySQL database not selected")
	}
	if err := verifySourceConstraints(ctx, sourceTx, schema, manifest); err != nil {
		return err
	}
	var target *pgx.Conn
	if !options.ValidateOnly {
		target, err = pgx.Connect(ctx, options.PostgreSQLURL)
		if err != nil {
			return fmt.Errorf("target PostgreSQL unavailable: %w", err)
		}
		defer target.Close(ctx)
	}
	for _, table := range manifest.Tables {
		if options.OnlyTable != "" && table.Name != options.OnlyTable {
			continue
		}
		if err := verifySourceTable(ctx, sourceTx, schema, table); err != nil {
			return err
		}
		if options.ValidateOnly {
			continue
		}
		result, err := importTable(ctx, sourceTx, target, schema, table, options.ReplaceStaging)
		if err != nil {
			return fmt.Errorf("%s: %w", table.Name, err)
		}
		if report != nil {
			report(result)
		}
	}
	return sourceTx.Commit()
}

func verifySourceConstraints(ctx context.Context, tx *sql.Tx, schema string, manifest Manifest) error {
	rows, err := tx.QueryContext(ctx, `SELECT TABLE_NAME, INDEX_NAME, NON_UNIQUE, SEQ_IN_INDEX, COLUMN_NAME, SUB_PART, INDEX_TYPE
        FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = ? ORDER BY TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX`, schema)
	if err != nil {
		return err
	}
	type observedIndex struct {
		Index
		columns      []string
		lastPosition int
	}
	observed := make(map[string]*observedIndex)
	for rows.Next() {
		var table, name, column, method string
		var nonUnique, position int
		var prefix sql.NullInt64
		if err := rows.Scan(&table, &name, &nonUnique, &position, &column, &prefix, &method); err != nil {
			rows.Close()
			return err
		}
		key := table + "\x00" + name
		item := observed[key]
		if item == nil {
			kind := "nonunique"
			if nonUnique == 0 {
				kind = "unique"
			}
			if name == "PRIMARY" {
				kind = "primary"
			}
			item = &observedIndex{Index: Index{Table: table, Name: name, Kind: kind, Method: method}}
			observed[key] = item
		}
		if position != item.lastPosition+1 {
			rows.Close()
			return fmt.Errorf("source index order drift: %s.%s", table, name)
		}
		rendered := "`" + column + "`"
		if prefix.Valid {
			rendered += fmt.Sprintf("(%d)", prefix.Int64)
		}
		item.columns = append(item.columns, rendered)
		item.lastPosition = position
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return err
	}
	rows.Close()
	if len(observed) != len(manifest.Indexes) {
		return fmt.Errorf("source index count drift: expected %d, got %d", len(manifest.Indexes), len(observed))
	}
	for _, expected := range manifest.Indexes {
		item := observed[expected.Table+"\x00"+expected.Name]
		if item == nil || item.Kind != expected.Kind || !strings.EqualFold(item.Method, expected.Method) || strings.Join(item.columns, ", ") != expected.Columns {
			return fmt.Errorf("source index drift: %s.%s", expected.Table, expected.Name)
		}
	}
	fks, err := tx.QueryContext(ctx, `SELECT CONSTRAINT_NAME, TABLE_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
        FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = ? AND REFERENCED_TABLE_NAME IS NOT NULL`, schema)
	if err != nil {
		return err
	}
	found := make(map[string]ForeignKey)
	for fks.Next() {
		var item ForeignKey
		if err := fks.Scan(&item.Name, &item.Table, &item.Column, &item.ReferencedTable, &item.ReferencedColumn); err != nil {
			fks.Close()
			return err
		}
		found[item.Name] = item
	}
	if err := fks.Err(); err != nil {
		fks.Close()
		return err
	}
	fks.Close()
	if len(found) != len(manifest.ForeignKeys) {
		return fmt.Errorf("source foreign-key count drift: expected %d, got %d", len(manifest.ForeignKeys), len(found))
	}
	for _, expected := range manifest.ForeignKeys {
		if found[expected.Name] != expected {
			return fmt.Errorf("source foreign-key drift: %s", expected.Name)
		}
	}
	return nil
}

func verifySourceTable(ctx context.Context, tx *sql.Tx, schema string, table Table) error {
	rows, err := tx.QueryContext(ctx, `SELECT COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? ORDER BY ORDINAL_POSITION`, schema, table.Name)
	if err != nil {
		return err
	}
	defer rows.Close()
	index := 0
	for rows.Next() {
		var name, typ, nullable string
		if err := rows.Scan(&name, &typ, &nullable); err != nil {
			return err
		}
		if index >= len(table.Columns) {
			return fmt.Errorf("source schema drift: %s has extra columns", table.Name)
		}
		expected := table.Columns[index]
		if name != expected.Name || !strings.EqualFold(typ, expected.MySQLType) || (nullable == "YES") != expected.Nullable {
			return fmt.Errorf("source schema drift: %s.%s differs from documented inventory", table.Name, expected.Name)
		}
		index++
	}
	if err := rows.Err(); err != nil {
		return err
	}
	if index != len(table.Columns) {
		return fmt.Errorf("source schema drift: %s has %d of %d columns", table.Name, index, len(table.Columns))
	}
	return nil
}

func importTable(ctx context.Context, sourceTx *sql.Tx, target *pgx.Conn, schema string, table Table, replace bool) (Result, error) {
	names := make([]string, len(table.Columns))
	for i, col := range table.Columns {
		names[i] = "`" + col.Name + "`"
	}
	sourceRows, err := sourceTx.QueryContext(ctx, "SELECT "+strings.Join(names, ",")+" FROM `"+table.Name+"`")
	if err != nil {
		return Result{}, err
	}
	defer sourceRows.Close()
	targetTx, err := target.Begin(ctx)
	if err != nil {
		return Result{}, err
	}
	defer targetTx.Rollback(ctx)
	quotedTable := `legacy."` + table.Name + `"`
	var existing int64
	if err := targetTx.QueryRow(ctx, "SELECT count(*) FROM "+quotedTable).Scan(&existing); err != nil {
		return Result{}, err
	}
	if existing > 0 && !replace {
		return Result{}, errors.New("staging table already contains rows; use --replace-staging after review")
	}
	if replace {
		if _, err := targetTx.Exec(ctx, "TRUNCATE TABLE "+quotedTable+" RESTART IDENTITY"); err != nil {
			return Result{}, err
		}
	}
	stream := &copySource{rows: sourceRows, columns: table.Columns, digest: sha256.New()}
	copyColumns := make([]string, len(table.Columns))
	for i, col := range table.Columns {
		copyColumns[i] = col.Name
	}
	copied, err := targetTx.CopyFrom(ctx, pgx.Identifier{"legacy", table.Name}, copyColumns, stream)
	if err != nil {
		return Result{}, err
	}
	if err := stream.Err(); err != nil {
		return Result{}, err
	}
	if copied != stream.count {
		return Result{}, errors.New("copied row count mismatch")
	}
	var staged int64
	if err := targetTx.QueryRow(ctx, "SELECT count(*) FROM "+quotedTable).Scan(&staged); err != nil {
		return Result{}, err
	}
	if copied != staged {
		return Result{}, errors.New("target row count mismatch")
	}
	result := Result{Table: table.Name, Rows: copied, SHA256: hex.EncodeToString(stream.digest.Sum(nil))}
	_, err = targetTx.Exec(ctx, `INSERT INTO legacy.import_results (source_table, source_rows, imported_rows, stream_sha256, source_schema, imported_at)
        VALUES ($1,$2,$3,$4,$5,now()) ON CONFLICT (source_table) DO UPDATE SET source_rows=EXCLUDED.source_rows,
        imported_rows=EXCLUDED.imported_rows, stream_sha256=EXCLUDED.stream_sha256,
        source_schema=EXCLUDED.source_schema, imported_at=now()`, table.Name, copied, staged, result.SHA256, schema)
	if err != nil {
		return Result{}, err
	}
	if err := targetTx.Commit(ctx); err != nil {
		return Result{}, err
	}
	return result, nil
}

type copySource struct {
	rows    *sql.Rows
	columns []Column
	values  []any
	digest  hash.Hash
	count   int64
	err     error
}

func (s *copySource) Next() bool {
	if s.err != nil || !s.rows.Next() {
		return false
	}
	raw := make([]sql.RawBytes, len(s.columns))
	pointers := make([]any, len(raw))
	for i := range raw {
		pointers[i] = &raw[i]
	}
	if s.err = s.rows.Scan(pointers...); s.err != nil {
		return false
	}
	s.values = make([]any, len(raw))
	for i, value := range raw {
		if value == nil {
			s.digest.Write([]byte{0})
			continue
		}
		s.digest.Write([]byte{1})
		var length [8]byte
		binary.BigEndian.PutUint64(length[:], uint64(len(value)))
		s.digest.Write(length[:])
		s.digest.Write(value)
		if s.columns[i].Binary {
			s.values[i] = append([]byte(nil), value...)
			continue
		}
		if !utf8.Valid(value) {
			s.err = fmt.Errorf("invalid UTF-8 in column %s", s.columns[i].Name)
			return false
		}
		s.values[i] = string(value)
	}
	s.count++
	return true
}

func (s *copySource) Values() ([]any, error) { return s.values, s.err }
func (s *copySource) Err() error {
	if s.err != nil {
		return s.err
	}
	return s.rows.Err()
}
