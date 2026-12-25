package payments

import (
	"context"
	"crypto"
	"crypto/rand"
	"crypto/rsa"
	"crypto/sha256"
	"crypto/x509"
	"encoding/base64"
	"encoding/json"
	"encoding/pem"
	"fmt"
	"time"

	"github.com/kaz2cu/omkan-v2/backend/internal/platform/providers"
)

type NagadGateway struct{}

func (g *NagadGateway) baseURL(cfg map[string]any) string {
	if v, ok := cfg["sandbox"].(bool); ok && v {
		return "http://sandbox.mynagad.com:10080/remote-payment-gateway-1.0/api/dfs"
	}
	return "https://api.mynagad.com/api/dfs"
}

func (g *NagadGateway) merchantID(cfg map[string]any) string {
	v, _ := cfg["merchant_id"].(string)
	return v
}

func signWithPrivateKey(data string, privateKeyPEM string) (string, error) {
	block, _ := pem.Decode([]byte(privateKeyPEM))
	if block == nil {
		return "", fmt.Errorf("nagad: invalid private key PEM")
	}
	key, err := x509.ParsePKCS8PrivateKey(block.Bytes)
	if err != nil {
		pk, err2 := x509.ParsePKCS1PrivateKey(block.Bytes)
		if err2 != nil {
			return "", fmt.Errorf("nagad: parse private key: %w", err)
		}
		key = pk
		_ = err2
	}
	rsaKey, ok := key.(*rsa.PrivateKey)
	if !ok {
		return "", fmt.Errorf("nagad: key is not RSA")
	}
	hashed := sha256.Sum256([]byte(data))
	sig, err := rsa.SignPKCS1v15(rand.Reader, rsaKey, crypto.SHA256, hashed[:])
	if err != nil {
		return "", fmt.Errorf("nagad: sign: %w", err)
	}
	return base64.StdEncoding.EncodeToString(sig), nil
}

func decryptWithPrivateKey(ciphertext string, privateKeyPEM string) ([]byte, error) {
	block, _ := pem.Decode([]byte(privateKeyPEM))
	if block == nil {
		return nil, fmt.Errorf("nagad: invalid private key PEM")
	}
	key, err := x509.ParsePKCS8PrivateKey(block.Bytes)
	if err != nil {
		pk, err2 := x509.ParsePKCS1PrivateKey(block.Bytes)
		if err2 != nil {
			return nil, fmt.Errorf("nagad: parse private key: %w", err2)
		}
		key = pk
	}
	rsaKey, ok := key.(*rsa.PrivateKey)
	if !ok {
		return nil, fmt.Errorf("nagad: key is not RSA")
	}
	ct, err := base64.StdEncoding.DecodeString(ciphertext)
	if err != nil {
		return nil, fmt.Errorf("nagad: decode ciphertext: %w", err)
	}
	return rsa.DecryptPKCS1v15(rand.Reader, rsaKey, ct)
}

