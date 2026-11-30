import { randomBytes } from 'node:crypto';
import type { Response } from 'express';
import { storage } from './storage';

/**
 * Private images: account avatars and biodata photos.
 * Files get random names and are only ever served through authenticated routes.
 */

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
export type ImageKind = 'avatars' | 'biodata';

const SIGNATURES: { type: string; ext: string; test: (b: Buffer) => boolean }[] = [
  { type: 'image/jpeg', ext: 'jpg', test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { type: 'image/png', ext: 'png', test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { type: 'image/webp', ext: 'webp', test: (b) => b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WEBP' },
];

/** Identifies the image by its bytes, not by the client-supplied name or MIME type. */
export function detectImage(buf: Buffer) {
  return SIGNATURES.find((s) => s.test(buf)) ?? null;
}

const newName = (ext: string) => `${randomBytes(16).toString('hex')}.${ext}`;

export const contentTypeFor = (file: string) =>
  file.endsWith('.png') ? 'image/png' : file.endsWith('.webp') ? 'image/webp' : 'image/jpeg';

/** Storage key for a stored file name; null for anything that is not a plain generated name. */
function keyFor(kind: ImageKind, file: string | null | undefined): string | null {
  if (!file || !/^[a-f0-9]{32}\.(jpg|png|webp)$/.test(file)) return null;
  return `${kind}/${file}`;
}

export async function saveImage(kind: ImageKind, buf: Buffer, ext: string): Promise<string> {
  const file = newName(ext);
  await storage.put(`${kind}/${file}`, buf, contentTypeFor(file));
  return file;
}

export async function deleteImage(kind: ImageKind, file: string | null | undefined) {
  const key = keyFor(kind, file);
  if (!key) return;
  try {
    await storage.delete(key);
  } catch (e) {
    // The database no longer points at the file; a leftover object is harmless, a failed request is not.
    console.error(`[storage] could not delete ${kind} image:`, (e as Error).message);
  }
}

/** Copies a stored image under a new name (used when duplicating a biodata). Null if the source is gone. */
export async function copyImage(kind: ImageKind, file: string | null | undefined): Promise<string | null> {
  const key = keyFor(kind, file);
  if (!key || !file) return null;
  const dest = newName(file.split('.').pop()!);
  return (await storage.copy(key, `${kind}/${dest}`)) ? dest : null;
}

/** Streams a stored image to the response, or answers 404. Private caching only. */
export async function sendImage(res: Response, kind: ImageKind, file: string | null | undefined) {
  const key = keyFor(kind, file);
  const stream = key ? await storage.get(key) : null;
  if (!stream || !file) {
    res.status(404).json({ error: { message: 'No photo' } });
    return;
  }
  res.setHeader('Content-Type', contentTypeFor(file));
  res.setHeader('Cache-Control', 'private, max-age=86400');
  stream.on('error', () => (res.headersSent ? res.destroy() : res.status(404).end())).pipe(res);
}

/** Short, stable token that changes whenever the stored file changes. */
export const imageVersion = (file: string | null | undefined) => (file ? file.slice(0, 12) : null);

// Account avatar helpers (kept for readability at the call sites).
export const saveAvatar = (buf: Buffer, ext: string) => saveImage('avatars', buf, ext);
export const deleteAvatar = (file: string | null | undefined) => deleteImage('avatars', file);
