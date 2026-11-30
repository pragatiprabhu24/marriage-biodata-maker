import { createReadStream } from 'node:fs';
import { copyFile, mkdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Readable } from 'node:stream';
import { CopyObjectCommand, DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { env } from '../config/env';

/**
 * Private file storage for uploaded photos. Keys look like "avatars/<hex>.jpg".
 * - S3-compatible bucket (Cloudflare R2, Supabase Storage, AWS S3) when S3_BUCKET is set;
 * - local disk under UPLOAD_DIR otherwise (development).
 * Files are never public: the API streams them to their owner.
 */
export interface FileStorage {
  readonly kind: 's3' | 'local';
  put(key: string, body: Buffer, contentType: string): Promise<void>;
  /** Null when the file does not exist. */
  get(key: string): Promise<Readable | null>;
  delete(key: string): Promise<void>;
  /** False when the source does not exist. */
  copy(fromKey: string, toKey: string): Promise<boolean>;
}

function localStorage(root: string): FileStorage {
  const full = (key: string) => path.join(root, ...key.split('/'));
  return {
    kind: 'local',
    async put(key, body) {
      await mkdir(path.dirname(full(key)), { recursive: true });
      await writeFile(full(key), body);
    },
    async get(key) {
      try {
        await stat(full(key));
        return createReadStream(full(key));
      } catch {
        return null;
      }
    },
    async delete(key) {
      await rm(full(key), { force: true });
    },
    async copy(fromKey, toKey) {
      try {
        await mkdir(path.dirname(full(toKey)), { recursive: true });
        await copyFile(full(fromKey), full(toKey));
        return true;
      } catch {
        return false;
      }
    },
  };
}

const isMissing = (e: unknown) => {
  const err = e as { name?: string; $metadata?: { httpStatusCode?: number } };
  return err?.name === 'NoSuchKey' || err?.name === 'NotFound' || err?.$metadata?.httpStatusCode === 404;
};

function s3Storage(bucket: string): FileStorage {
  const client = new S3Client({
    region: env.S3_REGION,
    endpoint: env.S3_ENDPOINT,
    forcePathStyle: env.S3_FORCE_PATH_STYLE,
    credentials: { accessKeyId: env.S3_ACCESS_KEY_ID!, secretAccessKey: env.S3_SECRET_ACCESS_KEY! },
  });
  return {
    kind: 's3',
    async put(key, body, contentType) {
      await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: contentType }));
    },
    async get(key) {
      try {
        const res = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
        return (res.Body as Readable | undefined) ?? null;
      } catch (e) {
        if (isMissing(e)) return null;
        throw e;
      }
    },
    async delete(key) {
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    },
    async copy(fromKey, toKey) {
      try {
        await client.send(new CopyObjectCommand({ Bucket: bucket, Key: toKey, CopySource: `${bucket}/${fromKey}` }));
        return true;
      } catch (e) {
        if (isMissing(e)) return false;
        throw e;
      }
    },
  };
}

export const storage: FileStorage = env.S3_BUCKET ? s3Storage(env.S3_BUCKET) : localStorage(env.UPLOAD_DIR);
