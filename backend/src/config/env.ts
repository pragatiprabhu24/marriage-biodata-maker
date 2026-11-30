import path from 'node:path';
import { z } from 'zod';

const optional = z.string().trim().optional().transform((v) => (v ? v : undefined));

const schema = z.object({
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  /** Comma-separated list of allowed browser origins. */
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  /** Public URL of the frontend, used in emails and OAuth redirects. */
  APP_URL: z.string().url().default('http://localhost:5173'),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters (see backend/.env.example)'),
  /** Number of reverse proxies in front of the API (1 = Render; 2 = Vercel rewrite + Render). Used for client IPs in rate limiting. */
  TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(1),

  // Photo storage. Local disk (UPLOAD_DIR) unless an S3-compatible bucket is configured.
  UPLOAD_DIR: z.string().default(path.resolve('uploads')),
  S3_BUCKET: optional,
  S3_ENDPOINT: optional,
  S3_REGION: z.string().default('auto'),
  S3_ACCESS_KEY_ID: optional,
  S3_SECRET_ACCESS_KEY: optional,
  /** true for Supabase Storage and MinIO; R2 and AWS work either way. */
  S3_FORCE_PATH_STYLE: z.enum(['true', 'false']).default('true').transform((v) => v === 'true'),

  // Email (optional). Without SMTP, reset links are printed to the console in development only.
  SMTP_HOST: optional,
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: optional,
  SMTP_PASS: optional,
  MAIL_FROM: z.string().default('VivahCraft <no-reply@vivahcraft.local>'),

  // Google OAuth (optional). The Google button only appears when both are set.
  GOOGLE_CLIENT_ID: optional,
  GOOGLE_CLIENT_SECRET: optional,
  /** Must match the redirect URI registered in Google Cloud Console. */
  GOOGLE_REDIRECT_URI: z.string().url().default('http://localhost:5173/api/auth/google/callback'),

  // Razorpay (optional until payments launch).
  RAZORPAY_KEY_ID: optional,
  RAZORPAY_KEY_SECRET: optional,
});

const parsed = schema
  .superRefine((e, ctx) => {
    if (e.S3_BUCKET && !(e.S3_ACCESS_KEY_ID && e.S3_SECRET_ACCESS_KEY)) {
      ctx.addIssue({ code: 'custom', path: ['S3_BUCKET'], message: 'S3_BUCKET needs S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY' });
    }
  })
  .parse(process.env);

if (parsed.NODE_ENV === 'production' && !parsed.S3_BUCKET) {
  // Free hosts wipe local disk on every restart or deploy, so uploaded photos would disappear.
  console.warn('[storage] S3_BUCKET is not set: photos are stored on local disk, which is lost on restart. Configure S3_* for production.');
}

export const env = {
  ...parsed,
  corsOrigins: parsed.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean),
  googleEnabled: Boolean(parsed.GOOGLE_CLIENT_ID && parsed.GOOGLE_CLIENT_SECRET),
  paymentsEnabled: Boolean(parsed.RAZORPAY_KEY_ID && parsed.RAZORPAY_KEY_SECRET),
  isProd: parsed.NODE_ENV === 'production',
};
