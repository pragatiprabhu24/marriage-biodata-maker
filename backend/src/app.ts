import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { isAllowedOrigin, originCheck } from './middleware/originCheck';
import { publicRouter } from './routes/public';
import { authRouter } from './routes/auth';
import { userRouter } from './routes/user';
import { biodataRouter } from './routes/biodata';
import { billingRouter } from './routes/billing';

export function createApp() {
  const app = express();
  app.set('trust proxy', env.TRUST_PROXY);
  app.use(helmet());
  app.use(cors({ origin: (origin, cb) => cb(null, isAllowedOrigin(origin)), credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use('/api', rateLimit({ windowMs: 60_000, limit: 300, standardHeaders: true, legacyHeaders: false }));
  app.use('/api', originCheck);

  app.use('/api', publicRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/user', userRouter);
  app.use('/api/biodata', biodataRouter);
  app.use('/api/billing', billingRouter);

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: { message: 'Not found' } });
  });

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err.message); // never log request bodies: they may hold personal data
    res.status(500).json({ error: { message: 'Something went wrong. Please try again.' } });
  });

  return app;
}
