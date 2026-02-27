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

| Command             | Description                        |
| ------------------- | ---------------------------------- |
| `pnpm dev`          | Start development server           |
| `pnpm build`        | Production build                   |
| `pnpm start`        | Start production server            |
| `pnpm lint`         | Run ESLint                         |
| `pnpm db:generate`  | Regenerate Prisma client           |
| `pnpm db:migrate`   | Create & apply database migrations |
| `pnpm db:push`      | Push schema changes (no migration) |
| `pnpm db:seed`      | Seed default admin user            |
| `pnpm typecheck`    | TypeScript type check (no emit)    |
| `pnpm docker:build` | Build production Docker image      |

## Deployment

See [DEPLOY.md](DEPLOY.md) for full deployment instructions covering:

- Local development setup
- Staging / demo environment
- Production deployment to Liara
- GitHub Actions CI/CD pipeline
- Environment variables reference
- Database migration strategy
- Security checklist

## License

Private — all rights reserved.
