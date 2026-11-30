import type { AuthProviders, SessionUser } from '@vivahcraft/shared';
import { api, ApiError } from './http';

export interface Credentials { email: string; password: string }
export interface Registration extends Credentials { name: string; acceptTerms: true }
export type ResetTokenStatus = 'valid' | 'expired' | 'invalid';

type UserEnvelope = { user: SessionUser };

export const authService = {
  login: (input: Credentials) => api<UserEnvelope>('POST', '/auth/login', input).then((d) => d.user),
  register: (input: Registration) => api<UserEnvelope>('POST', '/auth/register', input).then((d) => d.user),
  logout: () => api<{ ok: true }>('POST', '/auth/logout'),
  logoutAll: () => api<{ ok: true }>('POST', '/auth/logout-all'),
  providers: () => api<AuthProviders>('GET', '/auth/providers'),

  /** Current user, or null when not signed in. */
  me: async (): Promise<SessionUser | null> => {
    try {
      return (await api<UserEnvelope>('GET', '/auth/me')).user;
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return null;
      throw e;
    }
  },

  forgotPassword: (email: string) => api<{ ok: true }>('POST', '/auth/forgot-password', { email }),
  validateResetToken: (token: string) =>
    api<{ status: ResetTokenStatus }>('GET', `/auth/reset-password/validate?token=${encodeURIComponent(token)}`).then((d) => d.status),
  resetPassword: (token: string, password: string) =>
    api<UserEnvelope>('POST', '/auth/reset-password', { token, password }).then((d) => d.user),

  /** Full-page navigation: OAuth must leave the SPA. */
  googleUrl: (returnTo: string) => `/api/auth/google?returnTo=${encodeURIComponent(returnTo)}`,
};
