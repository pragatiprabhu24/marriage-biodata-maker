import { Router } from 'express';
import { createReadStream } from 'node:fs';
import { z } from 'zod';
import {
  LANGUAGE_CODES, TEMPLATES, biodataContentSchema, biodataTitleSchema, parseBiodataContent,
  type BiodataSummary, type DashboardStats,
} from '@vivahcraft/shared';
import type { Biodata } from '@prisma/client';
import { prisma } from '../db';
import { asyncHandler } from '../utils/asyncHandler';
import { currentUser, requireAuth } from '../middleware/requireAuth';
import { singlePhoto } from '../middleware/imageUpload';
import { getPlan } from '../services/billing';
import { contentTypeFor, copyImage, deleteImage, detectImage, imagePath, imageVersion, saveImage } from '../services/avatars';

export const biodataRouter = Router();
biodataRouter.use(requireAuth);

const AVAILABLE_TEMPLATE_IDS = TEMPLATES.filter((t) => t.status === 'available').map((t) => t.id) as [string, ...string[]];

const createSchema = z.object({
  title: biodataTitleSchema,
  language: z.enum(LANGUAGE_CODES as [string, ...string[]]),
  templateId: z.enum(AVAILABLE_TEMPLATE_IDS),
});
const updateSchema = createSchema.partial().extend({ content: biodataContentSchema.optional() });

const summary = (b: Biodata): BiodataSummary => ({
  id: b.id,
  title: b.title,
  language: b.language as BiodataSummary['language'],
  templateId: b.templateId,
  downloads: b.downloads,
  createdAt: b.createdAt.toISOString(),
  updatedAt: b.updatedAt.toISOString(),
  content: parseBiodataContent(b.content),
  photoVersion: imageVersion(b.photoFile),
});

/** Every query is scoped to the signed-in owner; other users' biodata is indistinguishable from "not found". */
const owned = (userId: string, id?: string) => ({ userId, deletedAt: null, ...(id ? { id } : {}) });

async function findOwned(userId: string, id: string) {
  return prisma.biodata.findFirst({ where: owned(userId, id) });
}

const notFound = (res: import('express').Response) => res.status(404).json({ error: { message: 'Biodata not found.' } });

biodataRouter.get('/stats', asyncHandler(async (req, res) => {
  const userId = currentUser(req).id;
  const agg = await prisma.biodata.aggregate({ where: owned(userId), _count: true, _sum: { downloads: true } });
  const stats: DashboardStats = { savedBiodata: agg._count, totalDownloads: agg._sum.downloads ?? 0, plan: await getPlan(userId) };
  res.json({ data: stats });
}));

biodataRouter.get('/', asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 50, 100);
  const rows = await prisma.biodata.findMany({ where: owned(currentUser(req).id), orderBy: { updatedAt: 'desc' }, take: limit });
  res.json({ data: rows.map(summary) });
}));

biodataRouter.post('/', asyncHandler(async (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { message: 'Please give your biodata a title and choose a language and template.' } });
    return;
  }
  const row = await prisma.biodata.create({ data: { ...parsed.data, userId: currentUser(req).id } });
  res.status(201).json({ data: summary(row) });
}));

biodataRouter.get('/:id', asyncHandler(async (req, res) => {
  const row = await findOwned(currentUser(req).id, req.params.id!);
  if (!row) return void notFound(res);
  res.json({ data: summary(row) });
}));

/** Used by the editor's autosave: any subset of title, language, template and content. */
biodataRouter.put('/:id', asyncHandler(async (req, res) => {
  const parsed = updateSchema.safeParse(req.body);
  const userId = currentUser(req).id;
  if (!parsed.success) {
    res.status(400).json({ error: { message: 'Some details are not valid. Please check the highlighted fields.' } });
    return;
  }
  if (!(await findOwned(userId, req.params.id!))) return void notFound(res);
  const { content, ...rest } = parsed.data;
  const row = await prisma.biodata.update({
    where: { id: req.params.id },
    data: { ...rest, ...(content ? { content: JSON.stringify(content) } : {}) },
  });
  res.json({ data: summary(row) });
}));

biodataRouter.post('/:id/duplicate', asyncHandler(async (req, res) => {
  const userId = currentUser(req).id;
  const src = await findOwned(userId, req.params.id!);
  if (!src) return void notFound(res);
  const row = await prisma.biodata.create({
    data: {
      userId, title: `${src.title} (copy)`.slice(0, 120), language: src.language, templateId: src.templateId,
      content: src.content, photoFile: await copyImage('biodata', src.photoFile),
    },
  });
  res.status(201).json({ data: summary(row) });
}));

// ---------- Photo ----------

biodataRouter.post('/:id/photo', singlePhoto, asyncHandler(async (req, res) => {
  const userId = currentUser(req).id;
  const row = await findOwned(userId, req.params.id!);
  if (!row) return void notFound(res);
  const kind = req.file ? detectImage(req.file.buffer) : null;
  if (!req.file || !kind) {
    res.status(400).json({ error: { message: 'Please upload a JPG, PNG or WebP image.' } });
    return;
  }
  const stored = await saveImage('biodata', req.file.buffer, kind.ext);
  const updated = await prisma.biodata.update({ where: { id: row.id }, data: { photoFile: stored } });
  await deleteImage('biodata', row.photoFile);
  res.json({ data: summary(updated) });
}));

/** Owner only: biodata photos have no public URL. */
biodataRouter.get('/:id/photo', asyncHandler(async (req, res) => {
  const row = await findOwned(currentUser(req).id, req.params.id!);
  const p = row?.photoFile ? imagePath('biodata', row.photoFile) : null;
  if (!row?.photoFile || !p) {
    res.status(404).json({ error: { message: 'No photo' } });
    return;
  }
  res.setHeader('Content-Type', contentTypeFor(row.photoFile));
  res.setHeader('Cache-Control', 'private, max-age=86400');
  createReadStream(p).on('error', () => res.status(404).end()).pipe(res);
}));

biodataRouter.delete('/:id/photo', asyncHandler(async (req, res) => {
  const row = await findOwned(currentUser(req).id, req.params.id!);
  if (!row) return void notFound(res);
  const updated = await prisma.biodata.update({ where: { id: row.id }, data: { photoFile: null } });
  await deleteImage('biodata', row.photoFile);
  res.json({ data: summary(updated) });
}));

// ---------- Delete ----------

/** Soft delete: hidden immediately everywhere, kept briefly so accidental deletes can be recovered by support. */
biodataRouter.delete('/:id', asyncHandler(async (req, res) => {
  const userId = currentUser(req).id;
  const result = await prisma.biodata.updateMany({ where: owned(userId, req.params.id), data: { deletedAt: new Date() } });
  if (result.count === 0) return void notFound(res);
  res.json({ data: { ok: true } });
}));

/** Danger zone: permanently erase all of the user's biodata, including photos. */
biodataRouter.delete('/', asyncHandler(async (req, res) => {
  if (req.body?.confirm !== 'DELETE') {
    res.status(400).json({ error: { message: 'Type DELETE to confirm.' } });
    return;
  }
  const userId = currentUser(req).id;
  const photos = await prisma.biodata.findMany({ where: { userId, photoFile: { not: null } }, select: { photoFile: true } });
  const result = await prisma.biodata.deleteMany({ where: { userId } });
  await Promise.all(photos.map((p) => deleteImage('biodata', p.photoFile)));
  res.json({ data: { deleted: result.count } });
}));
