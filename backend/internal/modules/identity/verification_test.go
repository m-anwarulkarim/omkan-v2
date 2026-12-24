package identity

import "testing"

func TestVerificationCodeValidationAndBinding(t *testing.T) {
	h := VerificationHandler{Secret: []byte("12345678901234567890123456789012")}
	code, err := newCode()
	if err != nil || !validCode(code) {
		t.Fatalf("invalid generated code %q: %v", code, err)
	}
	hash := h.codeHash("one@example.test", "verify_email", code)
	if hash == h.codeHash("two@example.test", "verify_email", code) || hash == h.codeHash("one@example.test", "reset_password", code) {
		t.Fatal("code hash is not bound to address and purpose")
	}
	if validEmail("Name <one@example.test>") || !validEmail("one@example.test") {
		t.Fatal("email validation failed")
	}
}
