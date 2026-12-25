package payments

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"

	"github.com/kaz2cu/omkan-v2/backend/internal/platform/providers"
)

type SSLCommerzGateway struct{}

func (g *SSLCommerzGateway) baseURL(cfg map[string]any) string {
	if v, ok := cfg["sandbox"].(bool); ok && v {
		return "https://sandbox.sslcommerz.com"
	}
	return "https://securepay.sslcommerz.com"
}

func (g *SSLCommerzGateway) CreateSession(ctx context.Context, cfg map[string]any, req SessionRequest) (SessionResponse, error) {
	base := g.baseURL(cfg)
	storeID, _ := cfg["store_id"].(string)
	storePasswd, _ := cfg["store_passwd"].(string)

	amountStr := fmt.Sprintf("%.2f", float64(req.AmountMinor)/100)

	form := url.Values{
		"store_id":         {storeID},
		"store_passwd":     {storePasswd},
		"total_amount":     {amountStr},
		"currency":         {strings.ToUpper(req.Currency)},
		"tran_id":          {req.AttemptID},
		"success_url":      {req.SuccessURL},
		"fail_url":         {req.FailURL},
		"cancel_url":       {req.CancelURL},
		"ipn_url":          {req.CallbackURL},
		"cus_name":         {"Customer"},
		"cus_email":        {"customer@omkan.com"},
		"cus_phone":        {"01700000000"},
		"cus_add1":         {"Dhaka"},
		"cus_city":         {"Dhaka"},
		"cus_country":      {"Bangladesh"},
		"shipping_method":  {"NO"},
		"product_name":     {"Order " + req.OrderRef},
		"product_category": {"general"},
		"product_profile":  {"general"},
	}

	httpReq, err := http.NewRequestWithContext(ctx, http.MethodPost, base+"/gwprocess/v4/api.php", strings.NewReader(form.Encode()))
	if err != nil {
		return SessionResponse{}, fmt.Errorf("sslcommerz create request: %w", err)
	}
	httpReq.Header.Set("Content-Type", "application/x-www-form-urlencoded")

	resp, err := providers.SharedClient.Do(httpReq)
	if err != nil {
		return SessionResponse{}, fmt.Errorf("sslcommerz create: %w", err)
	}
	defer resp.Body.Close()
	raw, err := io.ReadAll(io.LimitReader(resp.Body, 1<<20))
	if err != nil {
		return SessionResponse{}, fmt.Errorf("sslcommerz read response: %w", err)
	}

	var sslResp struct {
		Status     string `json:"status"`
		GatewayURL string `json:"GatewayPageURL"`
		SessionKey string `json:"sessionkey"`
		FailReason string `json:"failedreason"`
	}
	if err := json.Unmarshal(raw, &sslResp); err != nil {
		return SessionResponse{}, fmt.Errorf("sslcommerz parse: %w", err)
	}
	if sslResp.Status != "SUCCESS" {
		return SessionResponse{}, fmt.Errorf("sslcommerz: %s", sslResp.FailReason)
	}
	return SessionResponse{
		RedirectURL:       sslResp.GatewayURL,
		ProviderSessionID: sslResp.SessionKey,
	}, nil
}

func (g *SSLCommerzGateway) VerifyCallback(ctx context.Context, cfg map[string]any, rawBody []byte, _ map[string]string) (CallbackEvent, error) {
	values, err := url.ParseQuery(string(rawBody))
	if err != nil {
		return CallbackEvent{}, fmt.Errorf("sslcommerz callback parse: %w", err)
	}

	tranID := values.Get("tran_id")
	valID := values.Get("val_id")
	status := values.Get("status")
	currency := values.Get("currency")

	if status != "VALID" && status != "VALIDATED" {
		return CallbackEvent{
			EventID:           valID,
			EventType:         "payment.failed",
			AttemptID:         tranID,
			ProviderReference: valID,
			Currency:          currency,
			IsSuccess:         false,
		}, nil
	}

	base := g.baseURL(cfg)
	storeID, _ := cfg["store_id"].(string)
	storePasswd, _ := cfg["store_passwd"].(string)

	verifyURL := fmt.Sprintf("%s/validator/api/validationserverAPI.php?val_id=%s&store_id=%s&store_passwd=%s&format=json",
		base, url.QueryEscape(valID), url.QueryEscape(storeID), url.QueryEscape(storePasswd))

	var verifyResp struct {
		Status     string `json:"status"`
		TranID     string `json:"tran_id"`
		ValID      string `json:"val_id"`
		Amount     string `json:"amount"`
		Currency   string `json:"currency"`
		BankTranID string `json:"bank_tran_id"`
	}
	_, err = providers.PostJSON(ctx, verifyURL, nil, nil, &verifyResp)
	if err != nil {
		return CallbackEvent{}, fmt.Errorf("sslcommerz verify: %w", err)
	}

	var amountMinor int64
	if verifyResp.Amount != "" {
		var f float64
		fmt.Sscanf(verifyResp.Amount, "%f", &f)
		amountMinor = int64(f * 100)
	}

	return CallbackEvent{
		EventID:           verifyResp.ValID,
		EventType:         "payment.captured",
		AttemptID:         verifyResp.TranID,
		ProviderReference: verifyResp.BankTranID,
		AmountMinor:       amountMinor,
		Currency:          verifyResp.Currency,
		IsSuccess:         verifyResp.Status == "VALID" || verifyResp.Status == "VALIDATED",
	}, nil
}
