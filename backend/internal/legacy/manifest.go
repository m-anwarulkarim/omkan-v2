package legacy

import (
	"encoding/json"
	"fmt"
	"os"
)

type Column struct {
	Name      string `json:"name"`
	MySQLType string `json:"mysqlType"`
	Nullable  bool   `json:"nullable"`
	Binary    bool   `json:"binary"`
}

type Table struct {
	Name    string   `json:"name"`
	Columns []Column `json:"columns"`
}

type Manifest struct {
	TableCount      int          `json:"tableCount"`
	ColumnCount     int          `json:"columnCount"`
	Tables          []Table      `json:"tables"`
	IndexCount      int          `json:"indexCount"`
	ForeignKeyCount int          `json:"foreignKeyCount"`
	Indexes         []Index      `json:"indexes"`
	ForeignKeys     []ForeignKey `json:"foreignKeys"`
}

type Index struct {
	Table   string `json:"table"`
	Name    string `json:"name"`
	Kind    string `json:"kind"`
	Columns string `json:"columns"`
	Method  string `json:"method"`
}

type ForeignKey struct {
	Table            string `json:"table"`
	Column           string `json:"column"`
	ReferencedTable  string `json:"referencedTable"`
	ReferencedColumn string `json:"referencedColumn"`
	Name             string `json:"name"`
}

func Load(path string) (Manifest, error) {
	body, err := os.ReadFile(path)
	if err != nil {
		return Manifest{}, err
	}
	var result Manifest
	if err := json.Unmarshal(body, &result); err != nil {
		return Manifest{}, err
	}
	count := 0
	for _, table := range result.Tables {
		count += len(table.Columns)
	}
	if len(result.Tables) != 160 || count != 1513 || result.TableCount != 160 || result.ColumnCount != 1513 || len(result.Indexes) != 184 || result.IndexCount != 184 || len(result.ForeignKeys) != 5 || result.ForeignKeyCount != 5 {
		return Manifest{}, fmt.Errorf("legacy inventory count mismatch: %d tables, %d columns", len(result.Tables), count)
	}
	return result, nil
}
