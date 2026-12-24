package auth

import (
	"testing"
	"time"
)

func TestIssueVerifyAndRejectTampering(t *testing.T) {
	service, err := New("12345678901234567890123456789012")
	if err != nil {
		t.Fatal(err)
	}
	raw, err := service.Issue("user-123", "admin", 0, 15*time.Minute)
	if err != nil {
		t.Fatal(err)
	}
	claims, err := service.Verify(raw)
	if err != nil || claims.Subject != "user-123" || claims.Role != "admin" {
		t.Fatalf("unexpected verified claims: %+v %v", claims, err)
	}
	if _, err := service.Verify(raw + "x"); err == nil {
		t.Fatal("tampered token accepted")
	}
}
