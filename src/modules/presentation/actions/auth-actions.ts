'use server';

import bcrypt from 'bcryptjs';
import { prisma } from '@/modules/infrastructure/database/prisma-client';
import { createSession, destroySession } from '@/lib/auth/session';

type AuthResult = { success: true } | { success: false; error: string };

// ─── Simple in-memory rate limiter ──────────────────
// Prevents brute-force login attempts
const loginAttempts = new Map<string, { count: number; lastAttempt: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(key);

  if (!entry || now - entry.lastAttempt > WINDOW_MS) {
    loginAttempts.set(key, { count: 1, lastAttempt: now });
    return false;
  }

  entry.count++;
  entry.lastAttempt = now;

  if (entry.count > MAX_ATTEMPTS) {
    return true;
  }

  return false;
}

function clearRateLimit(key: string): void {
  loginAttempts.delete(key);
}

export async function login(formData: FormData): Promise<AuthResult> {
  const username = formData.get('username') as string;
  const password = formData.get('password') as string;

  if (!username || !password) {
    return { success: false, error: 'Username and password are required' };
  }

  // Rate limit by username
  if (isRateLimited(username)) {
    return {
      success: false,
      error: 'Too many login attempts. Please try again in 15 minutes.',
    };
  }

  try {
    const admin = await prisma.adminUser.findUnique({
      where: { username },
    });

    if (!admin) {
      return { success: false, error: 'Invalid credentials' };
    }

    const isValid = await bcrypt.compare(password, admin.passwordHash);

    if (!isValid) {
      return { success: false, error: 'Invalid credentials' };
    }

    // Successful login — clear rate limit
    clearRateLimit(username);

    await createSession({
      userId: admin.id,
      username: admin.username,
    });

    return { success: true };
  } catch (error) {
    console.error('Login error:', error);
    return { success: false, error: 'An unexpected error occurred' };
  }
}

export async function logout(): Promise<void> {
  await destroySession();
}
