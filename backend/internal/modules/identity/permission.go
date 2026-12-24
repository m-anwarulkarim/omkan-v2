package identity

import (
	"database/sql"
	"net/http"

	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

func RequirePermission(db *sql.DB, permission string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
			user, ok := UserFromContext(req.Context())
			if !ok {
				httpx.Error(w, 401, "unauthorized")
				return
			}
			for _, role := range user.Roles {
				if role == "super_admin" {
					next.ServeHTTP(w, req)
					return
				}
			}
			var allowed bool
			err := db.QueryRowContext(req.Context(), `SELECT EXISTS(
            SELECT 1 FROM identity.user_permissions up JOIN identity.permissions p ON p.id=up.permission_id
            WHERE up.user_id=$1::uuid AND p.code=$2
            UNION ALL
            SELECT 1 FROM identity.user_roles ur JOIN identity.role_permissions rp ON rp.role_id=ur.role_id
            JOIN identity.permissions p ON p.id=rp.permission_id
            WHERE ur.user_id=$1::uuid AND p.code=$2)`, user.ID, permission).Scan(&allowed)
			if err != nil {
				httpx.Error(w, 503, "authorization unavailable")
				return
			}
			if !allowed {
				httpx.Error(w, 403, "forbidden")
				return
			}
			next.ServeHTTP(w, req)
		})
	}
}
