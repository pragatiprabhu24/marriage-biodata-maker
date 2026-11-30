import { Router } from 'express';
import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { emailSchema, nameSchema, passwordSchema, safeRedirectPath, type AuthProviders } from '@vivahcraft/shared';
import { env } from '../config/env';
import { prisma } from '../db';
import { asyncHandler } from '../utils/asyncHandler';
import { currentUser, requireAuth } from '../middleware/requireAuth';
import { endSession, startSession } from '../services/session';
import { toSessionUser } from '../services/users';
import { sendMail } from '../services/mailer';

export const authRouter = Router();

// Brute-force protection for credential endpoints only (not /me, which every page load calls).
const credentialLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 20, standardHeaders: true, legacyHeaders: false,
  message: { error: { message: 'Too many attempts. Please wait a few minutes and try again.' } } });

export const BCRYPT_ROUNDS = 12;
// Valid hash compared when the email is unknown, so timing does not reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', BCRYPT_ROUNDS);
const RESET_TTL_MS = 30 * 60_000;

const registerSchema = z.object({ name: nameSchema, email: emailSchema, password: passwordSchema, acceptTerms: z.literal(true) });
const loginSchema = z.object({ email: emailSchema, password: z.string().min(1).max(128) });

const hashToken = (raw: string) => createHash('sha256').update(raw).digest('hex');

authRouter.get('/providers', (_req, res) => {
  const providers: AuthProviders = { google: env.googleEnabled };
  res.json({ data: providers });
});

authRouter.post('/register', credentialLimiter, asyncHandler(async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { message: 'Please check your details. Passwords need 8+ characters with letters and numbers.' } });
    return;
  }
  const { name, email, password } = parsed.data;
  if (await prisma.user.findUnique({ where: { email } })) {
    res.status(409).json({ error: { message: 'An account with this email already exists. Try logging in.' } });
    return;
  }
  const user = await prisma.user.create({ data: { name, email, passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS) } });
  startSession(res, user);
  res.status(201).json({ data: { user: await toSessionUser(user) } });
}));

authRouter.post('/login', credentialLimiter, asyncHandler(async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  const invalid = () => res.status(401).json({ error: { message: 'Incorrect email or password.' } });
  if (!parsed.success) return invalid();
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  const ok = await bcrypt.compare(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || user.deletedAt || !user.passwordHash || !ok) return invalid();
  startSession(res, user);
  res.json({ data: { user: await toSessionUser(user) } });
}));

authRouter.post('/logout', (_req, res) => {
  endSession(res);
  res.json({ data: { ok: true } });
});

/** Invalidates every session (all devices), then signs this device back in. */
authRouter.post('/logout-all', requireAuth, asyncHandler(async (req, res) => {
  const user = await prisma.user.update({ where: { id: currentUser(req).id }, data: { tokenVersion: { increment: 1 } } });
  startSession(res, user);
  res.json({ data: { ok: true } });
}));

authRouter.get('/me', requireAuth, asyncHandler(async (req, res) => {
  res.json({ data: { user: await toSessionUser(currentUser(req)) } });
}));

// ---------- Password reset ----------

authRouter.post('/forgot-password', credentialLimiter, asyncHandler(async (req, res) => {
  const parsed = z.object({ email: emailSchema }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { message: 'Enter a valid email address.' } });
    return;
  }
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (user && !user.deletedAt) {
    const raw = randomBytes(32).toString('hex');
    await prisma.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } });
    await prisma.passwordResetToken.create({ data: { userId: user.id, tokenHash: hashToken(raw), expiresAt: new Date(Date.now() + RESET_TTL_MS) } });
    const link = `${env.APP_URL}/reset-password?token=${raw}`;
    // Not awaited: response time must not reveal whether the account exists.
    sendMail({
      to: user.email,
      subject: 'Reset your VivahCraft password',
      text: `Hi ${user.name},\n\nUse this link to choose a new password. It expires in 30 minutes:\n${link}\n\nIf you did not ask for this, you can ignore this email.`,
      html: `<p>Hi ${escapeHtml(user.name)},</p><p>Use this link to choose a new password. It expires in 30 minutes:</p><p><a href="${link}">Reset password</a></p><p>If you did not ask for this, you can ignore this email.</p>`,
    }).catch((e: Error) => console.error('[mail] reset email failed:', e.message));
  }
  res.json({ data: { ok: true } });
}));

