import { Router } from 'express';
import { createReadStream } from 'node:fs';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { LANGUAGE_CODES, nameSchema, passwordSchema } from '@vivahcraft/shared';
import { prisma } from '../db';
import { asyncHandler } from '../utils/asyncHandler';
import { currentUser, requireAuth } from '../middleware/requireAuth';
import { endSession, startSession } from '../services/session';
import { toSessionUser } from '../services/users';
import { AVATAR_MAX_BYTES, avatarPath, contentTypeFor, deleteAvatar, detectImage, saveAvatar } from '../services/avatars';
import { BCRYPT_ROUNDS } from './auth';

export const userRouter = Router();
userRouter.use(requireAuth);

const sensitiveLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 10, standardHeaders: true, legacyHeaders: false,
  message: { error: { message: 'Too many attempts. Please wait a few minutes and try again.' } } });

const langSchema = z.enum(LANGUAGE_CODES as [string, ...string[]]).nullable();
const profileSchema = z.object({
  name: nameSchema.optional(),
  preferredUiLanguage: langSchema.optional(),
  preferredBiodataLanguage: langSchema.optional(),
});

userRouter.get('/profile', asyncHandler(async (req, res) => {
  res.json({ data: { user: await toSessionUser(currentUser(req)) } });
}));

userRouter.put('/profile', asyncHandler(async (req, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { message: 'Please check your details.' } });
    return;
  }
  const user = await prisma.user.update({ where: { id: currentUser(req).id }, data: parsed.data });
  res.json({ data: { user: await toSessionUser(user) } });
}));

// ---------- Profile photo ----------

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: AVATAR_MAX_BYTES, files: 1 } });

userRouter.post('/avatar', (req, res, next) => {
  upload.single('photo')(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
      res.status(413).json({ error: { message: 'Photo must be 2 MB or smaller.' } });
      return;
    }
    if (err) return next(err);
    next();
  });
}, asyncHandler(async (req, res) => {
  const file = req.file;
  const kind = file ? detectImage(file.buffer) : null;
  if (!file || !kind) {
    res.status(400).json({ error: { message: 'Please upload a JPG, PNG or WebP image.' } });
    return;
  }
  const me = currentUser(req);
  const stored = await saveAvatar(file.buffer, kind.ext);
  const user = await prisma.user.update({ where: { id: me.id }, data: { avatarFile: stored } });
  await deleteAvatar(me.avatarFile);
  res.json({ data: { user: await toSessionUser(user) } });
}));

/** Own photo only, behind auth: there is no public URL for profile photos. */
userRouter.get('/avatar', (req, res) => {
  const file = currentUser(req).avatarFile;
  const p = file ? avatarPath(file) : null;
  if (!file || !p) {
    res.status(404).json({ error: { message: 'No photo' } });
    return;
  }
  res.setHeader('Content-Type', contentTypeFor(file));
  res.setHeader('Cache-Control', 'private, max-age=86400');
  createReadStream(p).on('error', () => res.status(404).end()).pipe(res);
});

userRouter.delete('/avatar', asyncHandler(async (req, res) => {
  const me = currentUser(req);
  const user = await prisma.user.update({ where: { id: me.id }, data: { avatarFile: null } });
  await deleteAvatar(me.avatarFile);
  res.json({ data: { user: await toSessionUser(user) } });
}));

// ---------- Password ----------

userRouter.put('/password', sensitiveLimiter, asyncHandler(async (req, res) => {
  const parsed = z.object({ currentPassword: z.string().max(128).optional(), newPassword: passwordSchema }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { message: 'New password needs 8+ characters with letters and numbers.' } });
    return;
  }
  const me = currentUser(req);
  // Accounts created with Google have no password yet; they may set one without the current password.
  if (me.passwordHash && !(await bcrypt.compare(parsed.data.currentPassword ?? '', me.passwordHash))) {
    res.status(400).json({ error: { message: 'Your current password is incorrect.' } });
    return;
  }
  const user = await prisma.user.update({
    where: { id: me.id },
    data: { passwordHash: await bcrypt.hash(parsed.data.newPassword, BCRYPT_ROUNDS), tokenVersion: { increment: 1 } },
  });
  startSession(res, user); // other devices are signed out by the tokenVersion bump
  res.json({ data: { user: await toSessionUser(user) } });
}));

// ---------- Danger zone ----------

/** Permanently deletes the account, its biodata and photo. Requires re-authentication. */
userRouter.delete('/', sensitiveLimiter, asyncHandler(async (req, res) => {
  const parsed = z.object({ password: z.string().max(128).optional(), confirm: z.literal('DELETE') }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { message: 'Type DELETE to confirm.' } });
    return;
  }
  const me = currentUser(req);
  if (me.passwordHash && !(await bcrypt.compare(parsed.data.password ?? '', me.passwordHash))) {
    res.status(400).json({ error: { message: 'Your password is incorrect.' } });
    return;
  }
  await prisma.user.delete({ where: { id: me.id } }); // cascades to biodata, tokens and payment rows
  await deleteAvatar(me.avatarFile);
  endSession(res);
  res.json({ data: { ok: true } });
}));
