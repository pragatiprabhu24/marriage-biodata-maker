import { randomBytes } from 'node:crypto';
import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env';

/**
 * Private image storage on local disk: account avatars and biodata photos.
 * Files get random names and are only ever served through authenticated routes.
 */

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
export type ImageKind = 'avatars' | 'biodata';

const dirFor = (kind: ImageKind) => path.join(env.UPLOAD_DIR, kind);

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

export async function saveImage(kind: ImageKind, buf: Buffer, ext: string): Promise<string> {
  await mkdir(dirFor(kind), { recursive: true });
  const file = newName(ext);
  await writeFile(path.join(dirFor(kind), file), buf);
  return file;
}

/** Resolves a stored file name; rejects anything that is not a plain generated name. */
export function imagePath(kind: ImageKind, file: string): string | null {
  if (!/^[a-f0-9]{32}\.(jpg|png|webp)$/.test(file)) return null;
  return path.join(dirFor(kind), file);
}

export async function deleteImage(kind: ImageKind, file: string | null | undefined) {
  const p = file ? imagePath(kind, file) : null;
  if (p) await rm(p, { force: true });
}

/** Copies a stored image under a new name (used when duplicating a biodata). Null if the source is gone. */
export async function copyImage(kind: ImageKind, file: string | null | undefined): Promise<string | null> {
  const src = file ? imagePath(kind, file) : null;
  if (!src || !file) return null;
  const dest = newName(file.split('.').pop()!);
  try {
    await copyFile(src, path.join(dirFor(kind), dest));
    return dest;
  } catch {
    return null;
  }
}

/** Short, stable token that changes whenever the stored file changes. */
export const imageVersion = (file: string | null | undefined) => (file ? file.slice(0, 12) : null);

export const contentTypeFor = (file: string) =>
  file.endsWith('.png') ? 'image/png' : file.endsWith('.webp') ? 'image/webp' : 'image/jpeg';

// Account avatar helpers (kept for readability at the call sites).
export const saveAvatar = (buf: Buffer, ext: string) => saveImage('avatars', buf, ext);
export const avatarPath = (file: string) => imagePath('avatars', file);
export const deleteAvatar = (file: string | null | undefined) => deleteImage('avatars', file);
