package legacy

import (
	"regexp"
	"testing"
)

func TestManifestCoversDocumentedSource(t *testing.T) {
	manifest, err := Load("../../../database/source/manifest.json")
	if err != nil {
		t.Fatal(err)
	}
	identifier := regexp.MustCompile(`^[a-z][a-z0-9_]*$`)
	seen := make(map[string]bool)
	for _, table := range manifest.Tables {
		if !identifier.MatchString(table.Name) || seen[table.Name] {
			t.Fatalf("invalid or duplicate table %q", table.Name)
		}
		seen[table.Name] = true
		names := make(map[string]bool)
		for _, column := range table.Columns {
			if !identifier.MatchString(column.Name) || names[column.Name] {
				t.Fatalf("invalid or duplicate column %s.%s", table.Name, column.Name)
			}
			names[column.Name] = true
		}
	}
	if len(seen) != 160 {
		t.Fatalf("expected 160 tables, got %d", len(seen))
	}
}
