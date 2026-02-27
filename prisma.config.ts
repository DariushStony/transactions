import path from 'node:path';
import { defineConfig } from 'prisma/config';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Detect which schema is being used:
 *  - "desktop" → SQLite  (reads DATABASE_URL which should be file:./desktop/dev.db)
 *  - default   → PostgreSQL (reads DATABASE_URL from .env)
 *
 * The Prisma CLI passes --schema to locate the schema file,
 * but prisma.config.ts always runs first and provides the datasource URL.
 */
const isDesktop = process.env.DESKTOP_MODE === 'true';

const schemaPath = isDesktop
  ? path.join(__dirname, 'electron/prisma/schema.prisma')
  : path.join(__dirname, 'src/modules/infrastructure/prisma/schema.prisma');

const databaseUrl = isDesktop
  ? process.env.DATABASE_URL || 'file:./electron/dev.db'
  : // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    process.env.DATABASE_URL!;

export default defineConfig({
  schema: schemaPath,
  datasource: {
    url: databaseUrl,
  },
});
