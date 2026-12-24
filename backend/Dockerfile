FROM golang:1.27-alpine AS build
WORKDIR /src
COPY backend/go.mod backend/go.sum ./
RUN go mod download
COPY backend/ ./
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/api ./cmd/api && \
    CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/migrate ./cmd/migrate && \
    CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/import-legacy ./cmd/import-legacy && \
    CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/bootstrap-admin ./cmd/bootstrap-admin

FROM alpine:3.22
RUN apk add --no-cache tzdata && addgroup -S app && adduser -S -G app app
COPY --from=build /out/api /app/api
COPY --from=build /out/migrate /app/migrate
COPY --from=build /out/import-legacy /app/import-legacy
COPY --from=build /out/bootstrap-admin /app/bootstrap-admin
COPY database/migrations /app/database/migrations
COPY database/source /app/database/source
ENV DATABASE_MIGRATIONS_DIR=/app/database/migrations
ENV SOURCE_MANIFEST_PATH=/app/database/source/manifest.json
USER app
EXPOSE 8080
CMD ["/app/api"]
