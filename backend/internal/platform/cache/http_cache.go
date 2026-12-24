package cache

import (
	"context"
	"net/http"
	"time"

	"github.com/redis/go-redis/v9"
)

// CachedJSON serves a short-lived Redis-cached JSON GET response and falls back
// transparently to the handler when Redis is unavailable or cold.
func CachedJSON(client *redis.Client, key string, ttl time.Duration, next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, req *http.Request) {
		if client != nil && req.Method == http.MethodGet {
			ctx, cancel := context.WithTimeout(req.Context(), 150*time.Millisecond)
			cached, err := client.Get(ctx, key).Bytes()
			cancel()
			if err == nil && len(cached) > 0 {
				w.Header().Set("Content-Type", "application/json; charset=utf-8")
				w.Header().Set("X-Cache", "HIT")
				w.Header().Set("Cache-Control", "public, max-age=30")
				w.WriteHeader(http.StatusOK)
				_, _ = w.Write(cached)
				return
			}
		}
		rec := &responseCapture{ResponseWriter: w, status: http.StatusOK}
		next(rec, req)
		if client != nil && req.Method == http.MethodGet && rec.status == http.StatusOK && len(rec.body) > 0 && len(rec.body) <= 512<<10 {
			ctx, cancel := context.WithTimeout(context.Background(), 150*time.Millisecond)
			_ = client.Set(ctx, key, rec.body, ttl).Err()
			cancel()
		}
	}
}

type responseCapture struct {
	http.ResponseWriter
	status int
	body   []byte
}

func (r *responseCapture) WriteHeader(code int) {
	r.status = code
	r.ResponseWriter.WriteHeader(code)
}

func (r *responseCapture) Write(b []byte) (int, error) {
	r.body = append(r.body, b...)
	return r.ResponseWriter.Write(b)
}
