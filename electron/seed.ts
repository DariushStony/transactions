/**
 * Desktop Seed Script
 *
 * Seeds the default admin user into the desktop SQLite database.
 * Runs under system Node.js (not Electron) to avoid ABI conflicts.
 *
 * Usage: pnpm desktop:seed
 */

import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import bcrypt from 'bcryptjs';

const dbUrl = process.env.DATABASE_URL || 'file:./electron/dev.db';
const dbPath = dbUrl.replace(/^file:/, '');

const adapter = new PrismaBetterSqlite3({ url: dbPath });
const prisma = new PrismaClient({ adapter });

async function main() {
  const username = 'admin';
  const password = 'admin123';

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.adminUser.upsert({
    where: { username },
    update: { passwordHash },
    create: {
      username,
      passwordHash,
    },
  });

  // eslint-disable-next-line no-console
  console.log(`✅ Admin user seeded: ${username} / ${password} (ID: ${admin.id})`);
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
