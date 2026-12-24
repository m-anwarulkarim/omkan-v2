package payments

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"testing"
)

func TestVerifyHMACSHA256(t *testing.T) {
	secret := "test-webhook-secret"
	payload := []byte(`{"event_id":"evt_1","amount_minor":5000}`)
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write(payload)
	sig := "sha256=" + hex.EncodeToString(mac.Sum(nil))

	if !VerifyHMACSHA256(secret, payload, sig) {
		t.Fatal("expected valid HMAC signature to verify")
	}
	if VerifyHMACSHA256(secret, payload, "sha256=deadbeef") {
		t.Fatal("expected forged HMAC signature to fail")
	}
	if VerifyHMACSHA256("", payload, sig) {
		t.Fatal("expected empty secret to fail")
	}
}
