import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { and, eq, gt } from 'drizzle-orm';
import { requireDb } from '../src/db/index.ts';
import { sessions, users } from '../src/db/schema.ts';

export const SESSION_COOKIE_NAME = 'solanki_session';
const SHORT_SESSION_MS = 12 * 60 * 60 * 1000; // 12 hours
const LONG_SESSION_MS = 14 * 24 * 60 * 60 * 1000; // 14 days (Remember Me)

export interface SafeUser {
  id: string;
  fullName: string;
  email: string;
  role: 'admin';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: SafeUser;
      sessionId?: string;
    }
  }
}

const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1, keylen: 64 };

export async function hashPassword(plain: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(
      plain,
      salt,
      SCRYPT_PARAMS.keylen,
      { N: SCRYPT_PARAMS.N, r: SCRYPT_PARAMS.r, p: SCRYPT_PARAMS.p },
      (err, key) => {
        if (err) reject(err);
        else resolve(key);
      }
    );
  });
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

export async function verifyPassword(plain: string, stored: string): Promise<boolean> {
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const derived = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(
      plain,
      salt,
      expected.length,
      { N: SCRYPT_PARAMS.N, r: SCRYPT_PARAMS.r, p: SCRYPT_PARAMS.p },
      (err, key) => {
        if (err) reject(err);
        else resolve(key);
      }
    );
  });
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function generateOpaqueToken(): string {
  return crypto.randomBytes(32).toString('base64url');
}

export function hashToken(raw: string): string {
  return crypto.createHash('sha256').update(raw, 'utf8').digest('hex');
}

function shouldUseSecureCookie(req: Request): boolean {
  const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  if (proto.includes('https') || req.secure) return true;
  if (process.env.NODE_ENV === 'production') return true;
  const host = String(req.headers.host || '').toLowerCase();
  return !host.startsWith('localhost') && !host.startsWith('127.0.0.1');
}

export function setSessionCookie(
  req: Request,
  res: Response,
  rawToken: string,
  rememberMe: boolean
): void {
  const maxAgeSec = Math.floor((rememberMe ? LONG_SESSION_MS : SHORT_SESSION_MS) / 1000);
  const secure = shouldUseSecureCookie(req);
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${rememberMe ? maxAgeSec : ''}`.replace(/Max-Age=$/, '').trim(),
  ].filter(Boolean);

  if (secure) {
    attrs.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    attrs.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

export function clearSessionCookie(req: Request, res: Response): void {
  const secure = shouldUseSecureCookie(req);
  const attrs = [`${SESSION_COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'Max-Age=0'];
  if (secure) {
    attrs.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    attrs.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

export async function createSession(
  userId: string,
  rememberMe: boolean
): Promise<{ rawToken: string; expiresAt: Date }> {
  const db = requireDb();
  const rawToken = generateOpaqueToken();
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + (rememberMe ? LONG_SESSION_MS : SHORT_SESSION_MS));

  await db.insert(sessions).values({
    userId,
    tokenHash,
    rememberMe,
    expiresAt,
  });

  return { rawToken, expiresAt };
}

export async function destroySessionByToken(rawToken: string | undefined): Promise<void> {
  if (!rawToken) return;
  const db = requireDb();
  await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(rawToken)));
}

export async function destroyAllUserSessions(userId: string): Promise<void> {
  const db = requireDb();
  await db.delete(sessions).where(eq(sessions.userId, userId));
}

export function readSessionToken(req: Request): string | undefined {
  const cookies = (req as Request & { cookies?: Record<string, string> }).cookies;
  const raw = cookies?.[SESSION_COOKIE_NAME];
  return typeof raw === 'string' && raw.length >= 20 ? raw : undefined;
}

export async function resolveSessionUser(
  req: Request
): Promise<{ user: SafeUser; sessionId: string } | null> {
  const rawToken = readSessionToken(req);
  if (!rawToken) return null;

  const db = requireDb();
  const now = new Date();
  const tokenHash = hashToken(rawToken);

  const rows = await db
    .select({
      sessionId: sessions.id,
      id: users.id,
      fullName: users.fullName,
      email: users.email,
      role: users.role,
      isActive: users.isActive,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now)))
    .limit(1);

  const row = rows[0];
  if (!row || !row.isActive || row.role !== 'admin') return null;

  return {
    sessionId: row.sessionId,
    user: {
      id: row.id,
      fullName: row.fullName,
      email: row.email,
      role: 'admin',
      isActive: row.isActive,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    },
  };
}

export function verifyCsrfOrigin(req: Request, res: Response, next: NextFunction): void {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    next();
    return;
  }

  // Allow requests sending the explicit custom header (browsers block cross-origin custom headers without CORS preflight)
  const requestedWith = String(req.headers['x-requested-with'] || '');
  if (requestedWith === 'XMLHttpRequest') {
    next();
    return;
  }

  // Otherwise verify Origin host strictly matches forwarded host or Host header
  const origin = req.headers.origin;
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        next();
        return;
      }
    } catch {
      // Invalid Origin header -> reject
    }
  }

  res.status(403).json({ error: 'Request origin verification failed.' });
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resolved = await resolveSessionUser(req);
    if (!resolved) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    req.authUser = resolved.user;
    req.sessionId = resolved.sessionId;
    next();
  } catch (err) {
    next(err);
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.authUser) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (!req.authUser.isActive || req.authUser.role !== 'admin') {
    res.status(403).json({ error: 'Administrator access required.' });
    return;
  }
  next();
}
