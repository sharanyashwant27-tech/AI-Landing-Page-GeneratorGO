# Landing Page Generator

A production-ready, full-stack landing page builder. Edit JSON on the left, see a live animated preview on the right, save projects to SQLite, and export HTML/JSON/ZIP — all from one app.

**Stack:** React 19 · TypeScript · Tailwind CSS · Go (Gin) · SQLite · Docker

---

## Quick Start with Docker

The fastest way to run the app — no local Go or Node install required.

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) 24+
- [Docker Compose](https://docs.docker.com/compose/) v2+

### Run

```bash
# From the repository root
docker compose up --build
```

Open **http://localhost:8089**

### Run in background

```bash
docker compose up --build -d
docker compose logs -f app
```

### Stop

```bash
docker compose down
```

Data persists in named volumes (`landing-data`, `landing-uploads`, `landing-exports`).

---

## Docker Image

### Build the image

```bash
# Using Docker Compose (recommended)
docker compose build

# Or build directly with Docker
docker build -f docker/Dockerfile -t landing-page-generator:latest .
```

### Run the image manually

```bash
docker run --rm -p 8089:8089 \
  -v landing-data:/app/data \
  -v landing-uploads:/app/uploads \
  -v landing-exports:/app/exports \
  landing-page-generator:latest
```

### Tag and push to a registry

```bash
docker tag landing-page-generator:latest your-registry/landing-page-generator:1.0.0
docker push your-registry/landing-page-generator:1.0.0
```

### Image contents

| Layer | Description |
| ----- | ----------- |
| Frontend | Vite production build served as static files |
| Backend | Go binary (`./server`) with embedded OpenAPI spec |
| Data | SQLite DB, uploads, and exports via mounted volumes |

**Exposed port:** `8089`  
**Health check:** `GET /api/health` → `{"status":"ok"}`

---

## Local Development

### Prerequisites

| Tool | Version |
| ---- | ------- |
| Go | 1.22+ |
| Node.js | 20+ |
| npm | 10+ |

### 1. Backend

```bash
cd backend
go mod tidy
go run ./cmd/server
```

**Windows PowerShell** (from `backend/`):

```powershell
$env:PORT="8089"
$env:STATIC_DIR="./static"
$env:UPLOAD_DIR="../uploads"
$env:EXPORT_DIR="../exports"
go run ./cmd/server
```

API: **http://localhost:8089/api**

### 2. Frontend (dev server)

```bash
cd frontend
npm install
npm run dev
```

App: **http://localhost:5173** (API proxied to `:8089`)

### Production build (single port)

```bash
cd frontend && npm ci && npm run build
cp -r dist/* ../backend/static/          # PowerShell: Copy-Item -Recurse -Force dist\* ..\backend\static\
cd ../backend && go build -o server ./cmd/server
./server
```

---

## Testing

```bash
# Frontend — Vitest + React Testing Library
cd frontend && npm test

# Backend — Go tests
cd backend && go test ./...
```

---

## API Reference

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/health` | Health check |
| GET | `/api/docs` | Swagger UI (OpenAPI) |
| GET | `/api/openapi.yaml` | OpenAPI specification |
| POST | `/api/project` | Create project |
| GET | `/api/project` | List (`?q=`) or get (`?id=`) |
| PUT | `/api/project/:id` | Update project |
| DELETE | `/api/project/:id` | Delete project |
| POST | `/api/upload` | Upload image (max 10 MB) |
| POST | `/api/export` | Export `html` / `json` / `zip` |
| POST | `/api/generate-json` | Generate JSON from description |
| POST | `/api/validate` | Validate JSON against schema |

Legacy `/api/configs/*` routes remain for backward compatibility.

---

## Environment Variables

| Variable | Default (local `backend/`) | Docker default |
| -------- | ------------------------ | -------------- |
| `PORT` | `8089` | `8089` |
| `DB_PATH` | `./data/landing_pages.db` | `/app/data/landing_pages.db` |
| `STATIC_DIR` | `./static` | `/app/static` |
| `UPLOAD_DIR` | `../uploads` | `/app/uploads` |
| `EXPORT_DIR` | `../exports` | `/app/exports` |
| `GIN_MODE` | `release` | `release` |

---

## Features

- **JSON editor + live preview** — instant updates with Framer Motion animations
- **Schema validation** — AJV (frontend) + gojsonschema (backend), shared schema in `shared/schemas/`
- **10 industry templates** — startup, restaurant, coffee shop, gym, medical, travel, school, real estate, NGO, law firm
- **AI Helper** — describe your business (`Coffee shop in London`, `Gym`, etc.) to generate tailored JSON
- **Builder tools** — undo/redo, autosave, keyboard shortcuts, device preview (desktop/tablet/mobile)
- **Section management** — search, reorder, duplicate, hide/show sections
- **Design panel** — theme presets, font picker, palette generator, scoped custom CSS
- **Export** — HTML, JSON, or ZIP bundle
- **Responsive** — editor and preview work on mobile, tablet, and desktop

### Keyboard shortcuts

| Shortcut | Action |
| -------- | ------ |
| `Ctrl/Cmd+Z` | Undo |
| `Ctrl/Cmd+Shift+Z` | Redo |
| `Ctrl/Cmd+S` | Save |
| `Ctrl/Cmd+Shift+C` | Copy JSON |
| `Ctrl/Cmd+Shift+D` | Download JSON |
| `Ctrl/Cmd+O` | Import JSON |
| `1` / `2` / `3` | Desktop / tablet / mobile preview |

---

## JSON Schema

Canonical schema: `shared/schemas/landing-page.schema.json`

Landing page sections:

| Section | JSON key | Required |
| ------- | -------- | -------- |
| Navbar | `navbar` | Yes |
| Hero | `hero`, `site` | Yes |
| Features | `features` | Yes |
| Statistics | `statistics` | No |
| Gallery | `gallery` | No |
| Video | `video` | No |
| Pricing | `pricing` | No |
| FAQ | `faq` | No |
| Testimonials | `testimonials` | No |
| CTA | `cta` | No |
| Footer | `footer` | Yes |

Example `sectionOrder`:

```json
"sectionOrder": ["hero", "features", "gallery", "pricing", "faq", "testimonials", "footer"]
```

---

## Project Structure

```
landing-page-generator/
├── frontend/               # React + TypeScript + Vite + Tailwind
│   └── src/
│       ├── components/     # Reusable UI + landing sections
│       ├── editor/         # Builder panels
│       ├── preview/        # Live preview wrapper
│       ├── pages/          # Routes (Builder, Admin, Preview)
│       ├── hooks/          # Editor history, theme, etc.
│       ├── services/       # API client, validation
│       └── utils/          # Animations, CSS scoping, sections
├── backend/
│   ├── cmd/server/         # Entry point
│   └── internal/
│       ├── api/            # HTTP handlers + OpenAPI docs
│       ├── services/       # Validator, generator
│       ├── storage/        # SQLite
│       └── templates/      # 10 JSON templates
├── shared/schemas/         # Canonical JSON Schema
├── docs/openapi.yaml       # OpenAPI 3.0 specification
├── docker/
│   ├── Dockerfile          # Multi-stage production image
│   └── docker-compose.yml  # Compose service definition
├── docker-compose.yml      # Root compose (includes docker/)
├── uploads/                # Local image uploads (dev)
└── exports/                # Local exports (dev)
```

---

## Deployment checklist

1. `docker compose up --build -d`
2. Confirm health: `curl http://localhost:8089/api/health`
3. Open app: `http://localhost:8089`
4. Review API docs: `http://localhost:8089/api/docs`
5. Back up volumes: `landing-data`, `landing-uploads`, `landing-exports`

---

## License

MIT (or your chosen license)
