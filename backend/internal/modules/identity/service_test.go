package identity

import (
	"context"
	"database/sql"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	tokens "github.com/kaz2cu/omkan-v2/backend/internal/platform/auth"
)

type memoryRepository struct {
	user    User
	refresh map[string]bool
}

func (m *memoryRepository) ByEmail(_ context.Context, email string) (User, error) {
	if email != m.user.Email {
		return User{}, sql.ErrNoRows
	}
	return m.user, nil
}
func (m *memoryRepository) ByID(_ context.Context, id string) (User, error) {
	if id != m.user.ID {
		return User{}, sql.ErrNoRows
	}
	return m.user, nil
}
func (m *memoryRepository) UpdatePasswordHash(_ context.Context, _, _, hash string) error {
	m.user.PasswordHash = hash
	return nil
}
func (m *memoryRepository) SaveRefresh(_ context.Context, _, hash string, _ time.Time) error {
	if m.refresh == nil {
		m.refresh = map[string]bool{}
	}
	m.refresh[hash] = true
	return nil
}
func (m *memoryRepository) RotateRefresh(_ context.Context, old, next string, _, _ time.Time) (User, error) {
	if !m.refresh[old] {
		return User{}, ErrInvalidSession
	}
	m.refresh[old] = false
	m.refresh[next] = true
	return m.user, nil
}
func (m *memoryRepository) RevokeRefresh(_ context.Context, hash string) error {
	m.refresh[hash] = false
	return nil
}

func testService(t *testing.T) (*Service, *memoryRepository) {
	t.Helper()
	hash, err := HashPassword("strong-test-password-123")
	if err != nil {
		t.Fatal(err)
	}
	signer, err := tokens.New("12345678901234567890123456789012")
	if err != nil {
		t.Fatal(err)
	}
	repo := &memoryRepository{user: User{ID: "4b1473c2-6095-4f91-9e50-78cb4a0f2f8c", Name: "Admin", Email: "admin@example.test", PasswordHash: hash, Status: "active", Roles: []string{"admin"}}}
	return NewService(repo, signer), repo
}

func TestLoginRefreshReplayAndRoleRevocation(t *testing.T) {
	service, repo := testService(t)
	if _, err := service.Login(context.Background(), "admin@example.test", "bad-password"); !errors.Is(err, ErrUnauthorized) {
		t.Fatalf("bad login: %v", err)
	}
	login, err := service.Login(context.Background(), "ADMIN@example.test", "strong-test-password-123")
	if err != nil {
		t.Fatal(err)
	}
	if login.AccessToken == "" || login.RefreshToken == "" || login.User.PasswordHash != "" {
		t.Fatal("unsafe login response")
	}
	renewed, err := service.Refresh(context.Background(), login.RefreshToken)
	if err != nil || renewed.RefreshToken == login.RefreshToken {
		t.Fatalf("refresh failed: %v", err)
	}
	if _, err := service.Refresh(context.Background(), login.RefreshToken); !errors.Is(err, ErrUnauthorized) {
		t.Fatal("replayed refresh accepted")
	}
	repo.user.Roles = []string{"seller"}
	user, err := service.CurrentUser(context.Background(), renewed.AccessToken)
	if err != nil || user.Roles[0] != "seller" {
		t.Fatalf("role change not observed: %v", err)
	}
}

func TestAdminGuardReadsCurrentRole(t *testing.T) {
	service, repo := testService(t)
	login, err := service.Login(context.Background(), repo.user.Email, "strong-test-password-123")
	if err != nil {
		t.Fatal(err)
	}
	protected := RequireRoles(service, "admin")(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusNoContent) }))
	request := func() *httptest.ResponseRecorder {
		req := httptest.NewRequest(http.MethodGet, "/api/v1/admin/overview", nil)
		req.Header.Set("Authorization", "Bearer "+login.AccessToken)
		rec := httptest.NewRecorder()
		protected.ServeHTTP(rec, req)
		return rec
	}
	if got := request().Code; got != http.StatusNoContent {
		t.Fatalf("admin denied: %d", got)
	}
	repo.user.Roles = []string{"seller"}
	if got := request().Code; got != http.StatusForbidden {
		t.Fatalf("revoked role retained access: %d", got)
	}
}

func TestTokenVersionRevokesOldAccess(t *testing.T) {
	service, repo := testService(t)
	session, err := service.Login(context.Background(), repo.user.Email, "strong-test-password-123")
	if err != nil {
		t.Fatal(err)
	}
	repo.user.TokenVersion++
	if _, err := service.CurrentUser(context.Background(), session.AccessToken); !errors.Is(err, ErrUnauthorized) {
		t.Fatalf("old access token still accepted: %v", err)
	}
}
