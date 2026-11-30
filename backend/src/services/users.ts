import type { User } from '@prisma/client';
import { LANGUAGE_CODES, type LanguageCode, type SessionUser } from '@vivahcraft/shared';
import { getPlan } from './billing';

const asLang = (v: string | null): LanguageCode | null =>
  v && (LANGUAGE_CODES as string[]).includes(v) ? (v as LanguageCode) : null;

/** The only shape of a user that ever leaves the API. */
export async function toSessionUser(user: User): Promise<SessionUser> {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    hasPassword: Boolean(user.passwordHash),
    hasGoogle: Boolean(user.googleId),
    avatarVersion: user.avatarFile ? String(user.updatedAt.getTime()) : null,
    preferredUiLanguage: asLang(user.preferredUiLanguage),
    preferredBiodataLanguage: asLang(user.preferredBiodataLanguage),
    plan: await getPlan(user.id),
  };
}
