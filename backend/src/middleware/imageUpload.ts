import type { RequestHandler } from 'express';
import multer from 'multer';
import { AVATAR_MAX_BYTES } from '../services/avatars';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: AVATAR_MAX_BYTES, files: 1 } });

/** Accepts one image in the `photo` field (kept in memory, max 2 MB) with a friendly 413 when too large. */
export const singlePhoto: RequestHandler = (req, res, next) => {
  upload.single('photo')(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
      res.status(413).json({ error: { message: 'Photo must be 2 MB or smaller.' } });
      return;
    }
    if (err) return next(err);
    next();
  });
};
