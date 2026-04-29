# PhotoVault — Image Management Website

A full-featured photo management web app: upload, gallery, albums, tags, search, sharing.

## Project structure

```
photo-vault/
├── backend/           # Node.js + Express + TypeScript + Prisma
├── frontend/          # React + Vite + TypeScript + Tailwind
├── devops/            # Nginx config, deployment scripts
├── .github/workflows/ # CI/CD pipelines
├── docker-compose.yml # Dev environment
└── docker-compose.prod.yml
```

## Tech stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, Vite, TypeScript, TailwindCSS, React Query, Zustand, React Router, i18next |
| Backend  | Node.js 20, Express, TypeScript, Prisma ORM, JWT, Multer, Sharp |
| Database | PostgreSQL 16 |
| Cache    | Redis 7 |
| Storage  | Local filesystem (swappable for S3 / MinIO) |
| Reverse proxy | Nginx |
| Container | Docker + Docker Compose |
| CI/CD    | GitHub Actions |

## Features

- Sign up / Sign in (JWT, bcrypt)
- Multi-image upload (drag & drop)
- Automatic thumbnail generation via Sharp
- EXIF metadata extraction
- Grid + masonry gallery, lazy-loaded
- Albums / folders
- Tags and search
- Favorites
- Public share links with optional expiry
- Original-quality download
- Soft delete (trash) and permanent delete
- Pagination & infinite scroll
- Rate limiting, helmet, CORS
- Zod validation
- UI available in English and Vietnamese (auto-detected, switchable)

## Quick start

```bash
# Dev mode (Docker)
docker compose up --build

# URLs:
# Frontend: http://localhost:5173
# Backend:  http://localhost:4000/api
# Adminer:  http://localhost:8080
```

## Environment variables

Copy `.env.example` to `.env` in each service folder before running.

## Docker — basic commands (dev)

Run all of these from the `photo-vault/` folder.

```bash
# First-time / after pulling new code — build images and start everything
docker compose up -d --build

# Start (no rebuild) / stop / restart
docker compose up -d
docker compose stop
docker compose restart

# Check container status & health
docker compose ps

# Tail logs
docker compose logs -f                 # all services
docker compose logs -f backend         # one service
docker compose logs -f frontend

# Open a shell inside a container
docker compose exec backend sh
docker compose exec frontend sh
docker compose exec db psql -U photovault -d photovault

# Install a new npm package (e.g. after editing package.json)
docker compose exec backend  npm install
docker compose exec frontend npm install

# Prisma (database schema)
docker compose exec backend npx prisma generate
docker compose exec backend npx prisma db push
docker compose exec backend npx prisma studio   # http://localhost:5555

# Stop and remove containers (keeps DB volume & uploaded photos)
docker compose down

# Full reset — DELETES the database and uploaded photos
docker compose down -v

# Clean rebuild when things get weird (stale node_modules, cached layers, etc.)
docker compose down -v
docker compose build --no-cache
docker compose up -d
```

URLs after start:

- Frontend: http://localhost:5173
- Backend API: http://localhost:4000/api
- Health check: http://localhost:4000/api/health
- Adminer (DB UI): http://localhost:8080

## Production

```bash
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml logs -f
docker compose -f docker-compose.prod.yml down
```

See [devops/README.md](devops/README.md) for details.
