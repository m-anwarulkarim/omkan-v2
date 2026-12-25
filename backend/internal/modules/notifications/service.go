package notifications

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"strings"
)

type Notify struct {
	RecipientID  string
	TypeCode     string
	Title        string
	Body         string
	Payload      map[string]any
	SourceEventID string
}

func Send(ctx context.Context, db *sql.DB, n Notify) (string, error) {
	payloadBytes, _ := json.Marshal(n.Payload)
	if len(payloadBytes) == 0 {
		payloadBytes = []byte("{}")
	}

	title := n.Title
	body := n.Body
	if n.TypeCode != "" {
		var tmplSubject, tmplBody sql.NullString
		err := db.QueryRowContext(ctx,
			`SELECT t.subject, t.body
			 FROM notifications.templates t
			 JOIN notifications.types nt ON nt.id=t.type_id
			 WHERE nt.code=$1 AND t.channel='in_app' AND t.is_active=true
			 LIMIT 1`, n.TypeCode).Scan(&tmplSubject, &tmplBody)
		if err == nil {
			if tmplSubject.Valid && title == "" {
				title = renderTemplate(tmplSubject.String, n.Payload)
			}
			if tmplBody.Valid && body == "" {
				body = renderTemplate(tmplBody.String, n.Payload)
			}
		}
	}
	if body == "" {
		return "", fmt.Errorf("notification body is empty")
	}

	var sourceEventID *string
	if n.SourceEventID != "" {
		sourceEventID = &n.SourceEventID
	}

	var msgID string
	err := db.QueryRowContext(ctx,
		`INSERT INTO notifications.messages (recipient_id, title, body, payload, source_event_id)
		 VALUES($1::uuid, $2, $3, $4::jsonb, $5::uuid) RETURNING id::text`,
		n.RecipientID, nilIfEmpty(title), body, string(payloadBytes), sourceEventID).Scan(&msgID)
	if err != nil {
		return "", fmt.Errorf("insert notification: %w", err)
	}
	return msgID, nil
}

func renderTemplate(tmpl string, vars map[string]any) string {
	result := tmpl
	for k, v := range vars {
		result = strings.ReplaceAll(result, "{{"+k+"}}", fmt.Sprintf("%v", v))
	}
	return result
}

func nilIfEmpty(s string) *string {
	if s == "" {
		return nil
	}
	return &s
}
