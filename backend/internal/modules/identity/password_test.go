package identity

import (
	"testing"

	"golang.org/x/crypto/bcrypt"
)

func TestPasswordHashAndLegacyVerification(t *testing.T) {
	hash, err := HashPassword("a-strong-password-123")
	if err != nil {
		t.Fatal(err)
	}
	if ok, rehash := VerifyPassword(hash, "a-strong-password-123"); !ok || rehash {
		t.Fatal("Argon2id verification failed")
	}
	if ok, _ := VerifyPassword(hash, "wrong-password"); ok {
		t.Fatal("incorrect password accepted")
	}
	legacy, err := bcrypt.GenerateFromPassword([]byte("legacy-password-123"), bcrypt.DefaultCost)
	if err != nil {
		t.Fatal(err)
	}
	if ok, rehash := VerifyPassword(string(legacy), "legacy-password-123"); !ok || !rehash {
		t.Fatal("legacy bcrypt verification failed")
	}
}
