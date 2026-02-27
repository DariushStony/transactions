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
| Database        | PostgreSQL 16 + Prisma 7 (driver adapter)          |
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
src/
├── modules/
│   ├── domain/            # Entities, Value Objects, Repository interfaces, Services, Strategies
│   ├── application/       # Use Cases, DTOs, Mappers
│   ├── infrastructure/    # Prisma schema, Repository implementations, DB client
│   └── presentation/      # Server Actions, Zod validators
├── components/            # React UI components
├── app/                   # Next.js App Router pages
│   ├── login/
│   └── dashboard/
│       ├── persons/
│       ├── accounts/
│       ├── categories/
│       ├── transactions/
│       ├── settlements/
│       └── reports/
├── lib/                   # Auth helpers, DI container
└── middleware.ts           # Route protection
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

## License

Private — all rights reserved.
