import type { NextFunction, Request, Response } from 'express';
import type { User } from '@prisma/client';
import { prisma } from '../db';
import { endSession, readSession, SESSION_COOKIE } from '../services/session';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

/**
 * Rejects the request unless it carries a valid session for an existing account
 * whose tokenVersion still matches (password changes and "sign out everywhere" bump it).
 */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const claims = readSession(req.cookies?.[SESSION_COOKIE] as string | undefined);
  const reject = () => {
    endSession(res);
    res.status(401).json({ error: { message: 'Please log in to continue.' } });
  };
  if (!claims) return reject();

  prisma.user
    .findUnique({ where: { id: claims.sub } })
    .then((user) => {
      if (!user || user.deletedAt || user.tokenVersion !== claims.v) return reject();
      req.user = user;
      next();
    })
    .catch(next);
}

/** For handlers behind requireAuth. */
export function currentUser(req: Request): User {
  if (!req.user) throw new Error('requireAuth must run before this handler');
  return req.user;
}
