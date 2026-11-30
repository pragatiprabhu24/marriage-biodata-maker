import { randomBytes } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env';

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
const AVATAR_DIR = path.join(env.UPLOAD_DIR, 'avatars');

const SIGNATURES: { type: string; ext: string; test: (b: Buffer) => boolean }[] = [
  { type: 'image/jpeg', ext: 'jpg', test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { type: 'image/png', ext: 'png', test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { type: 'image/webp', ext: 'webp', test: (b) => b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WEBP' },
];

/** Identifies the image by its bytes, not by the client-supplied name or MIME type. */
export function detectImage(buf: Buffer) {
  return SIGNATURES.find((s) => s.test(buf)) ?? null;
}

export async function saveAvatar(buf: Buffer, ext: string): Promise<string> {
  await mkdir(AVATAR_DIR, { recursive: true });
  const file = `${randomBytes(16).toString('hex')}.${ext}`;
  await writeFile(path.join(AVATAR_DIR, file), buf);
  return file;
}

/** Resolves a stored file name; rejects anything that is not a plain generated name. */
export function avatarPath(file: string): string | null {
  if (!/^[a-f0-9]{32}\.(jpg|png|webp)$/.test(file)) return null;
  return path.join(AVATAR_DIR, file);
}

export async function deleteAvatar(file: string | null | undefined) {
  const p = file ? avatarPath(file) : null;
  if (p) await rm(p, { force: true });
}

export const contentTypeFor = (file: string) =>
  file.endsWith('.png') ? 'image/png' : file.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
