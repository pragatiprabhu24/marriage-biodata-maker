import { z } from 'zod';

/** Error messages are i18n keys, resolved at render time. */
export const loginSchema = z.object({
  email: z.string().email('auth.errors.email'),
  password: z.string().min(1, 'auth.errors.required'),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'auth.errors.name'),
    email: z.string().email('auth.errors.email'),
    password: z.string().min(8, 'auth.errors.passwordMin'),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ['confirm'], message: 'auth.errors.passwordMatch' });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
