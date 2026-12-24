package mail

import (
	"context"
	"crypto/tls"
	"errors"
	"fmt"
	"io"
	"net"
	"net/mail"
	"net/smtp"
	"strconv"
	"strings"
	"time"
)

type Sender interface {
	SendCode(context.Context, string, string, string) error
}

type SMTP struct {
	Host     string
	Port     int
	Username string
	Password string
	From     string
}

func (s SMTP) SendCode(ctx context.Context, recipient, code, purpose string) error {
	if s.Host == "" || s.Port < 1 || s.Username == "" || s.Password == "" || s.From == "" {
		return errors.New("SMTP not configured")
	}
	from, err := mail.ParseAddress(s.From)
	if err != nil || from.Address != s.From {
		return errors.New("invalid SMTP sender")
	}
	to, err := mail.ParseAddress(recipient)
	if err != nil || to.Address != recipient {
		return errors.New("invalid recipient")
	}
	subject := "Verify your OMKAN account"
	if purpose == "reset_password" {
		subject = "Reset your OMKAN password"
	}
	if purpose != "verify_email" && purpose != "reset_password" {
		return errors.New("unsupported message purpose")
	}
	message := fmt.Sprintf("From: %s\r\nTo: %s\r\nSubject: %s\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\nYour one-time code is %s. It expires in 10 minutes.\r\n", s.From, recipient, subject, code)
	address := net.JoinHostPort(s.Host, strconv.Itoa(s.Port))
	dialer := net.Dialer{Timeout: 10 * time.Second}
	deadline := time.Now().Add(15 * time.Second)
	if ctxDeadline, ok := ctx.Deadline(); ok && ctxDeadline.Before(deadline) {
		deadline = ctxDeadline
	}
	var conn net.Conn
	if s.Port == 465 {
		conn, err = tls.DialWithDialer(&dialer, "tcp", address, &tls.Config{ServerName: s.Host, MinVersion: tls.VersionTLS12})
	} else {
		conn, err = dialer.DialContext(ctx, "tcp", address)
	}
	if err != nil {
		return err
	}
	defer conn.Close()
	_ = conn.SetDeadline(deadline)
	client, err := smtp.NewClient(conn, s.Host)
	if err != nil {
		return err
	}
	defer client.Close()
	if s.Port != 465 {
		if ok, _ := client.Extension("STARTTLS"); !ok {
			return errors.New("SMTP server does not support STARTTLS")
		}
		if err := client.StartTLS(&tls.Config{ServerName: s.Host, MinVersion: tls.VersionTLS12}); err != nil {
			return err
		}
	}
	if err := client.Auth(smtp.PlainAuth("", s.Username, s.Password, s.Host)); err != nil {
		return err
	}
	if err := client.Mail(s.From); err != nil {
		return err
	}
	if err := client.Rcpt(recipient); err != nil {
		return err
	}
	writer, err := client.Data()
	if err != nil {
		return err
	}
	if _, err = io.Copy(writer, strings.NewReader(message)); err != nil {
		_ = writer.Close()
		return err
	}
	if err = writer.Close(); err != nil {
		return err
	}
	return client.Quit()
}
