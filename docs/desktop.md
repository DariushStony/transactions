# Desktop App — Electron + SQLite

The Family Financial Settlement application ships as a **standalone desktop app** that runs entirely offline. No Docker, no server infrastructure, no internet connection required — just install and use.

| Aspect    | Detail                                                         |
| --------- | -------------------------------------------------------------- |
| Runtime   | Electron 40 (Chromium + Node.js)                               |
| Database  | SQLite via `better-sqlite3` + `@prisma/adapter-better-sqlite3` |
| Packaging | electron-builder (DMG, NSIS, AppImage/deb)                     |
| Platforms | macOS (x64 + arm64), Windows (x64), Linux (x64)                |

---

## Folder Structure

```
electron/
├── main.ts               # Electron main process
├── preload.ts            # Preload script (contextBridge)
├── init-db.ts            # Production SQLite bootstrapper (raw SQL + admin seed)
├── seed.ts               # Dev seed script (Prisma-based)
├── prisma/
│   └── schema.prisma     # SQLite Prisma schema
└── tsconfig.json         # TypeScript config (compiles to dist-electron/)

resources/                # App icons (icns / ico / png)
electron-builder.yml      # Packaging configuration
dist-electron/            # Compiled JS output (git-ignored)
release/                  # Built installers (git-ignored)
```

---

## How It Works

### Development Mode (`pnpm desktop:dev`)

1. **Next.js** starts on `http://127.0.0.1:3000` with `DESKTOP_MODE=true`.
2. **Electron** opens a `BrowserWindow` pointing to that URL.
3. **Prisma** connects to `electron/dev.db` (SQLite) via `@prisma/adapter-better-sqlite3`.
4. Database tables are managed by `prisma db push`; the admin user is seeded by `pnpm desktop:seed`.

> **ABI note:** In dev mode, Next.js runs on system Node.js while Electron has its own Node.js (different ABI). Native modules like `better-sqlite3` are compiled for system Node.js so the Next.js server can use them. The Electron main process does **not** load `better-sqlite3` in dev mode — it only opens the window.

### Production Mode (packaged app)

