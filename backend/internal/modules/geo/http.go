package geo

import (
	"database/sql"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type Handler struct{ DB *sql.DB }

type Place struct {
	ID   string `json:"id"`
	Name string `json:"name"`
	Code string `json:"code,omitempty"`
}

func (h Handler) Countries(w http.ResponseWriter, req *http.Request) {
	h.list(w, req, "", `FROM geo.countries c WHERE c.is_active`, `c.id::text,c.name,COALESCE(c.code,'')`, `ORDER BY c.name,c.id`)
}

func (h Handler) States(w http.ResponseWriter, req *http.Request) {
	h.list(w, req, chi.URLParam(req, "countryID"), `FROM geo.states s JOIN geo.countries c ON c.id=s.country_id
		WHERE s.is_active AND c.is_active AND c.id=$1::uuid`,
		`s.id::text,s.name,COALESCE(s.code,'')`, `ORDER BY s.name,s.id`)
}

func (h Handler) Cities(w http.ResponseWriter, req *http.Request) {
	h.list(w, req, chi.URLParam(req, "stateID"), `FROM geo.cities ci JOIN geo.states s ON s.id=ci.state_id
		JOIN geo.countries c ON c.id=s.country_id
		WHERE ci.is_active AND s.is_active AND c.is_active AND s.id=$1::uuid`,
		`ci.id::text,ci.name,''`, `ORDER BY ci.name,ci.id`)
}

func (h Handler) Areas(w http.ResponseWriter, req *http.Request) {
	h.list(w, req, chi.URLParam(req, "cityID"), `FROM geo.areas a JOIN geo.cities ci ON ci.id=a.city_id
		JOIN geo.states s ON s.id=ci.state_id JOIN geo.countries c ON c.id=s.country_id
		WHERE a.is_active AND ci.is_active AND s.is_active AND c.is_active AND ci.id=$1::uuid`,
		`a.id::text,a.name,''`, `ORDER BY a.name,a.id`)
}

// All SQL fragments come only from the four fixed handlers above; the parent ID
// is always bound as a parameter and never interpolated into a statement.
func (h Handler) list(w http.ResponseWriter, req *http.Request, parent, from, columns, order string) {
	page, ok := httpx.ParsePage(req)
	if !ok {
		httpx.Error(w, 400, "invalid pagination")
		return
	}
	if parent != "" && !httpx.ValidUUID(parent) {
		httpx.Error(w, 400, "invalid parent id")
		return
	}
	var total int64
	var rows *sql.Rows
	var err error
	if parent == "" {
		err = h.DB.QueryRowContext(req.Context(), `SELECT count(*) `+from).Scan(&total)
		if err == nil {
			rows, err = h.DB.QueryContext(req.Context(), `SELECT `+columns+` `+from+` `+order+` LIMIT $1 OFFSET $2`, page.Limit, page.Offset)
		}
	} else {
		err = h.DB.QueryRowContext(req.Context(), `SELECT count(*) `+from, parent).Scan(&total)
		if err == nil {
			rows, err = h.DB.QueryContext(req.Context(), `SELECT `+columns+` `+from+` `+order+` LIMIT $2 OFFSET $3`, parent, page.Limit, page.Offset)
		}
	}
	if err != nil {
		httpx.Error(w, 503, "locations unavailable")
		return
	}
	defer rows.Close()
	items := []Place{}
	for rows.Next() {
		var item Place
		if err := rows.Scan(&item.ID, &item.Name, &item.Code); err != nil {
			httpx.Error(w, 503, "locations unavailable")
			return
		}
		items = append(items, item)
	}
	if rows.Err() != nil {
		httpx.Error(w, 503, "locations unavailable")
		return
	}
	httpx.List(w, items, total, page)
}
