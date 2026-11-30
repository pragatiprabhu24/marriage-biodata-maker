import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Camera, Trash2, UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { nameSchema, type SessionUser } from '@vivahcraft/shared';
import { FormNotice, TextField } from '@/components/form/Field';
import { UserAvatar } from '@/components/UserAvatar';
import { userService } from '@/services/userService';
import { errorMessage } from '@/services/http';
import { useSessionActions } from '@/features/auth/useSession';
import { SettingsSection } from './SettingsSection';

const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const nameForm = z.object({ name: nameSchema });

export function ProfileSection({ user }: { user: SessionUser }) {
  const { t } = useTranslation();
  const { updated } = useSessionActions();
  const fileRef = useRef<HTMLInputElement>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const unavailable = t('auth.unavailable');

  const { register, handleSubmit, formState: { errors, isDirty }, reset } = useForm<{ name: string }>({
    resolver: zodResolver(nameForm), defaultValues: { name: user.name },
  });

  const saveName = useMutation({
    mutationFn: (v: { name: string }) => userService.updateProfile({ name: v.name }),
    onSuccess: (u) => { updated(u); reset({ name: u.name }); },
  });
  const upload = useMutation({ mutationFn: userService.uploadAvatar, onSuccess: updated, onError: (e) => setPhotoError(errorMessage(e, unavailable)) });
  const removePhoto = useMutation({ mutationFn: userService.removeAvatar, onSuccess: updated, onError: (e) => setPhotoError(errorMessage(e, unavailable)) });

  const onFile = (file: File | undefined) => {
    setPhotoError(null);
    if (!file) return;
    if (!TYPES.includes(file.type)) return setPhotoError(t('settings.photoType'));
    if (file.size > MAX_BYTES) return setPhotoError(t('settings.photoSize'));
    upload.mutate(file);
  };

  return (
    <SettingsSection id="profile" Icon={UserRound} title={t('settings.personal')} desc={t('settings.personalDesc')}>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <UserAvatar user={user} size="lg" />
        <div>
          <div className="flex flex-wrap gap-2">
            <input ref={fileRef} type="file" accept={TYPES.join(',')} className="sr-only" id="avatar-input" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ''; }} />
            <button type="button" className="btn-secondary !py-2.5" onClick={() => fileRef.current?.click()} disabled={upload.isPending}>
              <Camera size={16} aria-hidden="true" />{upload.isPending ? t('settings.uploading') : user.avatarVersion ? t('settings.changePhoto') : t('settings.uploadPhoto')}
            </button>
            {user.avatarVersion && (
              <button type="button" className="btn !py-2.5 text-wine hover:bg-wine-soft" onClick={() => removePhoto.mutate()} disabled={removePhoto.isPending}>
                <Trash2 size={16} aria-hidden="true" />{t('settings.removePhoto')}
              </button>
            )}
          </div>
          <p className="mt-2 text-xs text-muted">{t('settings.photoHint')}</p>
          {photoError && <p role="alert" className="mt-2 text-sm text-wine">{photoError}</p>}
        </div>
      </div>

      <form className="mt-8 grid gap-4 sm:grid-cols-2" noValidate onSubmit={handleSubmit((v) => saveName.mutate(v))}>
        <TextField id="settings-name" label={t('auth.name')} autoComplete="name" error={errors.name?.message && t(errors.name.message)} {...register('name')} />
        <TextField id="settings-email" label={t('auth.email')} value={user.email} readOnly aria-readonly="true" hint={<p className="text-xs text-muted">{t('settings.emailLocked')}</p>} />
        <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
          <button type="submit" className="btn-primary" disabled={!isDirty || saveName.isPending}>{saveName.isPending ? t('common.saving') : t('settings.updateProfile')}</button>
          {saveName.isSuccess && !isDirty && <span role="status" className="text-sm text-emerald-700">{t('common.saved')}</span>}
        </div>
        {saveName.isError && <div className="sm:col-span-2"><FormNotice>{errorMessage(saveName.error, unavailable)}</FormNotice></div>}
      </form>
    </SettingsSection>
  );
}
