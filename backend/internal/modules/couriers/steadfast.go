package couriers

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
)

const SteadfastURL = "https://portal.packzy.com/api/v1"

var ErrProviderUnconfirmed = errors.New("steadfast did not confirm the request")

type SteadfastClient struct {
	HTTP      *http.Client
	BaseURL   string
	APIKey    string
	SecretKey string
}

type Booking struct {
	Invoice          string `json:"invoice"`
	RecipientName    string `json:"recipient_name"`
	RecipientPhone   string `json:"recipient_phone"`
	RecipientAddress string `json:"recipient_address"`
	CODAmount        string `json:"cod_amount"`
	Note             string `json:"note,omitempty"`
	DeliveryType     int    `json:"delivery_type"`
}

type BookingResult struct {
	ConsignmentID string `json:"consignment_id"`
	TrackingCode  string `json:"tracking_code"`
	Status        string `json:"status"`
}

func NewSteadfastClient(apiKey, secretKey string) SteadfastClient {
	return SteadfastClient{HTTP: &http.Client{Timeout: 20 * time.Second}, BaseURL: SteadfastURL, APIKey: apiKey, SecretKey: secretKey}
}

func (c SteadfastClient) Book(ctx context.Context, booking Booking) (BookingResult, error) {
	body, err := json.Marshal(booking)
	if err != nil {
		return BookingResult{}, err
	}
	response, err := c.do(ctx, http.MethodPost, "/create_order", body)
	if err != nil {
		return BookingResult{}, err
	}
	defer response.Body.Close()
	if response.StatusCode < 200 || response.StatusCode >= 300 {
		return BookingResult{}, ErrProviderUnconfirmed
	}
	var payload struct {
		Status      int `json:"status"`
		Consignment struct {
			ConsignmentID json.RawMessage `json:"consignment_id"`
			TrackingCode  string          `json:"tracking_code"`
			Status        string          `json:"status"`
		} `json:"consignment"`
	}
	if err := json.NewDecoder(io.LimitReader(response.Body, 1<<20)).Decode(&payload); err != nil || payload.Status != 200 {
		return BookingResult{}, ErrProviderUnconfirmed
	}
	id := jsonValueString(payload.Consignment.ConsignmentID)
	if id == "" {
		return BookingResult{}, ErrProviderUnconfirmed
	}
	status := payload.Consignment.Status
	if status == "" {
		status = "pending"
	}
	return BookingResult{ConsignmentID: id, TrackingCode: payload.Consignment.TrackingCode, Status: status}, nil
}

func (c SteadfastClient) Status(ctx context.Context, consignmentID string) (string, error) {
	response, err := c.do(ctx, http.MethodGet, "/status_by_cid/"+url.PathEscape(consignmentID), nil)
	if err != nil {
		return "", err
	}
	defer response.Body.Close()
	if response.StatusCode < 200 || response.StatusCode >= 300 {
		return "", ErrProviderUnconfirmed
	}
	var payload struct {
		Status         int    `json:"status"`
		DeliveryStatus string `json:"delivery_status"`
	}
	if err := json.NewDecoder(io.LimitReader(response.Body, 1<<20)).Decode(&payload); err != nil || payload.Status != 200 || payload.DeliveryStatus == "" {
		return "", ErrProviderUnconfirmed
	}
	return payload.DeliveryStatus, nil
}

func (c SteadfastClient) TrackingByInvoice(ctx context.Context, invoice string) (BookingResult, error) {
	response, err := c.do(ctx, http.MethodGet, "/trackings_by_invoice/"+url.PathEscape(invoice), nil)
	if err != nil {
		return BookingResult{}, err
	}
	defer response.Body.Close()
	if response.StatusCode < 200 || response.StatusCode >= 300 {
		return BookingResult{}, ErrProviderUnconfirmed
	}
	var payload struct {
		Status   int `json:"status"`
		Tracking []struct {
			ConsignmentID json.RawMessage `json:"consignment_id"`
			TrackingCode  string          `json:"tracking_code"`
		} `json:"tracking"`
	}
	if err := json.NewDecoder(io.LimitReader(response.Body, 1<<20)).Decode(&payload); err != nil || len(payload.Tracking) == 0 {
		return BookingResult{}, ErrProviderUnconfirmed
	}
	id := jsonValueString(payload.Tracking[0].ConsignmentID)
	if id == "" {
		return BookingResult{}, ErrProviderUnconfirmed
	}
	return BookingResult{ConsignmentID: id, TrackingCode: payload.Tracking[0].TrackingCode, Status: "pending"}, nil
}

func (c SteadfastClient) do(ctx context.Context, method, path string, body []byte) (*http.Response, error) {
	if c.APIKey == "" || c.SecretKey == "" {
		return nil, errors.New("steadfast credentials unavailable")
	}
	base := c.BaseURL
	if base == "" {
		base = SteadfastURL
	}
	client := c.HTTP
	if client == nil {
		client = &http.Client{Timeout: 20 * time.Second}
	}
	req, err := http.NewRequestWithContext(ctx, method, strings.TrimRight(base, "/")+path, bytes.NewReader(body))
	if err != nil {
		return nil, err
	}
	req.Header.Set("Api-Key", c.APIKey)
	req.Header.Set("Secret-Key", c.SecretKey)
	req.Header.Set("Accept", "application/json")
	req.Header.Set("Content-Type", "application/json")
	return client.Do(req) // Booking calls are deliberately never retried.
}

func jsonValueString(raw json.RawMessage) string {
	var text string
	if json.Unmarshal(raw, &text) == nil {
		return text
	}
	var number json.Number
	if json.Unmarshal(raw, &number) == nil {
		return number.String()
	}
	return ""
}
