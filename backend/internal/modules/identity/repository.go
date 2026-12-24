package identity

import (
	"context"
	"database/sql"
	"errors"
	"time"
)

var ErrInvalidSession = errors.New("invalid session")

type User struct {
	ID           string   `json:"id"`
	Name         string   `json:"name"`
	Email        string   `json:"email"`
	PasswordHash string   `json:"-"`
	Status       string   `json:"status"`
	Roles        []string `json:"roles"`
	TokenVersion int64    `json:"-"`
}

type Repository interface {
	ByEmail(context.Context, string) (User, error)
	ByID(context.Context, string) (User, error)
	UpdatePasswordHash(context.Context, string, string, string) error
	SaveRefresh(context.Context, string, string, time.Time) error
	RotateRefresh(context.Context, string, string, time.Time, time.Time) (User, error)
	RevokeRefresh(context.Context, string) error
}

type SQLRepository struct{ DB *sql.DB }

func (r SQLRepository) ByEmail(ctx context.Context, email string) (User, error) {
	var user User
	err := r.DB.QueryRowContext(ctx, `SELECT id::text, name, COALESCE(email,''), COALESCE(password_hash,''), status, token_version
        FROM identity.users WHERE lower(email)=lower($1) AND deleted_at IS NULL LIMIT 1`, email).
		Scan(&user.ID, &user.Name, &user.Email, &user.PasswordHash, &user.Status, &user.TokenVersion)
	if err != nil {
		return User{}, err
	}
	return r.withRoles(ctx, user)
}

func (r SQLRepository) ByID(ctx context.Context, id string) (User, error) {
	var user User
	err := r.DB.QueryRowContext(ctx, `SELECT id::text, name, COALESCE(email,''), COALESCE(password_hash,''), status, token_version
        FROM identity.users WHERE id=$1::uuid AND deleted_at IS NULL`, id).
		Scan(&user.ID, &user.Name, &user.Email, &user.PasswordHash, &user.Status, &user.TokenVersion)
	if err != nil {
		return User{}, err
	}
	return r.withRoles(ctx, user)
}

func (r SQLRepository) withRoles(ctx context.Context, user User) (User, error) {
	rows, err := r.DB.QueryContext(ctx, `SELECT r.code FROM identity.user_roles ur
        JOIN identity.roles r ON r.id=ur.role_id WHERE ur.user_id=$1::uuid ORDER BY r.code`, user.ID)
	if err != nil {
		return User{}, err
	}
	defer rows.Close()
	user.Roles = []string{}
	for rows.Next() {
		var code string
		if err := rows.Scan(&code); err != nil {
			return User{}, err
		}
		user.Roles = append(user.Roles, code)
	}
	return user, rows.Err()
}

func (r SQLRepository) UpdatePasswordHash(ctx context.Context, userID, oldHash, newHash string) error {
	_, err := r.DB.ExecContext(ctx, `UPDATE identity.users SET password_hash=$1, updated_at=now()
        WHERE id=$2::uuid AND password_hash=$3`, newHash, userID, oldHash)
	return err
}

func (r SQLRepository) SaveRefresh(ctx context.Context, userID, hash string, expires time.Time) error {
	_, err := r.DB.ExecContext(ctx, `INSERT INTO identity.refresh_tokens (user_id,token_hash,family_id,expires_at)
        VALUES ($1::uuid,$2,gen_random_uuid(),$3)`, userID, hash, expires)
	return err
}

func (r SQLRepository) RotateRefresh(ctx context.Context, oldHash, newHash string, now, expires time.Time) (User, error) {
	tx, err := r.DB.BeginTx(ctx, nil)
	if err != nil {
		return User{}, err
	}
	defer tx.Rollback()
	var userID, familyID string
	var validUntil time.Time
	var revokedAt sql.NullTime
	err = tx.QueryRowContext(ctx, `SELECT user_id::text,family_id::text,expires_at,revoked_at
        FROM identity.refresh_tokens WHERE token_hash=$1 FOR UPDATE`, oldHash).
		Scan(&userID, &familyID, &validUntil, &revokedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return User{}, ErrInvalidSession
	}
	if err != nil {
		return User{}, err
	}
	if revokedAt.Valid {
		// Reuse of a rotated token invalidates the whole session family.
		if _, err := tx.ExecContext(ctx, `UPDATE identity.refresh_tokens SET revoked_at=$1
            WHERE family_id=$2::uuid AND revoked_at IS NULL`, now, familyID); err != nil {
			return User{}, err
		}
		if err := tx.Commit(); err != nil {
			return User{}, err
		}
		return User{}, ErrInvalidSession
	}
	if !now.Before(validUntil) {
		return User{}, ErrInvalidSession
	}
	var user User
	err = tx.QueryRowContext(ctx, `SELECT id::text,name,COALESCE(email,''),COALESCE(password_hash,''),status,token_version
		FROM identity.users WHERE id=$1::uuid AND deleted_at IS NULL`, userID).
		Scan(&user.ID, &user.Name, &user.Email, &user.PasswordHash, &user.Status, &user.TokenVersion)
	if errors.Is(err, sql.ErrNoRows) {
		return User{}, ErrInvalidSession
	}
	if err != nil {
		return User{}, err
	}
	if user.Status != "active" {
		return User{}, ErrInvalidSession
	}
	roleRows, err := tx.QueryContext(ctx, `SELECT r.code FROM identity.user_roles ur JOIN identity.roles r ON r.id=ur.role_id
		WHERE ur.user_id=$1::uuid ORDER BY r.code`, userID)
	if err != nil {
		return User{}, err
	}
	user.Roles = []string{}
	for roleRows.Next() {
		var code string
		if err := roleRows.Scan(&code); err != nil {
			roleRows.Close()
			return User{}, err
		}
		user.Roles = append(user.Roles, code)
	}
	if err := roleRows.Err(); err != nil {
		roleRows.Close()
		return User{}, err
	}
	roleRows.Close()
	if len(user.Roles) == 0 {
		return User{}, ErrInvalidSession
	}
	if _, err := tx.ExecContext(ctx, `UPDATE identity.refresh_tokens SET revoked_at=$1,last_used_at=$1 WHERE token_hash=$2`, now, oldHash); err != nil {
		return User{}, err
	}
	if _, err := tx.ExecContext(ctx, `INSERT INTO identity.refresh_tokens (user_id,token_hash,family_id,expires_at)
        VALUES ($1::uuid,$2,$3::uuid,$4)`, userID, newHash, familyID, expires); err != nil {
		return User{}, err
	}
	if err := tx.Commit(); err != nil {
		return User{}, err
	}
	return user, nil
}

func (r SQLRepository) RevokeRefresh(ctx context.Context, hash string) error {
	_, err := r.DB.ExecContext(ctx, `UPDATE identity.refresh_tokens SET revoked_at=now()
        WHERE token_hash=$1 AND revoked_at IS NULL`, hash)
	return err
}
