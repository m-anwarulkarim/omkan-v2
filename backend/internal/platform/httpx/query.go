package httpx

import (
	"net/http"
	"regexp"
	"strconv"
	"strings"
)

var uuidPattern = regexp.MustCompile(`^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$`)

func ValidUUID(id string) bool { return uuidPattern.MatchString(id) }

func ValidIdempotencyKey(key string) bool {
	if len(key) < 16 || len(key) > 128 {
		return false
	}
	for _, r := range key {
		if (r >= 'a' && r <= 'z') || (r >= 'A' && r <= 'Z') || (r >= '0' && r <= '9') || r == '-' || r == '_' || r == '.' || r == ':' {
			continue
		}
		return false
	}
	return true
}

type Page struct {
	Number int `json:"page"`
	Limit  int `json:"limit"`
	Offset int `json:"-"`
}

func ParsePage(req *http.Request) (Page, bool) {
	page, err := strconv.Atoi(req.URL.Query().Get("page"))
	if req.URL.Query().Get("page") == "" {
		page, err = 1, nil
	}
	if err != nil || page < 1 || page > 100000 {
		return Page{}, false
	}
	limit, err := strconv.Atoi(req.URL.Query().Get("limit"))
	if req.URL.Query().Get("limit") == "" {
		limit, err = 20, nil
	}
	if err != nil || limit < 1 || limit > 100 {
		return Page{}, false
	}
	return Page{Number: page, Limit: limit, Offset: (page - 1) * limit}, true
}

func List(w http.ResponseWriter, items any, total int64, page Page) {
	Write(w, http.StatusOK, map[string]any{"success": true, "data": items, "meta": map[string]any{"page": page.Number, "limit": page.Limit, "total": total}})
}

// SearchTerm escapes LIKE wildcards so the query treats user input as text.
func SearchTerm(raw string) string {
	raw = strings.TrimSpace(raw)
	if len(raw) > 100 {
		raw = raw[:100]
	}
	raw = strings.ReplaceAll(raw, `\`, `\\`)
	raw = strings.ReplaceAll(raw, `%`, `\%`)
	raw = strings.ReplaceAll(raw, `_`, `\_`)
	return raw
}
