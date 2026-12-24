package identity

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"database/sql"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"strings"
	"time"

	tokens "github.com/kaz2cu/omkan-v2/backend/internal/platform/auth"
)

var ErrUnauthorized = errors.New("invalid credentials or session")
var ErrInactive = errors.New("account is not active")

var dummyPasswordHash = func() string {
	hash, err := HashPassword("dummy-password-not-used-for-login")
	if err != nil {
		panic(err)
	}
	return hash
}()

const accessLifetime = 15 * time.Minute
const refreshLifetime = 7 * 24 * time.Hour

type Session struct {
	AccessToken  string `json:"access_token"`
	ExpiresIn    int    `json:"expires_in"`
	User         User   `json:"user"`
	RefreshToken string `json:"-"`
}

type Service struct {
	repo   Repository
	tokens *tokens.Tokens
}

func NewService(repo Repository, signer *tokens.Tokens) *Service {
	return &Service{repo: repo, tokens: signer}
}

func (s *Service) Login(ctx context.Context, email, password string) (Session, error) {
	email = strings.TrimSpace(strings.ToLower(email))
	if email == "" || password == "" {
		return Session{}, ErrUnauthorized
	}
	user, err := s.repo.ByEmail(ctx, email)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			// Keep unknown-user work comparable to an Argon2id password check.
			VerifyPassword(dummyPasswordHash, password)
			return Session{}, ErrUnauthorized
		}
		return Session{}, err
	}
	valid, rehash := VerifyPassword(user.PasswordHash, password)
	if !valid {
		return Session{}, ErrUnauthorized
	}
	if user.Status != "active" {
		return Session{}, ErrInactive
	}
	if len(user.Roles) == 0 {
		return Session{}, ErrUnauthorized
	}
	if rehash {
		if nextHash, hashErr := HashPassword(password); hashErr == nil {
			_ = s.repo.UpdatePasswordHash(ctx, user.ID, user.PasswordHash, nextHash)
		}
	}
	return s.createSession(ctx, user, false, "")
}

func (s *Service) Refresh(ctx context.Context, raw string) (Session, error) {
	if raw == "" {
		return Session{}, ErrUnauthorized
	}
	nextRaw, nextHash, err := newRefreshToken()
	if err != nil {
		return Session{}, err
	}
	now := time.Now().UTC()
	user, err := s.repo.RotateRefresh(ctx, hashToken(raw), nextHash, now, now.Add(refreshLifetime))
	if err != nil {
		if errors.Is(err, ErrInvalidSession) {
			return Session{}, ErrUnauthorized
		}
		return Session{}, err
	}
	return s.createSession(ctx, user, true, nextRaw)
}

func (s *Service) Logout(ctx context.Context, raw string) error {
	if raw == "" {
		return nil
	}
	return s.repo.RevokeRefresh(ctx, hashToken(raw))
}

func (s *Service) CurrentUser(ctx context.Context, token string) (User, error) {
	claims, err := s.tokens.Verify(token)
	if err != nil {
		return User{}, ErrUnauthorized
	}
	user, err := s.repo.ByID(ctx, claims.Subject)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		return User{}, err
	}
	if err != nil || user.Status != "active" || len(user.Roles) == 0 || user.TokenVersion != claims.TokenVersion {
		return User{}, ErrUnauthorized
	}
	user.PasswordHash = ""
	return user, nil
}

func (s *Service) createSession(ctx context.Context, user User, rotated bool, rotatedRaw string) (Session, error) {
	role := primaryRole(user.Roles)
	access, err := s.tokens.Issue(user.ID, role, user.TokenVersion, accessLifetime)
	if err != nil {
		return Session{}, err
	}
	raw := rotatedRaw
	if !rotated {
		var hash string
		raw, hash, err = newRefreshToken()
		if err != nil {
			return Session{}, err
		}
		if err := s.repo.SaveRefresh(ctx, user.ID, hash, time.Now().UTC().Add(refreshLifetime)); err != nil {
			return Session{}, err
		}
	}
	user.PasswordHash = ""
	return Session{AccessToken: access, ExpiresIn: int(accessLifetime.Seconds()), User: user, RefreshToken: raw}, nil
}

func primaryRole(roles []string) string {
	for _, wanted := range []string{"super_admin", "admin", "seller", "rider", "customer"} {
		for _, role := range roles {
			if role == wanted {
				return role
			}
		}
	}
	if len(roles) > 0 {
		return roles[0]
	}
	return ""
}

func newRefreshToken() (raw, hash string, err error) {
	bytes := make([]byte, 32)
	if _, err = rand.Read(bytes); err != nil {
		return "", "", err
	}
	raw = base64.RawURLEncoding.EncodeToString(bytes)
	return raw, hashToken(raw), nil
}

func hashToken(raw string) string {
	sum := sha256.Sum256([]byte(raw))
	return hex.EncodeToString(sum[:])
}
