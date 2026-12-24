package payments

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"strings"
)

// SupportedProviders lists every payment adapter supported by omkan-v2.
var SupportedProviders = map[string]bool{
	"cod": true, "offline": true, "wallet": true,
	"stripe": true, "paypal": true, "bkash": true, "nagad": true, "rocket": true,
	"uddoktapay": true, "paytm": true, "sslcommerz": true, "aamarpay": true,
	"iyzico": true, "instamojo": true, "razorpay": true, "khalti": true,
	"myfatoorah": true, "cybersource": true, "knet": true, "authorizenet": true,
	"mercadopago": true, "ngenius": true, "payhere": true, "paymob": true,
	"payfast": true, "phonepe": true, "tap": true, "toyyibpay": true,
	"voguepay": true, "flutterwave": true, "paystack": true, "payku": true,
	"proxypay": true,
}

// VerifyHMACSHA256 verifies a provider webhook signature using constant-time comparison.
func VerifyHMACSHA256(secret string, payload []byte, signatureHex string) bool {
	if strings.TrimSpace(secret) == "" || strings.TrimSpace(signatureHex) == "" {
		return false
	}
	sig := strings.TrimPrefix(strings.TrimSpace(signatureHex), "sha256=")
	got, err := hex.DecodeString(sig)
	if err != nil {
		return false
	}
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write(payload)
	return hmac.Equal(mac.Sum(nil), got)
}

// PayloadHash returns the lowercase SHA-256 hex digest of a raw webhook payload.
func PayloadHash(payload []byte) string {
	sum := sha256.Sum256(payload)
	return hex.EncodeToString(sum[:])
}
