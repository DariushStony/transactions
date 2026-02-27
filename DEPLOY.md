# Deployment Guide — Family Financial Settlement

This guide covers development, staging, and production deployment.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Local Development](#local-development)
3. [Staging / Demo](#staging--demo)
4. [Production (Liara)](#production-liara)
5. [CI/CD (GitHub Actions)](#cicd-github-actions)
6. [Environment Variables](#environment-variables)
7. [Database Migrations](#database-migrations)
8. [Security Checklist](#security-checklist)

---

## Prerequisites

| Tool         | Version  | Install                              |
| ------------ | -------- | ------------------------------------ |
| Node.js      | >= 22    | `brew install node` / [nodejs.org]   |
| pnpm         | >= 10    | `corepack enable && corepack prepare pnpm@latest --activate` |
| Docker       | >= 24    | [docker.com/desktop](https://docker.com/desktop)             |
| Liara CLI    | latest   | `npm i -g @liara/cli`               |

---

## Local Development

### 1. Clone & install

```bash
git clone <repo-url> && cd transaction
pnpm install
```

### 2. Start the database

```bash
docker compose up -d          # PostgreSQL on port 5432
```

### 3. Configure environment

```bash
cp .env.example .env
# Edit .env — the defaults work for local:
# DATABASE_URL="postgresql://postgres:postgres@localhost:5432/family_settlement?schema=public"
# JWT_SECRET="dev-only-insecure-secret"
```

### 4. Run migrations & seed

```bash
pnpm db:migrate               # Apply migrations (creates tables)
pnpm db:seed                   # Create default admin user (admin / admin123)
```

### 5. Start dev server

```bash
pnpm dev                       # http://localhost:3000
```

Login: **admin** / **admin123**

---

## Staging / Demo

Staging runs the full Docker stack (app + database) on a single server.

### Option A — Docker Compose

```bash
# 1. Edit .env.staging with real values
cp .env.staging .env.staging.local

# 2. Build & run
docker compose -f docker-compose.staging.yml up -d --build

# 3. Run migrations
docker compose -f docker-compose.staging.yml exec app \
  npx prisma migrate deploy --schema=src/modules/infrastructure/prisma/schema.prisma

# 4. Seed admin user (first time only)
docker compose -f docker-compose.staging.yml exec app \
  node -e "require('./prisma/seed.ts')"
```

App available at **<http://localhost:3001>**

### Option B — Deploy to Liara (staging app)

```bash
liara login
liara deploy --app family-settlement-staging
```

---

## Production (Liara)

### 1. Create Liara resources

1. Go to [console.liara.ir](https://console.liara.ir)
2. **Create a Managed Database** → PostgreSQL → note the connection string
3. **Create an App** → Docker platform → name: `family-settlement`
4. **Set environment variables** in the Liara dashboard:

| Key            | Value                                             |
| -------------- | ------------------------------------------------- |
| `DATABASE_URL` | `postgresql://USER:PASS@HOST:PORT/DB?schema=public` |
| `JWT_SECRET`   | (generate: `openssl rand -base64 32`)             |
| `NODE_ENV`     | `production`                                      |

### 2. Deploy manually (first time)

```bash
# Install Liara CLI
npm i -g @liara/cli

# Login
liara login

# Deploy
liara deploy --app family-settlement
```

### 3. Run production migrations

```bash
# SSH into the Liara app or use the Liara console:
npx prisma migrate deploy --schema=src/modules/infrastructure/prisma/schema.prisma
```

### 4. Custom domain & SSL

1. In Liara dashboard → App Settings → **Domains**
2. Add your domain
3. Point your domain DNS (A record / CNAME) to the Liara IP shown
4. SSL is automatic via Let's Encrypt

---

## CI/CD (GitHub Actions)

The pipeline is defined in `.github/workflows/deploy.yml`.

### Flow

```
push to develop  →  quality check  →  build Docker  →  deploy to staging
push to main     →  quality check  →  build Docker  →  deploy to production
```

### Setup GitHub Secrets

Go to **GitHub → Repo → Settings → Secrets and variables → Actions**.

Create these secrets for each environment (`staging` / `production`):

| Secret                       | Description                             |
| ---------------------------- | --------------------------------------- |
| `LIARA_API_TOKEN`            | Get from `liara token:create`           |
| `LIARA_APP_NAME`             | `family-settlement` (production)        |
| `LIARA_APP_NAME_STAGING`     | `family-settlement-staging` (staging)   |
| `DATABASE_URL`               | PostgreSQL connection string            |
| `JWT_SECRET`                 | Strong random secret                    |

### Create GitHub Environments

1. Go to **Settings → Environments**
2. Create `staging` and `production`
3. Add the appropriate secrets to each environment
4. (Optional) Add required reviewers for `production` environment

---

## Environment Variables

| Variable       | Required | Description                          | Example                                                    |
| -------------- | -------- | ------------------------------------ | ---------------------------------------------------------- |
| `DATABASE_URL` | ✅        | PostgreSQL connection string         | `postgresql://user:pass@host:5432/db?schema=public`        |
| `JWT_SECRET`   | ✅        | Secret for signing JWT tokens        | `openssl rand -base64 32`                                  |
| `NODE_ENV`     | ❌        | Environment name                     | `development` / `staging` / `production`                   |

### File per environment

```
.env              → local development (gitignored)
.env.staging      → staging template (gitignored)
.env.production   → production template (gitignored)
.env.example      → committed — template for developers
```

> **Never commit `.env` files with real credentials.**

---

## Database Migrations

### Development

```bash
pnpm db:migrate     # Create & apply new migration
```

### Staging / Production

```bash
npx prisma migrate deploy --schema=src/modules/infrastructure/prisma/schema.prisma
```

`migrate deploy` only applies pending migrations — it never creates new ones. Safe for production.

### Reset (development only!)

```bash
npx prisma migrate reset --schema=src/modules/infrastructure/prisma/schema.prisma
# ⚠ This deletes all data!
```

---

## Security Checklist

- [x] **JWT_SECRET** — crashes on startup if missing in production (no fallback)
- [x] **Rate limiting** — login limited to 5 attempts per 15 minutes per IP
- [x] **Cookies** — `httpOnly`, `secure` in production, `sameSite: lax`
- [x] **Password hashing** — bcrypt with cost factor 12
- [x] **Non-root Docker user** — app runs as `nextjs:nodejs` (UID 1001)
- [x] **No .env in Docker image** — variables injected at runtime
- [x] **Standalone output** — minimal footprint (~150MB image)

### Generate a secure JWT secret

```bash
openssl rand -base64 32
```

---

## Useful Commands

```bash
# Local
pnpm dev                          # Dev server
pnpm build                        # Production build
pnpm lint                         # ESLint
npx tsc --noEmit                  # Type check

# Database
pnpm db:migrate                   # Create migration
pnpm db:seed                      # Seed admin user
pnpm db:generate                  # Regenerate Prisma client

# Docker
docker compose up -d              # Start local DB
docker compose down               # Stop local DB
docker compose logs -f db         # DB logs
docker build -t family-settlement .  # Build image

# Liara
liara login                       # Auth with Liara
liara deploy --app <name>         # Deploy
liara logs --app <name>           # View logs
liara shell --app <name>          # SSH into container
```
