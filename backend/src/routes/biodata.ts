import { Router } from 'express';
import { z } from 'zod';
import { LANGUAGE_CODES, TEMPLATES, type BiodataSummary, type DashboardStats } from '@vivahcraft/shared';
import type { Biodata } from '@prisma/client';
import { prisma } from '../db';
import { asyncHandler } from '../utils/asyncHandler';
import { currentUser, requireAuth } from '../middleware/requireAuth';
import { getPlan } from '../services/billing';

export const biodataRouter = Router();
biodataRouter.use(requireAuth);

const AVAILABLE_TEMPLATE_IDS = TEMPLATES.filter((t) => t.status === 'available').map((t) => t.id) as [string, ...string[]];

const createSchema = z.object({
  title: z.string().trim().min(1).max(120),
  language: z.enum(LANGUAGE_CODES as [string, ...string[]]),
  templateId: z.enum(AVAILABLE_TEMPLATE_IDS),
});
const updateSchema = createSchema.partial();

const summary = (b: Biodata): BiodataSummary => ({
  id: b.id,
  title: b.title,
  language: b.language as BiodataSummary['language'],
  templateId: b.templateId,
  downloads: b.downloads,
  createdAt: b.createdAt.toISOString(),
  updatedAt: b.updatedAt.toISOString(),
});

/** Every query is scoped to the signed-in owner; other users' biodata is indistinguishable from "not found". */
const owned = (userId: string, id?: string) => ({ userId, deletedAt: null, ...(id ? { id } : {}) });

async function findOwned(userId: string, id: string) {
  return prisma.biodata.findFirst({ where: owned(userId, id) });
}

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
  if (!row) {
    res.status(404).json({ error: { message: 'Biodata not found.' } });
    return;
  }
  res.json({ data: summary(row) });
}));

biodataRouter.put('/:id', asyncHandler(async (req, res) => {
  const parsed = updateSchema.safeParse(req.body);
  const userId = currentUser(req).id;
  if (!parsed.success) {
    res.status(400).json({ error: { message: 'Please check the details.' } });
    return;
  }
  if (!(await findOwned(userId, req.params.id!))) {
    res.status(404).json({ error: { message: 'Biodata not found.' } });
    return;
  }
  const row = await prisma.biodata.update({ where: { id: req.params.id }, data: parsed.data });
  res.json({ data: summary(row) });
}));

biodataRouter.post('/:id/duplicate', asyncHandler(async (req, res) => {
  const userId = currentUser(req).id;
  const src = await findOwned(userId, req.params.id!);
  if (!src) {
    res.status(404).json({ error: { message: 'Biodata not found.' } });
    return;
  }
  const row = await prisma.biodata.create({
    data: { userId, title: `${src.title} (copy)`.slice(0, 120), language: src.language, templateId: src.templateId, content: src.content },
  });
  res.status(201).json({ data: summary(row) });
}));

/** Soft delete: hidden immediately everywhere, kept briefly so accidental deletes can be recovered by support. */
biodataRouter.delete('/:id', asyncHandler(async (req, res) => {
  const userId = currentUser(req).id;
  const result = await prisma.biodata.updateMany({ where: owned(userId, req.params.id), data: { deletedAt: new Date() } });
  if (result.count === 0) {
    res.status(404).json({ error: { message: 'Biodata not found.' } });
    return;
  }
  res.json({ data: { ok: true } });
}));

/** Danger zone: permanently erase all of the user's biodata. */
biodataRouter.delete('/', asyncHandler(async (req, res) => {
  if (req.body?.confirm !== 'DELETE') {
    res.status(400).json({ error: { message: 'Type DELETE to confirm.' } });
    return;
  }
  const result = await prisma.biodata.deleteMany({ where: { userId: currentUser(req).id } });
  res.json({ data: { deleted: result.count } });
}));
