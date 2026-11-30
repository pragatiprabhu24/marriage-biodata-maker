import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';

const SAFE = new Set(['GET', 'HEAD', 'OPTIONS']);
const DEV_LOCALHOST = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/;

/**
 * CSRF defence in depth (the session cookie is already SameSite=Lax):
 * state-changing requests that carry an Origin header must come from an allowed origin.
 */
export function originCheck(req: Request, res: Response, next: NextFunction) {
  if (SAFE.has(req.method)) return next();
  const origin = req.headers.origin;
  if (!origin) return next(); // non-browser clients, same-origin navigations
  const allowed = env.corsOrigins.includes(origin) || (!env.isProd && DEV_LOCALHOST.test(origin));
  if (allowed) return next();
  res.status(403).json({ error: { message: 'Request blocked.' } });
}

export function isAllowedOrigin(origin: string | undefined): boolean {
  if (!origin) return true;
  return env.corsOrigins.includes(origin) || (!env.isProd && DEV_LOCALHOST.test(origin));
}
