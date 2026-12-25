package payments

import "context"

type SessionRequest struct {
	AttemptID   string
	AmountMinor int64
	Currency    string
	OrderRef    string
	CustomerID  string
	CallbackURL string
	SuccessURL  string
	FailURL     string
	CancelURL   string
}

type SessionResponse struct {
	RedirectURL       string
	ProviderSessionID string
}

type CallbackEvent struct {
	EventID           string
	EventType         string
	AttemptID         string
	ProviderReference string
	AmountMinor       int64
	Currency          string
	IsSuccess         bool
}

type PaymentGateway interface {
	CreateSession(ctx context.Context, cfg map[string]any, req SessionRequest) (SessionResponse, error)
	VerifyCallback(ctx context.Context, cfg map[string]any, rawBody []byte, headers map[string]string) (CallbackEvent, error)
}

var gateways = map[string]PaymentGateway{}

func RegisterGateway(provider string, gw PaymentGateway) {
	gateways[provider] = gw
}

func GetGateway(provider string) (PaymentGateway, bool) {
	gw, ok := gateways[provider]
	return gw, ok
}

func init() {
	RegisterGateway("bkash", &BkashGateway{})
	RegisterGateway("nagad", &NagadGateway{})
	RegisterGateway("sslcommerz", &SSLCommerzGateway{})
}