async function findResetToken(raw: unknown) {
  if (typeof raw !== 'string' || !/^[a-f0-9]{64}$/.test(raw)) return { status: 'invalid' as const };
  const token = await prisma.passwordResetToken.findUnique({ where: { tokenHash: hashToken(raw) }, include: { user: true } });
  if (!token || token.usedAt || token.user.deletedAt) return { status: 'invalid' as const };
  if (token.expiresAt < new Date()) return { status: 'expired' as const };
  return { status: 'valid' as const, token };
}

authRouter.get('/reset-password/validate', asyncHandler(async (req, res) => {
  const result = await findResetToken(req.query.token);
  res.json({ data: { status: result.status } });
}));

authRouter.post('/reset-password', credentialLimiter, asyncHandler(async (req, res) => {
  const parsed = z.object({ token: z.string(), password: passwordSchema }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { message: 'Passwords need 8+ characters with letters and numbers.' } });
    return;
  }
  const result = await findResetToken(parsed.data.token);
  if (result.status !== 'valid') {
    res.status(400).json({ error: { code: result.status, message: result.status === 'expired' ? 'This reset link has expired.' : 'This reset link is not valid.' } });
    return;
  }
  const passwordHash = await bcrypt.hash(parsed.data.password, BCRYPT_ROUNDS);
  const [user] = await prisma.$transaction([
    prisma.user.update({ where: { id: result.token.userId }, data: { passwordHash, tokenVersion: { increment: 1 } } }),
    prisma.passwordResetToken.update({ where: { id: result.token.id }, data: { usedAt: new Date() } }),
    prisma.passwordResetToken.deleteMany({ where: { userId: result.token.userId, usedAt: null } }),
  ]);
  startSession(res, user);
  res.json({ data: { user: await toSessionUser(user) } });
}));

// ---------- Google OAuth (authorization code flow) ----------

const OAUTH_COOKIE = 'vc_oauth';

authRouter.get('/google', (req, res) => {
  if (!env.googleEnabled) {
    res.status(404).json({ error: { message: 'Google sign-in is not configured.' } });
    return;
  }
  const state = randomBytes(16).toString('hex');
  const returnTo = safeRedirectPath(req.query.returnTo);
  res.cookie(OAUTH_COOKIE, jwt.sign({ state, returnTo }, env.JWT_SECRET, { expiresIn: '10m' }), {
    httpOnly: true, sameSite: 'lax', secure: env.isProd, maxAge: 10 * 60_000, path: '/api/auth/google',
  });
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID!, redirect_uri: env.GOOGLE_REDIRECT_URI, response_type: 'code',
    scope: 'openid email profile', state, prompt: 'select_account',
  }).toString();
  res.redirect(url.toString());
});

authRouter.get('/google/callback', asyncHandler(async (req, res) => {
  const fail = () => res.redirect(`${env.APP_URL}/login?error=google`);
  if (!env.googleEnabled) return fail();

  let saved: { state: string; returnTo: string };
  try {
    saved = jwt.verify(String(req.cookies?.[OAUTH_COOKIE] ?? ''), env.JWT_SECRET) as typeof saved;
  } catch {
    return fail();
  }
  res.clearCookie(OAUTH_COOKIE, { path: '/api/auth/google' });
  if (!saved.state || req.query.state !== saved.state || typeof req.query.code !== 'string') return fail();

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code: req.query.code, client_id: env.GOOGLE_CLIENT_ID!, client_secret: env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: env.GOOGLE_REDIRECT_URI, grant_type: 'authorization_code',
    }),
  });
  if (!tokenRes.ok) return fail();
  const { access_token } = (await tokenRes.json()) as { access_token?: string };
  const infoRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: `Bearer ${access_token}` } });
  if (!infoRes.ok) return fail();
  const info = (await infoRes.json()) as { sub?: string; email?: string; email_verified?: boolean; name?: string };
  if (!info.sub || !info.email || !info.email_verified) return fail();

  const email = info.email.toLowerCase();
  let user = await prisma.user.findUnique({ where: { googleId: info.sub } });
  if (!user) {
    const byEmail = await prisma.user.findUnique({ where: { email } });
    user = byEmail
      ? await prisma.user.update({ where: { id: byEmail.id }, data: { googleId: info.sub, emailVerified: true } })
      : await prisma.user.create({ data: { email, name: info.name?.slice(0, 100) || email.split('@')[0]!, googleId: info.sub, emailVerified: true } });
  }
  if (user.deletedAt) return fail();
  startSession(res, user);
  res.redirect(`${env.APP_URL}${safeRedirectPath(saved.returnTo)}`);
}));

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
