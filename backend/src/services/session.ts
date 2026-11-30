import type { Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export const SESSION_COOKIE = 'vc_session';
const SESSION_DAYS = 7;

interface SessionClaims { sub: string; v: number }

/** Issues the HTTP-only session cookie. `v` is the user's tokenVersion at sign-in. */
export function startSession(res: Response, user: { id: string; tokenVersion: number }) {
  const claims: SessionClaims = { sub: user.id, v: user.tokenVersion };
  const token = jwt.sign(claims, env.JWT_SECRET, { expiresIn: `${SESSION_DAYS}d` });
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd,
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function endSession(res: Response) {
  res.clearCookie(SESSION_COOKIE, { path: '/', httpOnly: true, sameSite: 'lax', secure: env.isProd });
}

export function readSession(token: string | undefined): SessionClaims | null {
  if (!token) return null;
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as Partial<SessionClaims>;
    if (typeof payload.sub !== 'string') return null;
    return { sub: payload.sub, v: typeof payload.v === 'number' ? payload.v : 0 };
  } catch {
    return null;
  }
}
