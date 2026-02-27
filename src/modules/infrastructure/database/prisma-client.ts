import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

/**
 * Prisma Client Singleton
 *
 * Prevents multiple PrismaClient instances in development
 * (Next.js hot reloading creates new modules on each reload).
 *
 * Supports two modes:
 *  - **Web**:     PostgreSQL via @prisma/adapter-pg (default)
 *  - **Desktop**: SQLite via @prisma/adapter-better-sqlite3
 *
 * Set DESKTOP_MODE=true to enable the embedded SQLite backend.
 */

const isDesktopMode = process.env.DESKTOP_MODE === 'true';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient(): PrismaClient {
  const logLevels: Array<'query' | 'error' | 'warn'> =
    process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'];

  // ── Desktop (SQLite) ────────────────────────────────
  if (isDesktopMode) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');

    const dbUrl = process.env.DATABASE_URL || 'file:./electron/dev.db';
    // Strip the "file:" prefix for better-sqlite3
    const dbPath = dbUrl.replace(/^file:/, '');
    const adapter = new PrismaBetterSqlite3({ url: dbPath });

    return new PrismaClient({
      adapter,
      log: logLevels,
    });
  }

  // ── Web (PostgreSQL) ────────────────────────────────
  const pool = new pg.Pool({
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    connectionString: process.env.DATABASE_URL!,
  });
  const adapter = new PrismaPg(pool);

  return new PrismaClient({
    adapter,
    log: logLevels,
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
