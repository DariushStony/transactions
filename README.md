# Family Financial Settlement

A web application for tracking shared family expenses and calculating fair settlements between members. Built with **Clean Architecture**, **Domain-Driven Design**, and **SOLID principles**.

## Features

- **Persons** — manage family members
- **Accounts** — shared or personal accounts with multi-person ownership
- **Categories** — user-defined transaction categories
- **Transactions** — record expenses/income by person, account, and category
- **Settlements** — automatically calculate who owes whom, with proportional or equal split strategies
- **Reports & Charts** — spending by category, person, monthly trends (Recharts)
- **Auth** — admin login with JWT sessions, rate-limited login, secure cookies

## Tech Stack

| Layer           | Technology                                         |
| --------------- | -------------------------------------------------- |
| Framework       | Next.js 16 (App Router, Server Components/Actions) |
| Language        | TypeScript 5.9 (strict mode)                       |
| Database (Web)  | PostgreSQL 16 + Prisma 7 (driver adapter)          |
| Database (Desk) | SQLite + better-sqlite3 (embedded)                 |
| Desktop         | Electron 40 + electron-builder                     |
| Styling         | Tailwind CSS 4                                     |
| Charts          | Recharts 3                                         |
| Auth            | jose (JWT) + bcryptjs                              |
| Validation      | Zod 4                                              |
| Package Manager | pnpm                                               |
| Deployment      | Docker + Liara PaaS                                |
| CI/CD           | GitHub Actions                                     |
| Commit Linting  | commitlint (Conventional Commits)                  |

## Architecture

```
src/                          # Web application (Next.js)
├── modules/
│   ├── domain/               # Entities, Value Objects, Repository interfaces, Services, Strategies
│   ├── application/          # Use Cases, DTOs, Mappers
│   ├── infrastructure/       # Prisma schema, Repository implementations, DB client
│   └── presentation/         # Server Actions, Zod validators
├── components/               # React UI components
├── app/                      # Next.js App Router pages
│   ├── login/
│   └── dashboard/
│       ├── persons/
│       ├── accounts/
│       ├── categories/
│       ├── transactions/
│       ├── settlements/
│       └── reports/
├── lib/                      # Auth helpers, DI container
├── types/                    # Global type declarations (desktop.d.ts)
└── middleware.ts              # Route protection

electron/                     # Desktop application (Electron)
├── main.ts                   # Electron main process — window, lifecycle, server
├── preload.ts                # Preload script — contextBridge API
├── init-db.ts                # Production-only SQLite bootstrapper (raw SQL)
├── seed.ts                   # Dev seed script — admin user via Prisma
├── prisma/
│   └── schema.prisma         # SQLite Prisma schema (mirrors PostgreSQL schema)
└── tsconfig.json             # Electron-specific TypeScript config

resources/                    # App icons for electron-builder
dist-electron/                # Compiled Electron JS (git-ignored)
release/                      # Packaged installers (git-ignored)
```

## Quick Start

### Prerequisites

- Node.js >= 22
- pnpm (`corepack enable`)
- Docker Desktop

### 1. Install dependencies

```bash
pnpm install
```

### 2. Start the database

```bash
docker compose up -d
```

### 3. Configure environment

```bash
cp .env.example .env
# The defaults work for local development — no changes needed
```

### 4. Run migrations & seed

```bash
pnpm db:migrate
pnpm db:seed
```

### 5. Start development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) — login with **admin** / **admin123**.

## Scripts

| Command             | Description                                    |
| ------------------- | ---------------------------------------------- |
| `pnpm dev`          | Start development server                       |
| `pnpm build`        | Production build                               |
| `pnpm start`        | Start production server                        |
| `pnpm lint`         | Run ESLint (zero warnings)                     |
| `pnpm lint:fix`     | Run ESLint with auto-fix                       |
| `pnpm format`       | Format all files with Prettier                 |
| `pnpm format:check` | Check formatting without changes               |
| `pnpm stylelint`    | Lint CSS files                                 |
| `pnpm typecheck`    | TypeScript type check (no emit)                |
| `pnpm validate`     | Run all checks (lint + types + format + style) |
| `pnpm db:generate`  | Regenerate Prisma client                       |
| `pnpm db:migrate`   | Create & apply database migrations             |
| `pnpm db:push`      | Push schema changes (no migration)             |
| `pnpm db:seed`      | Seed default admin user                        |
| `pnpm docker:build` | Build production Docker image                  |

## Desktop App (Electron)

The project also ships as a **standalone desktop application** powered by Electron + SQLite. No server, Docker, or internet connection required — install it on any macOS, Windows, or Linux machine.

See [docs/desktop.md](docs/desktop.md) for full desktop development and build documentation.

### Desktop Quick Start

```bash
# 1. Generate Prisma client for SQLite
DESKTOP_MODE=true DATABASE_URL="file:./electron/dev.db" pnpm desktop:db:generate

# 2. Push the schema to create the dev database
DESKTOP_MODE=true DATABASE_URL="file:./electron/dev.db" pnpm desktop:db:push

# 3. Seed the admin user
pnpm desktop:seed

# 4. Launch the desktop app in development mode
pnpm desktop:dev
```

Login with **admin** / **admin123**.

### Desktop Scripts

| Command                    | Description                                |
| -------------------------- | ------------------------------------------ |
| `pnpm desktop:dev`         | Start desktop app in development mode      |
| `pnpm desktop:build`       | Build installer for all platforms          |
| `pnpm desktop:build:mac`   | Build macOS `.dmg` installer               |
| `pnpm desktop:build:win`   | Build Windows `.exe` installer (NSIS)      |
| `pnpm desktop:build:linux` | Build Linux `.AppImage` / `.deb` installer |
| `pnpm desktop:db:generate` | Generate Prisma client for SQLite          |
| `pnpm desktop:db:push`     | Push schema to the SQLite dev database     |
| `pnpm desktop:seed`        | Seed admin user into the SQLite database   |

### How It Works

- **Development**: Next.js dev server runs on `localhost:3000`; Electron loads it in a native window.
- **Production**: Next.js standalone server is bundled inside the Electron app and started automatically.
- **Database**: An embedded SQLite file is stored in the user data directory (`~/Library/Application Support/` on macOS, `%APPDATA%` on Windows).
- **First Launch**: Tables are created and the admin user is seeded automatically.

## Commit Convention

This project enforces [Conventional Commits](https://www.conventionalcommits.org/) via **commitlint** + Husky `commit-msg` hook.

```
<type>(<scope>): <subject>
```

Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`

Examples:

```bash
git commit -m "feat(accounts): add multi-currency support"
git commit -m "fix: resolve settlement calculation rounding"
git commit -m "docs: update onboarding guide"
```

## Deployment

See [docs/deploy.md](docs/deploy.md) for full deployment instructions covering:

- Local development setup
- Staging / demo environment
- Production deployment to Liara
- GitHub Actions CI/CD pipeline
- Environment variables reference
- Database migration strategy
- Security checklist

## Documentation

| Document                                     | Description                          |
| -------------------------------------------- | ------------------------------------ |
| [docs/onboarding.md](docs/onboarding.md)     | Getting started for new developers   |
| [docs/architecture.md](docs/architecture.md) | Architecture Decision Records (ADRs) |
| [docs/code-style.md](docs/code-style.md)     | Coding conventions & editor setup    |
| [docs/deploy.md](docs/deploy.md)             | Deployment & infrastructure guide    |
| [docs/desktop.md](docs/desktop.md)           | Desktop app (Electron) guide         |

## License

Private — all rights reserved.
