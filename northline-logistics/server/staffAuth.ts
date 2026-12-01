import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';

export const STAFF_SESSION_COOKIE = 'northline_staff_session';
const SESSION_DURATION_SECONDS = 60 * 60 * 12;

function getSessionSecret(): string | null {
  const secret = process.env.NORTHLINE_SESSION_SECRET?.trim();
  return secret && secret.length >= 32 ? secret : null;
}

function safeEqual(left: string, right: string): boolean {
  const a = createHash('sha256').update(left).digest();
  const b = createHash('sha256').update(right).digest();
  return timingSafeEqual(a, b);
}

function signatureFor(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

export function isStaffPasswordConfigured(): boolean {
  return Boolean(process.env.NORTHLINE_ADMIN_PASSWORD?.trim() && getSessionSecret());
}

export function validateStaffPassword(candidate: string): boolean {
  const password = process.env.NORTHLINE_ADMIN_PASSWORD;
  return Boolean(password && password.length >= 12 && safeEqual(candidate, password));
}

export function createStaffSessionToken(): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;
  const payload = Buffer.from(
    JSON.stringify({ sub: 'northline-staff', role: 'admin', exp: Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS })
  ).toString('base64url');
  return `${payload}.${signatureFor(payload, secret)}`;
}

export function hasStaffSession(req: Request): boolean {
  const secret = getSessionSecret();
  if (!secret) return false;
  const cookieHeader = req.headers.cookie ?? '';
  const token = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${STAFF_SESSION_COOKIE}=`))
    ?.slice(STAFF_SESSION_COOKIE.length + 1);
  if (!token) return false;

  const [payload, signature] = token.split('.');
  if (!payload || !signature || !safeEqual(signature, signatureFor(payload, secret))) return false;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string;
      role?: string;
      exp?: number;
    };
    return decoded.sub === 'northline-staff' && decoded.role === 'admin' &&
      typeof decoded.exp === 'number' && decoded.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export function requireStaff(req: Request, res: Response, next: NextFunction): void {
  if (hasStaffSession(req)) {
    next();
    return;
  }
  res.status(401).json({ error: 'Staff sign-in is required for this operation.' });
}

export function setStaffSessionCookie(res: Response, token: string): void {
  const production = process.env.NODE_ENV === 'production';
  res.cookie(STAFF_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: production,
    sameSite: production ? 'none' : 'lax',
    path: '/',
    maxAge: SESSION_DURATION_SECONDS * 1000,
  });
}

export function clearStaffSessionCookie(res: Response): void {
  const production = process.env.NODE_ENV === 'production';
  res.clearCookie(STAFF_SESSION_COOKIE, {
    httpOnly: true,
    secure: production,
    sameSite: production ? 'none' : 'lax',
    path: '/',
  });
}
