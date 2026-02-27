/**
 * Electron Main Process
 *
 * Launches the Family Financial Settlement desktop application.
 * In development it connects to the Next.js dev server.
 * In production it starts the standalone Next.js server as a child process.
 */

import { app, BrowserWindow, shell, utilityProcess, type UtilityProcess } from 'electron';
import path from 'node:path';
import { existsSync } from 'node:fs';

let mainWindow: BrowserWindow | null = null;
let serverProcess: UtilityProcess | null = null;

const isDev = !app.isPackaged;
const PORT = isDev ? 3000 : 3456; // Use a different port in production to avoid conflicts

// ─── Paths ─────────────────────────────────────────────
function getDbPath(): string {
  if (isDev) {
    return path.join(__dirname, '..', 'electron', 'dev.db');
  }
  return path.join(app.getPath('userData'), 'family-settlement.db');
}

function getAppRoot(): string {
  return isDev ? path.join(__dirname, '..') : app.getAppPath();
}

// ─── Database ──────────────────────────────────────────
function ensureDatabase(): void {
  const dbPath = getDbPath();

  // In production (packaged app) — initialise SQLite via better-sqlite3.
  // In dev mode the DB is managed by `prisma db push` + `pnpm desktop:seed`
  // which run under system Node.js (to avoid ABI mismatch with Electron).
  if (!isDev) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { initializeDatabase } = require('./init-db');
    initializeDatabase(dbPath);
  }

  // Set environment variable for Prisma / Next.js
  process.env.DATABASE_URL = `file:${dbPath}`;
  process.env.DESKTOP_MODE = 'true';
  process.env.JWT_SECRET = 'desktop-local-secret-key';
}

// ─── Next.js Server (production only) ──────────────────
function startProductionServer(): Promise<void> {
  return new Promise((resolve, reject) => {
    const serverPath = path.join(getAppRoot(), '.next', 'standalone', 'server.js');

    if (!existsSync(serverPath)) {
      reject(new Error(`Next.js standalone server not found at ${serverPath}`));
      return;
    }

    const env: Record<string, string> = {
      PORT: String(PORT),
      HOSTNAME: '127.0.0.1',
      NODE_ENV: 'production',
      DATABASE_URL: process.env.DATABASE_URL ?? '',
      DESKTOP_MODE: 'true',
      JWT_SECRET: process.env.JWT_SECRET ?? 'desktop-local-secret-key',
    };

    // utilityProcess.fork runs in a hidden helper — no dock icon on macOS
    serverProcess = utilityProcess.fork(serverPath, [], {
      env,
      cwd: path.join(getAppRoot(), '.next', 'standalone'),
      stdio: 'pipe',
    });

    let resolved = false;

    serverProcess.stdout?.on('data', (data: Buffer) => {
      const msg = data.toString();
      // eslint-disable-next-line no-console
      console.log('[server]', msg);

      if (!resolved && (msg.includes('Ready') || msg.includes('started server'))) {
        resolved = true;
        resolve();
      }
    });

    serverProcess.stderr?.on('data', (data: Buffer) => {
      console.error('[server:err]', data.toString());
    });

    serverProcess.on('spawn', () => {
      // eslint-disable-next-line no-console
      console.log('[desktop] Next.js server process spawned');
    });

    serverProcess.on('exit', (code) => {
      // eslint-disable-next-line no-console
      console.log('[desktop] Next.js server exited with code', code);
      if (!resolved) {
        resolved = true;
        reject(new Error(`Server exited with code ${code}`));
      }
    });

    // Resolve after timeout regardless (server may not print "Ready")
    setTimeout(() => {
      if (!resolved) {
        resolved = true;
        resolve();
      }
    }, 8000);
  });
}

// ─── Window ────────────────────────────────────────────
async function createWindow(): Promise<void> {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: 'Family Financial Settlement',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    show: false, // Show after content loads to avoid flash
  });

  // Open external links in the system browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
    mainWindow?.focus();
  });

  await mainWindow.loadURL(`http://127.0.0.1:${PORT}`);

  if (isDev) {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// ─── App Lifecycle ─────────────────────────────────────
app.whenReady().then(async () => {
  ensureDatabase();

  if (!isDev) {
    await startProductionServer();
  }

  await createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (serverProcess) {
    serverProcess.kill();
    serverProcess = null;
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  if (serverProcess) {
    serverProcess.kill();
    serverProcess = null;
  }
});
