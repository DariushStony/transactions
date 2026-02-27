# Developer Onboarding Guide

Welcome to the **Family Financial Settlement** project! This guide will help you get up and running quickly.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Architecture Overview](#architecture-overview)
- [Development Workflow](#development-workflow)
- [Code Conventions](#code-conventions)
- [Available Scripts](#available-scripts)
- [Database](#database)
- [Testing](#testing)
- [Deployment](#deployment)

---

## Prerequisites

| Tool           | Version | Install                          |
| -------------- | ------- | -------------------------------- |
| Node.js        | >= 22   | [nodejs.org](https://nodejs.org) |
| pnpm           | >= 10   | `corepack enable`                |
| Docker Desktop | Latest  | [docker.com](https://docker.com) |
| Git            | Latest  | Pre-installed on macOS/Linux     |

## Getting Started

```bash
# 1. Clone the repo
git clone <repo-url> && cd transaction

# 2. Install dependencies
pnpm install

# 3. Start PostgreSQL via Docker
docker compose -f docker-compose.dev.yml up -d

# 4. Copy environment file
cp .env.example .env

# 5. Run database migrations
pnpm db:migrate

# 6. Seed the database (optional — creates demo data)
pnpm db:seed

# 7. Start the dev server
pnpm dev
```

The app will be available at **<http://localhost:3000>**.

Default admin credentials (from seed): `admin` / `admin123`

---

## Project Structure

```
├── docs/                     # Project documentation (you are here)
├── public/                   # Static assets
├── src/
│   ├── app/                  # Next.js App Router pages
│   │   ├── login/            # Login page
│   │   └── dashboard/        # Dashboard layout + all feature pages
│   │       ├── persons/
│   │       ├── accounts/
│   │       ├── categories/
│   │       ├── transactions/
│   │       ├── settlements/
│   │       └── reports/
│   ├── components/           # Shared React components
│   │   ├── layout/           # Sidebar, navigation
│   │   └── ui/               # Button, Card, Input, Modal, Select
│   ├── lib/                  # Framework utilities
│   │   ├── auth/             # JWT session management
│   │   └── di/               # Dependency injection container
│   ├── modules/              # Core business logic (Clean Architecture)
│   │   ├── domain/           # Layer 1: Enterprise Business Rules
│   │   ├── application/      # Layer 2: Application Business Rules
│   │   ├── infrastructure/   # Layer 3: Interface Adapters
│   │   └── presentation/     # Layer 4: Server Actions & Validators
│   └── middleware.ts         # Route protection middleware
├── .husky/                   # Git hooks (pre-commit)
├── prisma.config.ts          # Prisma configuration
├── eslint.config.mjs         # ESLint flat config
├── tsconfig.json             # TypeScript configuration
├── Dockerfile                # Production Docker build
├── docker-compose.dev.yml    # Local PostgreSQL
└── docker-compose.yml        # Full production stack
```

---

## Architecture Overview

This project follows **Clean Architecture** with four layers. Dependencies point **inward** — outer layers depend on inner layers, never the reverse.

```
┌─────────────────────────────────────────────────┐
│                  Presentation                    │
│        (Server Actions, Validators, UI)          │
├─────────────────────────────────────────────────┤
│                  Application                     │
│          (Use Cases, DTOs, Mappers)              │
├─────────────────────────────────────────────────┤
│                Infrastructure                    │
│      (Prisma Repos, DB Client, Migrations)       │
├─────────────────────────────────────────────────┤
│                    Domain                        │
│  (Entities, Value Objects, Repo Interfaces,      │
│   Services, Strategies, Domain Errors)           │
└─────────────────────────────────────────────────┘
```

### Domain Layer (`src/modules/domain/`)

The innermost layer. Zero external dependencies.

- **Entities**: `Person`, `Account`, `Category`, `Transaction`, `Settlement`
- **Value Objects**: `UniqueId`, `Money`, `DateRange`
- **Repository Interfaces**: Contracts that infrastructure implements
- **Services**: `SettlementEngine`, `BalanceCalculator`
- **Strategies**: `ISettlementStrategy`, `SimpleSettlementStrategy` (Strategy Pattern)
- **Errors**: `DomainError`, `EntityNotFoundError`, `ValidationError`, etc.

### Application Layer (`src/modules/application/`)

Orchestrates use cases. Depends only on Domain.

- **Use Cases**: One class per operation (e.g., `CreatePersonUseCase`, `GetSettlementsUseCase`)
- **DTOs**: Data Transfer Objects for crossing layer boundaries
- **Mappers**: Convert between Domain entities and DTOs

### Infrastructure Layer (`src/modules/infrastructure/`)

Implements domain interfaces with concrete technology.

- **Repositories**: Prisma-based implementations (`PrismaPersonRepository`, etc.)
- **Database**: Prisma client singleton, schema, migrations

### Presentation Layer (`src/modules/presentation/`)

Handles user interaction via Next.js Server Actions.

- **Actions**: Server-side functions called from React components
- **Validators**: Zod schemas for input validation

---

## Development Workflow

### Branch Strategy

- `main` — production
- `staging` — pre-production testing
- `dev` — active development
- Feature branches: `feature/<name>`, `fix/<name>`

### Git Hooks (Husky)

Two hooks run automatically on every commit:

**`pre-commit`** — lint-staged:

- **TypeScript/TSX files**: ESLint fix + Prettier format
- **CSS files**: Stylelint fix + Prettier format
- **JSON/MD/YAML files**: Prettier format

**`commit-msg`** — commitlint:

- Enforces [Conventional Commits](https://www.conventionalcommits.org/) format
- Format: `<type>(<scope>): <subject>`
- Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`

Examples:

```bash
git commit -m "feat(accounts): add multi-currency support"
git commit -m "fix: resolve settlement rounding error"
git commit -m "docs: update onboarding guide"
```

### Making Changes

1. Create a feature branch from `dev`
2. Make changes following the code conventions below
3. Run `pnpm validate` to check everything passes
4. Commit with a conventional commit message (hooks run automatically)
5. Push and create a Pull Request

---

## Code Conventions

### File Naming

- **All files and folders**: `kebab-case` (e.g., `create-person-use-case.ts`, `balance-calculator.ts`)
- **React components**: `kebab-case` files, `PascalCase` exports (e.g., file `button.tsx` exports `Button`)
- **Interface files**: Prefix with `i-` (e.g., `i-person-repository.ts`)

### Code Style

| Rule             | Convention                                    |
| ---------------- | --------------------------------------------- |
| Indentation      | 2 spaces                                      |
| Quotes           | Single quotes                                 |
| Semicolons       | Always                                        |
| Line width       | 100 characters max                            |
| Trailing commas  | Always (ES5+)                                 |
| Line endings     | LF (`\n`)                                     |
| Variables        | `camelCase`                                   |
| Constants        | `UPPER_CASE`                                  |
| Types/Interfaces | `PascalCase`                                  |
| Functions        | `camelCase` (components: `PascalCase`)        |
| Type imports     | Use `import type { X }` for type-only imports |

### Adding a New Feature

Example: Adding a new entity "Budget"

1. **Domain**: Create `src/modules/domain/entities/budget.ts` with entity class
2. **Domain**: Create `src/modules/domain/repositories/i-budget-repository.ts` with interface
3. **Domain**: Update barrel exports in `index.ts` files
4. **Infrastructure**: Create `src/modules/infrastructure/repositories/prisma-budget-repository.ts`
5. **Application**: Create DTOs in `src/modules/application/dtos/`
6. **Application**: Create use cases in `src/modules/application/use-cases/budget/`
7. **Presentation**: Create server actions in `src/modules/presentation/actions/budget-actions.ts`
8. **Presentation**: Create Zod validators in `src/modules/presentation/validators/`
9. **DI Container**: Register in `src/lib/di/container.ts`
10. **UI**: Create page in `src/app/dashboard/budgets/page.tsx`

---

## Available Scripts

| Script               | Description                                      |
| -------------------- | ------------------------------------------------ |
| `pnpm dev`           | Start development server (port 3000)             |
| `pnpm build`         | Production build                                 |
| `pnpm start`         | Start production server                          |
| `pnpm lint`          | Run ESLint (zero warnings allowed)               |
| `pnpm lint:fix`      | Run ESLint with auto-fix                         |
| `pnpm format`        | Format all files with Prettier                   |
| `pnpm format:check`  | Check formatting without changes                 |
| `pnpm stylelint`     | Lint CSS files                                   |
| `pnpm stylelint:fix` | Fix CSS lint issues                              |
| `pnpm typecheck`     | Run TypeScript type checker                      |
| `pnpm validate`      | Run all checks (lint + typecheck + format + css) |
| `pnpm db:generate`   | Generate Prisma client                           |
| `pnpm db:migrate`    | Run database migrations                          |
| `pnpm db:seed`       | Seed database with demo data                     |
| `pnpm db:studio`     | Open Prisma Studio (DB GUI)                      |

---

## Database

### Schema

The Prisma schema is at `src/modules/infrastructure/prisma/schema.prisma`.

**Models**: Person, Account, PersonAccount (join table), Category, Transaction, Settlement, Admin

### Migrations

```bash
# Create a new migration after changing schema.prisma
pnpm db:migrate

# Reset database (destructive)
npx prisma migrate reset

# View database in browser
pnpm db:studio
```

### Entity Relationships

```
Person ──┬── PersonAccount ──── Account
         │
         └── Transaction ──┬── Category
                           └── Account
                           └── Settlement
```

- A **Person** can own multiple **Accounts** (many-to-many)
- A **Transaction** belongs to a Person, Account, and Category
- **Settlements** are auto-calculated when transactions involve shared accounts

---

## Deployment

See [deploy.md](./deploy.md) for detailed deployment instructions.

### Environments

| Environment | Branch    | Purpose                |
| ----------- | --------- | ---------------------- |
| Development | `dev`     | Local + dev server     |
| Staging     | `staging` | Pre-production testing |
| Production  | `main`    | Live application       |

### Quick Deploy (Liara PaaS)

```bash
# Install Liara CLI
npm i -g @liara/cli

# Deploy to staging
liara deploy --app family-settlement-staging

# Deploy to production
liara deploy --app family-settlement-prod
```

---

## Troubleshooting

### Common Issues

**Database connection error**

```bash
# Make sure Docker is running
docker compose -f docker-compose.dev.yml up -d
```

**Prisma client not found**

```bash
pnpm db:generate
```

**Port 3000 already in use**

```bash
lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill
```

**File casing issues on macOS**
macOS has a case-insensitive filesystem. If you rename a file changing only casing, use a two-step approach:

```bash
git mv OldFile.ts tmp.ts && git mv tmp.ts new-file.ts
```

---

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Clean Architecture (Robert C. Martin)](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
