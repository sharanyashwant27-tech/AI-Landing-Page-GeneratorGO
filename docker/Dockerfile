# syntax=docker/dockerfile:1

# ── Frontend build ────────────────────────────────────────────────────────────
FROM node:22-alpine AS frontend-build
WORKDIR /app/frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ .
COPY shared/ /app/shared/
RUN npm run build

# ── Backend build ─────────────────────────────────────────────────────────────
FROM golang:1.22-alpine AS backend-build
WORKDIR /app/backend

RUN apk add --no-cache gcc musl-dev

COPY backend/go.mod backend/go.sum ./
RUN go mod download

COPY backend/ .
RUN CGO_ENABLED=1 go build -ldflags="-s -w" -o server ./cmd/server

# ── Production image ──────────────────────────────────────────────────────────
FROM alpine:3.20

LABEL org.opencontainers.image.title="Landing Page Generator"
LABEL org.opencontainers.image.description="JSON-driven landing page builder (React + Go + SQLite)"
LABEL org.opencontainers.image.source="https://github.com/your-org/landing-page-generator"

RUN apk add --no-cache ca-certificates sqlite-libs wget \
  && addgroup -S app \
  && adduser -S app -G app

WORKDIR /app

COPY --from=backend-build /app/backend/server .
COPY --from=frontend-build /app/frontend/dist ./static
COPY shared/schemas ./shared/schemas

RUN mkdir -p /app/data /app/uploads /app/exports \
  && chown -R app:app /app

ENV PORT=8089 \
    DB_PATH=/app/data/landing_pages.db \
    STATIC_DIR=/app/static \
    UPLOAD_DIR=/app/uploads \
    EXPORT_DIR=/app/exports \
    GIN_MODE=release

EXPOSE 8089

VOLUME ["/app/data", "/app/uploads", "/app/exports"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8089/api/health | grep -q '"status":"ok"' || exit 1

USER app

CMD ["./server"]
