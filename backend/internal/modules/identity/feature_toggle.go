package identity

import (
	"database/sql"
	"net/http"

	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

// RequireModuleEnabled checks system_settings for modules.<name>.enabled and
// returns 403 Module disabled if explicitly turned off.
func RequireModuleEnabled(db *sql.DB, settingKey string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
			if db == nil {
				next.ServeHTTP(w, req)
				return
			}
			var val string
			err := db.QueryRowContext(req.Context(), `SELECT value #>> '{}' FROM system_settings WHERE key=$1`, settingKey).Scan(&val)
			if err == nil && (val == "false" || val == "0") {
				httpx.Error(w, 403, "module disabled")
				return
			}
			next.ServeHTTP(w, req)
		})
	}
}
