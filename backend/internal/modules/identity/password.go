package identity

import (
	"crypto/rand"
	"crypto/subtle"
	"encoding/base64"
	"errors"
	"fmt"
	"strconv"
	"strings"

	"golang.org/x/crypto/argon2"
	"golang.org/x/crypto/bcrypt"
)

const (
	argonTime       uint32 = 2
	argonMemory     uint32 = 64 * 1024
	argonThreads    uint8  = 2
	argonKeyLength  uint32 = 32
	argonSaltLength        = 16
)

func HashPassword(password string) (string, error) {
	if len(password) < 12 || len(password) > 1024 {
		return "", errors.New("password length must be between 12 and 1024 bytes")
	}
	salt := make([]byte, argonSaltLength)
	if _, err := rand.Read(salt); err != nil {
		return "", err
	}
	key := argon2.IDKey([]byte(password), salt, argonTime, argonMemory, argonThreads, argonKeyLength)
	encode := base64.RawStdEncoding.EncodeToString
	return fmt.Sprintf("$argon2id$v=19$m=%d,t=%d,p=%d$%s$%s", argonMemory, argonTime, argonThreads, encode(salt), encode(key)), nil
}

// VerifyPassword accepts new Argon2id hashes and existing Laravel bcrypt hashes.
// The bool indicates that a successful legacy bcrypt login should be rehashed.
func VerifyPassword(encoded, password string) (valid, rehash bool) {
	if strings.HasPrefix(encoded, "$2") {
		valid := bcrypt.CompareHashAndPassword([]byte(encoded), []byte(password)) == nil
		return valid, valid
	}
	parts := strings.Split(encoded, "$")
	if len(parts) != 6 || parts[0] != "" || parts[1] != "argon2id" || parts[2] != "v=19" {
		return false, false
	}
	var memory, iterations uint64
	var threads uint64
	params := strings.Split(parts[3], ",")
	if len(params) != 3 {
		return false, false
	}
	if !strings.HasPrefix(params[0], "m=") || !strings.HasPrefix(params[1], "t=") || !strings.HasPrefix(params[2], "p=") {
		return false, false
	}
	memory, _ = strconv.ParseUint(strings.TrimPrefix(params[0], "m="), 10, 32)
	iterations, _ = strconv.ParseUint(strings.TrimPrefix(params[1], "t="), 10, 32)
	threads, _ = strconv.ParseUint(strings.TrimPrefix(params[2], "p="), 10, 8)
	// Bounds prevent a malicious or corrupted stored hash from exhausting the API.
	if memory < 8*1024 || memory > 256*1024 || iterations < 1 || iterations > 8 || threads < 1 || threads > 8 {
		return false, false
	}
	salt, err := base64.RawStdEncoding.DecodeString(parts[4])
	if err != nil || len(salt) < 8 || len(salt) > 64 {
		return false, false
	}
	expected, err := base64.RawStdEncoding.DecodeString(parts[5])
	if err != nil || len(expected) < 16 || len(expected) > 64 {
		return false, false
	}
	actual := argon2.IDKey([]byte(password), salt, uint32(iterations), uint32(memory), uint8(threads), uint32(len(expected)))
	return subtle.ConstantTimeCompare(actual, expected) == 1, false
}
