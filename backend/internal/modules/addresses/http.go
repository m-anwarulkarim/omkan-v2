package addresses

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"regexp"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type Handler struct{ DB *sql.DB }

type Address struct {
	ID                string    `json:"id"`
	RecipientName     string    `json:"recipient_name"`
	Phone             string    `json:"phone"`
	Line1             string    `json:"line1"`
	Line2             string    `json:"line2"`
	CountryID         string    `json:"country_id"`
	StateID           *string   `json:"state_id"`
	CityID            *string   `json:"city_id"`
	AreaID            *string   `json:"area_id"`
	PostalCode        string    `json:"postal_code"`
	IsDefaultShipping bool      `json:"is_default_shipping"`
	IsDefaultBilling  bool      `json:"is_default_billing"`
	CreatedAt         time.Time `json:"created_at"`
}

type Input struct {
	RecipientName     string `json:"recipient_name"`
	Phone             string `json:"phone"`
	Line1             string `json:"line1"`
	Line2             string `json:"line2"`
	CountryID         string `json:"country_id"`
	StateID           string `json:"state_id"`
	CityID            string `json:"city_id"`
	AreaID            string `json:"area_id"`
	PostalCode        string `json:"postal_code"`
	IsDefaultShipping bool   `json:"is_default_shipping"`
	IsDefaultBilling  bool   `json:"is_default_billing"`
}

var phonePattern = regexp.MustCompile(`^\+?[0-9]{7,20}$`)

