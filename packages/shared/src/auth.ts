import { z } from 'zod';

/**
 * Shared auth rules so the browser and the API enforce exactly the same policy.
 * Messages are i18n keys; the frontend translates them, the API returns its own text.
 */
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

export const emailSchema = z.string().trim().toLowerCase().email('auth.errors.email').max(254, 'auth.errors.email');

export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN, 'auth.errors.passwordMin')
  .max(PASSWORD_MAX, 'auth.errors.passwordMax')
  .refine((p) => /[A-Za-z]/.test(p) && /\d/.test(p), 'auth.errors.passwordWeak');

export const nameSchema = z.string().trim().min(2, 'auth.errors.name').max(100, 'auth.errors.name');

export type PasswordStrength = 0 | 1 | 2 | 3 | 4;

/** Heuristic 0 (empty) to 4 (strong). Display aid only: passwordSchema is the actual rule. */
export function passwordStrength(password: string): PasswordStrength {
  if (!password) return 0;
  let score = 0;
  if (password.length >= PASSWORD_MIN) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;
  if (!passwordSchema.safeParse(password).success) score = Math.min(score, 1);
  return Math.max(1, score) as PasswordStrength;
}

/** Only same-site relative paths, so redirects cannot be pointed at another domain. */
export function safeRedirectPath(path: unknown, fallback = '/dashboard'): string {
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//') || path.includes('\\')) return fallback;
  return path;
}
