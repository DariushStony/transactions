/**
 * Desktop Database Initialization
 *
 * Creates SQLite tables and seeds the admin user on first launch.
 * Used by the Electron main process when the database file does not yet exist.
 * This avoids requiring the Prisma CLI at runtime in the packaged app.
 */

import Database from 'better-sqlite3';
import { hashSync } from 'bcryptjs';
import { randomUUID } from 'node:crypto';

const CREATE_TABLES_SQL = `
  CREATE TABLE IF NOT EXISTS persons (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS accounts (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    card_number TEXT NOT NULL,
    bank_name TEXT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS persons_on_accounts (
    person_id TEXT NOT NULL,
    account_id TEXT NOT NULL,
    PRIMARY KEY (person_id, account_id),
    FOREIGN KEY (person_id) REFERENCES persons(id) ON DELETE CASCADE,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL UNIQUE,
    color TEXT NOT NULL,
    icon TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    amount DECIMAL NOT NULL,
    category_id TEXT NOT NULL,
    actual_account_id TEXT NOT NULL,
    intended_account_id TEXT,
    transaction_date DATETIME NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id),
    FOREIGN KEY (actual_account_id) REFERENCES accounts(id),
    FOREIGN KEY (intended_account_id) REFERENCES accounts(id)
  );

  CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(transaction_date);
  CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category_id);
  CREATE INDEX IF NOT EXISTS idx_transactions_actual_account ON transactions(actual_account_id);
  CREATE INDEX IF NOT EXISTS idx_transactions_intended_account ON transactions(intended_account_id);

  CREATE TABLE IF NOT EXISTS settlements (
    id TEXT PRIMARY KEY NOT NULL,
    transaction_id TEXT NOT NULL UNIQUE,
    from_account_id TEXT NOT NULL,
    to_account_id TEXT NOT NULL,
    amount DECIMAL NOT NULL,
    is_confirmed BOOLEAN NOT NULL DEFAULT 0,
    confirmed_at DATETIME,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE,
    FOREIGN KEY (from_account_id) REFERENCES accounts(id),
    FOREIGN KEY (to_account_id) REFERENCES accounts(id)
  );

  CREATE INDEX IF NOT EXISTS idx_settlements_from ON settlements(from_account_id);
  CREATE INDEX IF NOT EXISTS idx_settlements_to ON settlements(to_account_id);
  CREATE INDEX IF NOT EXISTS idx_settlements_confirmed ON settlements(is_confirmed);

  CREATE TABLE IF NOT EXISTS admin_users (
    id TEXT PRIMARY KEY NOT NULL,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`;

/**
 * Initialise the SQLite database: create tables + seed admin user.
 * Safe to call multiple times (uses IF NOT EXISTS / UPSERT).
 */
export function initializeDatabase(dbPath: string): void {
  const db = new Database(dbPath);

  // Enable WAL mode for better concurrent read performance
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  // Create all tables
  db.exec(CREATE_TABLES_SQL);

  // Seed default admin user if not present
  const existing = db.prepare('SELECT id FROM admin_users WHERE username = ?').get('admin') as
    | { id: string }
    | undefined;

  if (!existing) {
    const passwordHash = hashSync('admin123', 12);
    db.prepare(
      `INSERT INTO admin_users (id, username, password_hash, created_at, updated_at) VALUES (?, ?, ?, datetime('now'), datetime('now'))`,
    ).run(randomUUID(), 'admin', passwordHash);

    // eslint-disable-next-line no-console
    console.log('[desktop] Admin user seeded: admin / admin123');
  }

  db.close();
  // eslint-disable-next-line no-console
  console.log('[desktop] Database initialised at', dbPath);
}