func (h Handler) List(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	page, ok := httpx.ParsePage(req)
	if !ok {
		httpx.Error(w, 400, "invalid pagination")
		return
	}
	var total int64
	if err := h.DB.QueryRowContext(req.Context(), `SELECT count(*) FROM identity.addresses WHERE user_id=$1::uuid`, user.ID).Scan(&total); err != nil {
		unavailable(w)
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,COALESCE(recipient_name,''),COALESCE(phone,''),line1,
		COALESCE(line2,''),country_id::text,state_id::text,city_id::text,area_id::text,
		COALESCE(postal_code,''),is_default_shipping,is_default_billing,created_at
		FROM identity.addresses WHERE user_id=$1::uuid
		ORDER BY is_default_shipping DESC,created_at DESC,id DESC LIMIT $2 OFFSET $3`, user.ID, page.Limit, page.Offset)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	items := []Address{}
	for rows.Next() {
		item, err := scanAddress(rows)
		if err != nil {
			unavailable(w)
			return
		}
		items = append(items, item)
	}
	if rows.Err() != nil {
		unavailable(w)
		return
	}
	httpx.List(w, items, total, page)
}

func (h Handler) Detail(w http.ResponseWriter, req *http.Request) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid address id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	item, err := scanAddress(h.DB.QueryRowContext(req.Context(), `SELECT id::text,COALESCE(recipient_name,''),COALESCE(phone,''),line1,
		COALESCE(line2,''),country_id::text,state_id::text,city_id::text,area_id::text,
		COALESCE(postal_code,''),is_default_shipping,is_default_billing,created_at
		FROM identity.addresses WHERE id=$1::uuid AND user_id=$2::uuid`, id, user.ID))
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "address not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": item})
}

type scanner interface{ Scan(...any) error }

func scanAddress(row scanner) (Address, error) {
	var a Address
	var country, state, city, area sql.NullString
	err := row.Scan(&a.ID, &a.RecipientName, &a.Phone, &a.Line1, &a.Line2,
		&country, &state, &city, &area, &a.PostalCode, &a.IsDefaultShipping, &a.IsDefaultBilling, &a.CreatedAt)
	if err != nil {
		return Address{}, err
	}
	if country.Valid {
		a.CountryID = country.String
	}
	if state.Valid {
		a.StateID = &state.String
	}
	if city.Valid {
		a.CityID = &city.String
	}
	if area.Valid {
		a.AreaID = &area.String
	}
	return a, nil
}

func (h Handler) Create(w http.ResponseWriter, req *http.Request) {
	h.write(w, req, false)
}

func (h Handler) Replace(w http.ResponseWriter, req *http.Request) {
	h.write(w, req, true)
}

func (h Handler) write(w http.ResponseWriter, req *http.Request, replace bool) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	id := ""
	if replace {
		id = chi.URLParam(req, "id")
		if !httpx.ValidUUID(id) {
			httpx.Error(w, 400, "invalid address id")
			return
		}
	}
	req.Body = http.MaxBytesReader(w, req.Body, 8<<10)
	var input Input
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF {
		httpx.Error(w, 400, "invalid address")
		return
	}
	normalize(&input)
	if !validInput(input) {
		httpx.Error(w, 400, "invalid address fields")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	var locked string
	if err := tx.QueryRowContext(req.Context(), `SELECT id::text FROM identity.users WHERE id=$1::uuid AND status='active' AND deleted_at IS NULL FOR UPDATE`, user.ID).Scan(&locked); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			httpx.Error(w, 403, "account unavailable")
		} else {
			unavailable(w)
		}
		return
	}
	geoOK, err := validGeo(req.Context(), tx, input)
	if err != nil {
		unavailable(w)
		return
	}
	if !geoOK {
		httpx.Error(w, 422, "address location is unavailable or inconsistent")
		return
	}
	if !replace {
		var existing int64
		if err := tx.QueryRowContext(req.Context(), `SELECT count(*) FROM identity.addresses WHERE user_id=$1::uuid`, user.ID).Scan(&existing); err != nil {
			unavailable(w)
			return
		}
		if existing == 0 {
			input.IsDefaultShipping = true
			input.IsDefaultBilling = true
		}
	}
	if input.IsDefaultShipping {
		if _, err := tx.ExecContext(req.Context(), `UPDATE identity.addresses SET is_default_shipping=false,updated_at=now() WHERE user_id=$1::uuid AND is_default_shipping`, user.ID); err != nil {
			unavailable(w)
			return
		}
	}
	if input.IsDefaultBilling {
		if _, err := tx.ExecContext(req.Context(), `UPDATE identity.addresses SET is_default_billing=false,updated_at=now() WHERE user_id=$1::uuid AND is_default_billing`, user.ID); err != nil {
			unavailable(w)
			return
		}
	}
	if replace {
		err = tx.QueryRowContext(req.Context(), `UPDATE identity.addresses SET recipient_name=$1,phone=$2,line1=$3,line2=$4,
			country_id=$5::uuid,state_id=$6::uuid,city_id=$7::uuid,area_id=$8::uuid,postal_code=$9,
			is_default_shipping=$10,is_default_billing=$11,updated_at=now()
			WHERE id=$12::uuid AND user_id=$13::uuid RETURNING id::text`, input.RecipientName, input.Phone, input.Line1,
			input.Line2, input.CountryID, optionalUUID(input.StateID), optionalUUID(input.CityID), optionalUUID(input.AreaID),
			input.PostalCode, input.IsDefaultShipping, input.IsDefaultBilling, id, user.ID).Scan(&id)
	} else {
		err = tx.QueryRowContext(req.Context(), `INSERT INTO identity.addresses
			(user_id,recipient_name,phone,line1,line2,country_id,state_id,city_id,area_id,postal_code,is_default_shipping,is_default_billing)
			VALUES($1::uuid,$2,$3,$4,$5,$6::uuid,$7::uuid,$8::uuid,$9::uuid,$10,$11,$12) RETURNING id::text`,
			user.ID, input.RecipientName, input.Phone, input.Line1, input.Line2, input.CountryID,
			optionalUUID(input.StateID), optionalUUID(input.CityID), optionalUUID(input.AreaID), input.PostalCode,
			input.IsDefaultShipping, input.IsDefaultBilling).Scan(&id)
	}
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "address not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if err := tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	status := 200
	if !replace {
		status = 201
	}
	httpx.Write(w, status, map[string]any{"success": true, "data": map[string]any{"id": id}})
}

func (h Handler) Delete(w http.ResponseWriter, req *http.Request) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid address id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	var locked string
	if err := tx.QueryRowContext(req.Context(), `SELECT id::text FROM identity.users WHERE id=$1::uuid AND status='active' AND deleted_at IS NULL FOR UPDATE`, user.ID).Scan(&locked); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			httpx.Error(w, 403, "account unavailable")
		} else {
			unavailable(w)
		}
		return
	}
	var wasShipping, wasBilling bool
	err = tx.QueryRowContext(req.Context(), `DELETE FROM identity.addresses WHERE id=$1::uuid AND user_id=$2::uuid
		RETURNING is_default_shipping,is_default_billing`, id, user.ID).Scan(&wasShipping, &wasBilling)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "address not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if wasShipping {
		if _, err := tx.ExecContext(req.Context(), `UPDATE identity.addresses SET is_default_shipping=true,updated_at=now()
			WHERE id=(SELECT id FROM identity.addresses WHERE user_id=$1::uuid ORDER BY created_at DESC,id DESC LIMIT 1)`, user.ID); err != nil {
			unavailable(w)
			return
		}
	}
	if wasBilling {
		if _, err := tx.ExecContext(req.Context(), `UPDATE identity.addresses SET is_default_billing=true,updated_at=now()
			WHERE id=(SELECT id FROM identity.addresses WHERE user_id=$1::uuid ORDER BY created_at DESC,id DESC LIMIT 1)`, user.ID); err != nil {
			unavailable(w)
			return
		}
	}
	if err := tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func normalize(input *Input) {
	input.RecipientName = strings.TrimSpace(input.RecipientName)
	input.Phone = strings.TrimSpace(input.Phone)
	input.Line1 = strings.TrimSpace(input.Line1)
	input.Line2 = strings.TrimSpace(input.Line2)
	input.CountryID = strings.TrimSpace(input.CountryID)
	input.StateID = strings.TrimSpace(input.StateID)
	input.CityID = strings.TrimSpace(input.CityID)
	input.AreaID = strings.TrimSpace(input.AreaID)
	input.PostalCode = strings.TrimSpace(input.PostalCode)
}

func validInput(input Input) bool {
	if utf8.RuneCountInString(input.RecipientName) < 2 || utf8.RuneCountInString(input.RecipientName) > 100 ||
		!phonePattern.MatchString(input.Phone) || utf8.RuneCountInString(input.Line1) < 5 ||
		utf8.RuneCountInString(input.Line1) > 300 || utf8.RuneCountInString(input.Line2) > 300 ||
		utf8.RuneCountInString(input.PostalCode) > 30 || !httpx.ValidUUID(input.CountryID) {
		return false
	}
	for _, value := range []string{input.StateID, input.CityID, input.AreaID} {
		if value != "" && !httpx.ValidUUID(value) {
			return false
		}
	}
	return (input.CityID == "" || input.StateID != "") && (input.AreaID == "" || input.CityID != "")
}

func optionalUUID(value string) any {
	if value == "" {
		return nil
	}
	return value
}

func validGeo(ctx context.Context, tx *sql.Tx, input Input) (bool, error) {
	var ok bool
	err := tx.QueryRowContext(ctx, `SELECT EXISTS(SELECT 1 FROM geo.countries c
		LEFT JOIN geo.states s ON s.id=$2::uuid AND s.country_id=c.id AND s.is_active
		LEFT JOIN geo.cities ci ON ci.id=$3::uuid AND ci.state_id=s.id AND ci.is_active
		LEFT JOIN geo.areas a ON a.id=$4::uuid AND a.city_id=ci.id AND a.is_active
		WHERE c.id=$1::uuid AND c.is_active
		AND ($2::uuid IS NULL OR s.id IS NOT NULL)
		AND ($3::uuid IS NULL OR ci.id IS NOT NULL)
		AND ($4::uuid IS NULL OR a.id IS NOT NULL))`,
		input.CountryID, optionalUUID(input.StateID), optionalUUID(input.CityID), optionalUUID(input.AreaID)).Scan(&ok)
	return ok, err
}

func unavailable(w http.ResponseWriter) { httpx.Error(w, 503, "addresses unavailable") }