1. `next build` produces a **standalone** server bundle in `.next/standalone/`.
2. `electron-builder` packages the standalone server, compiled Electron code, and static assets into a native installer.
3. On launch, `electron/main.ts` calls `initializeDatabase()` (raw SQL via `better-sqlite3` — rebuilt for Electron's ABI) to create tables and seed the admin user.
4. The standalone Next.js server is spawned as a child process on port `3456`.
5. Electron loads `http://127.0.0.1:3456` in the main window.

### Database Location

| Mode        | Path                                                           |
| ----------- | -------------------------------------------------------------- |
| Development | `<project-root>/electron/dev.db`                               |
| Production  | OS user-data directory (e.g. `~/Library/Application Support/`) |

---

## Quick Start

### Prerequisites

- Node.js >= 22
- pnpm >= 10

### First-Time Setup

```bash
# 1. Install all dependencies
pnpm install

# 2. Generate Prisma client for the SQLite schema
DESKTOP_MODE=true DATABASE_URL="file:./electron/dev.db" pnpm desktop:db:generate

# 3. Create the SQLite database with all tables
DESKTOP_MODE=true DATABASE_URL="file:./electron/dev.db" pnpm desktop:db:push

# 4. Seed the default admin user (admin / admin123)
pnpm desktop:seed
```

### Run in Development

```bash
pnpm desktop:dev
```

This will:

1. Generate the Prisma client (SQLite)
2. Compile `electron/*.ts` → `dist-electron/`
3. Start Next.js dev server + Electron window concurrently

Login with **admin** / **admin123**.

---

## Scripts Reference

| Command                    | Description                                    |
| -------------------------- | ---------------------------------------------- |
| `pnpm desktop:dev`         | Start desktop app in development mode          |
| `pnpm desktop:build`       | Build installer for all platforms              |
| `pnpm desktop:build:mac`   | Build macOS `.dmg` installer                   |
| `pnpm desktop:build:win`   | Build Windows `.exe` installer (NSIS)          |
| `pnpm desktop:build:linux` | Build Linux `.AppImage` / `.deb` installer     |
| `pnpm desktop:db:generate` | Generate Prisma client for the SQLite schema   |
| `pnpm desktop:db:push`     | Push schema changes to the SQLite dev database |
| `pnpm desktop:seed`        | Seed admin user into the SQLite database       |

---

## Building Installers

### All Platforms

```bash
pnpm desktop:build
```

### Single Platform

```bash
pnpm desktop:build:mac     # macOS — .dmg (x64 + arm64)
pnpm desktop:build:win     # Windows — .exe (NSIS, x64)
pnpm desktop:build:linux   # Linux — .AppImage + .deb (x64)
```

The build pipeline:

1. `cross-env DESKTOP_MODE=true next build` — produces standalone server
2. `tsc -p electron/tsconfig.json` — compiles Electron TypeScript
3. `electron-rebuild` — recompiles `better-sqlite3` for Electron's ABI
4. `electron-builder` — packages everything into a native installer

Output goes to `release/`.

### App Icons

Place your icons in `resources/`:

| File        | Format | Size      | Platform |
| ----------- | ------ | --------- | -------- |
| `icon.icns` | ICNS   | 1024×1024 | macOS    |
| `icon.ico`  | ICO    | 256×256   | Windows  |
| `icon.png`  | PNG    | 512×512   | Linux    |

---

## Key Files Explained

### `electron/main.ts`

The Electron main process entry point. Responsibilities:

- Detect dev vs production mode (`app.isPackaged`)
- In production: initialise SQLite, start the Next.js standalone server as a child process
- Create the `BrowserWindow` and load the app URL
- Handle macOS `activate` (re-create window) and `window-all-closed` (quit on non-macOS)
- Open external links in the system browser

### `electron/preload.ts`

Exposes a tiny `window.desktopApp` bridge to the renderer via `contextBridge`:

```typescript
window.desktopApp?.isDesktop; // true
window.desktopApp?.platform; // 'darwin' | 'win32' | 'linux'
```

Type declarations live in `src/types/desktop.d.ts`.

### `electron/init-db.ts`

Production-only database bootstrapper. Uses raw `better-sqlite3` SQL (no Prisma CLI needed at runtime):

- Creates all tables with `IF NOT EXISTS`
- Enables WAL mode and foreign keys
- Seeds the default admin user (`admin` / `admin123`)

### `electron/seed.ts`

Development seed script. Uses Prisma client + `@prisma/adapter-better-sqlite3` to `upsert` the admin user. Runs under system Node.js (not Electron) to avoid ABI conflicts.

### `electron/prisma/schema.prisma`

Mirrors the PostgreSQL schema in `src/modules/infrastructure/prisma/schema.prisma` but adapted for SQLite:

- `provider = "sqlite"` instead of `"postgresql"`
- No `@db.Uuid`, `@db.VarChar`, `@db.Decimal`, `@db.Text`, `@db.Date` annotations
- `Decimal` fields use SQLite's generic `DECIMAL` affinity

### `electron-builder.yml`

electron-builder configuration. Defines:

- App metadata (ID, name, copyright)
- Files to include/exclude in the package
- Platform-specific targets and icons
- Entry point (`dist-electron/electron/main.js`)

---

## Dual-Database Architecture

The application supports two database backends via a single Prisma client:

```
DESKTOP_MODE=true  →  SQLite   (via @prisma/adapter-better-sqlite3)
DESKTOP_MODE=false →  PostgreSQL (via @prisma/adapter-pg)
```

The switching logic lives in `src/modules/infrastructure/database/prisma-client.ts`. The `prisma.config.ts` at the project root also detects `DESKTOP_MODE` to select the correct schema file and database URL for Prisma CLI commands.

### SQLite Compatibility Notes

- `mode: 'insensitive'` is not supported by SQLite. Repository queries conditionally omit it when `DESKTOP_MODE=true`. (SQLite is case-insensitive for ASCII by default.)
- PostgreSQL-specific column annotations (`@db.*`) are removed in the SQLite schema.
- Both schemas define identical models, relations, indexes, and table mappings.

---

## Troubleshooting

### ABI Mismatch Error

```
The module was compiled against a different Node.js version using NODE_MODULE_VERSION X.
```

This means `better-sqlite3` was compiled for the wrong runtime. Fix:

```bash
# Rebuild for system Node.js (development)
pnpm rebuild better-sqlite3

# Rebuild for Electron (production builds only)
npx electron-rebuild -m . -o better-sqlite3
```

### Port Already in Use

If `desktop:dev` fails because port 3000 is busy:

```bash
pkill -f "next dev"
rm -f .next/dev/lock
pnpm desktop:dev
```

### Database Reset

To start fresh with a clean database:

```bash
rm -f electron/dev.db electron/dev.db-wal electron/dev.db-journal
DESKTOP_MODE=true DATABASE_URL="file:./electron/dev.db" pnpm desktop:db:push
pnpm desktop:seed
```
