package identity

import (
	"context"
	"database/sql"
	"errors"
	"net/http"
	"strings"
)

type userContextKey struct{}

func UserFromContext(ctx context.Context) (User, bool) {
	user, ok := ctx.Value(userContextKey{}).(User)
	return user, ok
}

// RequireRoles re-reads current account status and role grants. The JWT role
// claim is advisory; it cannot retain a revoked privilege until expiry.
func RequireRoles(service *Service, allowed ...string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
			header := req.Header.Get("Authorization")
			if !strings.HasPrefix(header, "Bearer ") {
				writeError(w, http.StatusUnauthorized, "unauthorized")
				return
			}
			user, err := service.CurrentUser(req.Context(), strings.TrimPrefix(header, "Bearer "))
			if err != nil {
				if errors.Is(err, ErrUnauthorized) || errors.Is(err, sql.ErrNoRows) {
					writeError(w, http.StatusUnauthorized, "unauthorized")
				} else {
					writeError(w, http.StatusServiceUnavailable, "authorization unavailable")
				}
				return
			}
			if len(allowed) > 0 {
				permitted := false
				for _, role := range user.Roles {
					for _, required := range allowed {
						if role == required {
							permitted = true
							break
						}
					}
				}
				if !permitted {
					writeError(w, http.StatusForbidden, "forbidden")
					return
				}
			}
			next.ServeHTTP(w, req.WithContext(context.WithValue(req.Context(), userContextKey{}, user)))
		})
	}
}
