package payments

import (
	"context"
	"encoding/json"
	"fmt"
	"strings"
	"sync"
	"time"

	"github.com/kaz2cu/omkan-v2/backend/internal/platform/providers"
)

type BkashGateway struct {
	mu          sync.Mutex
	cachedToken string
	tokenExpiry time.Time
}

func (g *BkashGateway) baseURL(cfg map[string]any) string {
	if v, ok := cfg["sandbox"].(bool); ok && v {
		return "https://tokenized.sandbox.bka.sh/v1.2.0-beta/tokenized/checkout"
	}
	return "https://tokenized.pay.bka.sh/v1.2.0-beta/tokenized/checkout"
}

func (g *BkashGateway) grantToken(ctx context.Context, cfg map[string]any) (string, error) {
	g.mu.Lock()
	defer g.mu.Unlock()
	if g.cachedToken != "" && time.Now().Before(g.tokenExpiry) {
		return g.cachedToken, nil
	}

	base := g.baseURL(cfg)
	appKey, _ := cfg["app_key"].(string)
	appSecret, _ := cfg["app_secret"].(string)
	username, _ := cfg["username"].(string)
	password, _ := cfg["password"].(string)

	payload := map[string]string{
		"app_key":    appKey,
		"app_secret": appSecret,
	}
	headers := map[string]string{
		"username": username,
		"password": password,
	}
	var resp struct {
		IDToken       string `json:"id_token"`
		TokenType     string `json:"token_type"`
		ExpiresIn     int    `json:"expires_in"`
		StatusCode    string `json:"statusCode"`
		StatusMessage string `json:"statusMessage"`
	}
	_, err := providers.PostJSON(ctx, base+"/token/grant", headers, payload, &resp)
	if err != nil {
		return "", fmt.Errorf("bkash grant token: %w", err)
	}
	if resp.IDToken == "" {
		return "", fmt.Errorf("bkash grant token: %s", resp.StatusMessage)
	}
	g.cachedToken = resp.IDToken
	g.tokenExpiry = time.Now().Add(time.Duration(resp.ExpiresIn-30) * time.Second)
	return g.cachedToken, nil
}

func (g *BkashGateway) CreateSession(ctx context.Context, cfg map[string]any, req SessionRequest) (SessionResponse, error) {
	token, err := g.grantToken(ctx, cfg)
	if err != nil {
		return SessionResponse{}, err
	}
	base := g.baseURL(cfg)
	appKey, _ := cfg["app_key"].(string)
	amountStr := fmt.Sprintf("%.2f", float64(req.AmountMinor)/100)
	payload := map[string]string{
		"mode":                  "0011",
		"payerReference":        req.CustomerID,
		"callbackURL":           req.CallbackURL,
		"amount":                amountStr,
		"currency":              strings.ToUpper(req.Currency),
		"intent":                "sale",
		"merchantInvoiceNumber": req.AttemptID,
	}
	headers := map[string]string{
		"Authorization": token,
		"X-APP-Key":     appKey,
	}
	var resp struct {
		BkashURL      string `json:"bkashURL"`
		PaymentID     string `json:"paymentID"`
		StatusCode    string `json:"statusCode"`
		StatusMessage string `json:"statusMessage"`
	}
	_, err = providers.PostJSON(ctx, base+"/create", headers, payload, &resp)
	if err != nil {
		return SessionResponse{}, fmt.Errorf("bkash create: %w", err)
	}
	if resp.BkashURL == "" {
		return SessionResponse{}, fmt.Errorf("bkash create: %s", resp.StatusMessage)
	}
	return SessionResponse{
		RedirectURL:       resp.BkashURL,
		ProviderSessionID: resp.PaymentID,
	}, nil
}

func (g *BkashGateway) VerifyCallback(ctx context.Context, cfg map[string]any, rawBody []byte, headers map[string]string) (CallbackEvent, error) {
	var cb struct {
		PaymentID string `json:"paymentID"`
		Status    string `json:"status"`
	}
	if err := json.Unmarshal(rawBody, &cb); err != nil {
		return CallbackEvent{}, fmt.Errorf("bkash callback parse: %w", err)
	}
	token, err := g.grantToken(ctx, cfg)
	if err != nil {
		return CallbackEvent{}, err
	}
	base := g.baseURL(cfg)
	appKey, _ := cfg["app_key"].(string)
	execHeaders := map[string]string{
		"Authorization": token,
		"X-APP-Key":     appKey,
	}
	var execResp struct {
		PaymentID             string `json:"paymentID"`
		TrxID                 string `json:"trxID"`
		Amount                string `json:"amount"`
		Currency              string `json:"currency"`
		TransactionStatus     string `json:"transactionStatus"`
		StatusCode            string `json:"statusCode"`
		StatusMessage         string `json:"statusMessage"`
		MerchantInvoiceNumber string `json:"merchantInvoiceNumber"`
	}
	_, err = providers.PostJSON(ctx, base+"/execute", execHeaders, map[string]string{"paymentID": cb.PaymentID}, &execResp)
	if err != nil {
		return CallbackEvent{}, fmt.Errorf("bkash execute: %w", err)
	}

	var amountMinor int64
	if execResp.Amount != "" {
		var f float64
		fmt.Sscanf(execResp.Amount, "%f", &f)
		amountMinor = int64(f * 100)
	}

	return CallbackEvent{
		EventID:           cb.PaymentID,
		EventType:         "payment.captured",
		AttemptID:         execResp.MerchantInvoiceNumber,
		ProviderReference: execResp.TrxID,
		AmountMinor:       amountMinor,
		Currency:          execResp.Currency,
		IsSuccess:         execResp.TransactionStatus == "Completed",
	}, nil
}
