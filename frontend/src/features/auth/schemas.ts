import { z } from 'zod';
import { emailSchema, nameSchema, passwordSchema } from '@vivahcraft/shared';

/** Error messages are i18n keys, resolved at render time. Rules come from the shared package (same as the API). */
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'auth.errors.required'),
});

export const registerSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirm: z.string().min(1, 'auth.errors.required'),
    acceptTerms: z.boolean().refine((v) => v, 'auth.errors.terms'),
  })
  .refine((v) => v.password === v.confirm, { path: ['confirm'], message: 'auth.errors.passwordMatch' });

export const forgotSchema = z.object({ email: emailSchema });

export const newPasswordSchema = z
  .object({ password: passwordSchema, confirm: z.string().min(1, 'auth.errors.required') })
  .refine((v) => v.password === v.confirm, { path: ['confirm'], message: 'auth.errors.passwordMatch' });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotInput = z.infer<typeof forgotSchema>;
export type NewPasswordInput = z.infer<typeof newPasswordSchema>;
