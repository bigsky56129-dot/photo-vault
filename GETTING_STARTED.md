# Getting started

## Requirements
- Docker Desktop / Docker Engine 24+
- (Optional, no-Docker dev) Node.js 20+, PostgreSQL 16

## Run with Docker (recommended)

```bash
cd photo-vault
docker compose up --build
```

The first run takes a few minutes (installing deps + Prisma migrate). Then open:

| URL | Service |
|-----|---------|
| http://localhost:5173 | Frontend (Vite dev) |
| http://localhost:4000/api/health | Backend health check |
| http://localhost:8080 | Adminer (DB GUI) — server: `db`, user/pass/db: `photo` |

Create an account on the **Sign up** page, then upload photos.

## Run manually (without Docker)

### Backend
```bash
cd backend
cp .env.example .env
# Update DATABASE_URL to point at your Postgres, set a strong JWT_SECRET
npm install
npx prisma migrate dev --name init
npm run dev
```

### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Quick API test (curl)

```bash
# Register
curl -X POST http://localhost:4000/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"a@b.com","username":"alice","password":"pass1234"}'

# Save the token from the response, then upload
TOKEN=...
curl -X POST http://localhost:4000/api/photos/upload \
  -H "Authorization: Bearer $TOKEN" \
  -F "files=@/path/to/photo.jpg"

# List photos
curl http://localhost:4000/api/photos -H "Authorization: Bearer $TOKEN"
```

## Production

See [devops/README.md](devops/README.md).
