import type { LanguageCode, SessionUser } from '@vivahcraft/shared';
import { api } from './http';

type UserEnvelope = { user: SessionUser };

export interface ProfileUpdate {
  name?: string;
  preferredUiLanguage?: LanguageCode | null;
  preferredBiodataLanguage?: LanguageCode | null;
}

export const userService = {
  updateProfile: (input: ProfileUpdate) => api<UserEnvelope>('PUT', '/user/profile', input).then((d) => d.user),
  uploadAvatar: (file: File) => {
    const form = new FormData();
    form.append('photo', file);
    return api<UserEnvelope>('POST', '/user/avatar', form).then((d) => d.user);
  },
  removeAvatar: () => api<UserEnvelope>('DELETE', '/user/avatar').then((d) => d.user),
  /** Only the signed-in user's own photo is served; there is no public URL. */
  avatarUrl: (user: Pick<SessionUser, 'avatarVersion'>) => (user.avatarVersion ? `/api/user/avatar?v=${user.avatarVersion}` : null),
  changePassword: (input: { currentPassword?: string; newPassword: string }) =>
    api<UserEnvelope>('PUT', '/user/password', input).then((d) => d.user),
  deleteAccount: (input: { password?: string; confirm: 'DELETE' }) => api<{ ok: true }>('DELETE', '/user', input),
};