func (g *NagadGateway) CreateSession(ctx context.Context, cfg map[string]any, req SessionRequest) (SessionResponse, error) {
	base := g.baseURL(cfg)
	merchantID := g.merchantID(cfg)
	privKey, _ := cfg["merchant_private_key"].(string)

	now := time.Now()
	dateTime := now.Format("20060102150405")
	challenge := fmt.Sprintf("%s%d", req.AttemptID, now.UnixMilli())

	sensitiveData := map[string]string{
		"merchantId": merchantID,
		"datetime":   dateTime,
		"orderId":    req.AttemptID,
		"challenge":  challenge,
	}
	sensitiveJSON, _ := json.Marshal(sensitiveData)
	signature, err := signWithPrivateKey(string(sensitiveJSON), privKey)
	if err != nil {
		return SessionResponse{}, err
	}

	initURL := fmt.Sprintf("%s/check-out/initialize/%s/%s", base, merchantID, req.AttemptID)
	initPayload := map[string]string{
		"accountNumber": merchantID,
		"dateTime":      dateTime,
		"sensitiveData": base64.StdEncoding.EncodeToString(sensitiveJSON),
		"signature":     signature,
	}
	var initResp struct {
		SensitiveData string `json:"sensitiveData"`
		Signature     string `json:"signature"`
		Challenge     string `json:"challenge"`
	}
	_, err = providers.PostJSON(ctx, initURL, nil, initPayload, &initResp)
	if err != nil {
		return SessionResponse{}, fmt.Errorf("nagad initialize: %w", err)
	}

	decrypted, err := decryptWithPrivateKey(initResp.SensitiveData, privKey)
	if err != nil {
		return SessionResponse{}, fmt.Errorf("nagad decrypt init response: %w", err)
	}
	var initData struct {
		PaymentReferenceID string `json:"paymentReferenceId"`
		Challenge          string `json:"challenge"`
	}
	if err := json.Unmarshal(decrypted, &initData); err != nil {
		return SessionResponse{}, fmt.Errorf("nagad parse init data: %w", err)
	}

	amountStr := fmt.Sprintf("%.2f", float64(req.AmountMinor)/100)
	completeSensitive := map[string]string{
		"merchantId":   merchantID,
		"orderId":      req.AttemptID,
		"amount":       amountStr,
		"currencyCode": "050",
		"challenge":    initData.Challenge,
		"callbackURL":  req.CallbackURL,
	}
	completeJSON, _ := json.Marshal(completeSensitive)
	completeSig, err := signWithPrivateKey(string(completeJSON), privKey)
	if err != nil {
		return SessionResponse{}, err
	}

	completeURL := fmt.Sprintf("%s/check-out/complete/%s", base, initData.PaymentReferenceID)
	completePayload := map[string]string{
		"sensitiveData":       base64.StdEncoding.EncodeToString(completeJSON),
		"signature":           completeSig,
		"merchantCallbackURL": req.CallbackURL,
	}
	var completeResp struct {
		Status      string `json:"status"`
		CallBackURL string `json:"callBackUrl"`
	}
	_, err = providers.PostJSON(ctx, completeURL, nil, completePayload, &completeResp)
	if err != nil {
		return SessionResponse{}, fmt.Errorf("nagad complete: %w", err)
	}
	if completeResp.CallBackURL == "" {
		return SessionResponse{}, fmt.Errorf("nagad complete: status %s", completeResp.Status)
	}
	return SessionResponse{
		RedirectURL:       completeResp.CallBackURL,
		ProviderSessionID: initData.PaymentReferenceID,
	}, nil
}

func (g *NagadGateway) VerifyCallback(_ context.Context, _ map[string]any, rawBody []byte, _ map[string]string) (CallbackEvent, error) {
	var cb struct {
		MerchantID         string `json:"merchant_id"`
		OrderID            string `json:"order_id"`
		PaymentRefID       string `json:"payment_ref_id"`
		Amount             string `json:"amount"`
		Status             string `json:"status"`
		StatusCode         string `json:"status_code"`
		IssuerPaymentRefNo string `json:"issuer_payment_ref_no"`
	}
	if err := json.Unmarshal(rawBody, &cb); err != nil {
		return CallbackEvent{}, fmt.Errorf("nagad callback parse: %w", err)
	}

	var amountMinor int64
	if cb.Amount != "" {
		var f float64
		fmt.Sscanf(cb.Amount, "%f", &f)
		amountMinor = int64(f * 100)
	}

	return CallbackEvent{
		EventID:           cb.PaymentRefID,
		EventType:         "payment.captured",
		AttemptID:         cb.OrderID,
		ProviderReference: cb.IssuerPaymentRefNo,
		AmountMinor:       amountMinor,
		Currency:          "BDT",
		IsSuccess:         cb.Status == "Success",
	}, nil
}
