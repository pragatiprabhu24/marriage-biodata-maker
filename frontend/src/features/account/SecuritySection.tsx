import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { MonitorSmartphone, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { passwordSchema, type SessionUser } from '@vivahcraft/shared';
import { FormNotice, PasswordField, PasswordStrengthMeter } from '@/components/form/Field';
import { authService } from '@/services/authService';
import { userService } from '@/services/userService';
import { errorMessage } from '@/services/http';
import { useSessionActions } from '@/features/auth/useSession';
import { SettingsSection } from './SettingsSection';

const schema = z
  .object({ currentPassword: z.string(), newPassword: passwordSchema, confirm: z.string().min(1, 'auth.errors.required') })
  .refine((v) => v.newPassword === v.confirm, { path: ['confirm'], message: 'auth.errors.passwordMatch' });
type Values = z.infer<typeof schema>;

export function SecuritySection({ user }: { user: SessionUser }) {
  const { t } = useTranslation();
  const { updated } = useSessionActions();
  const [signedOutOthers, setSignedOutOthers] = useState(false);
  const unavailable = t('auth.unavailable');
  const { register, handleSubmit, watch, reset, setError, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema), defaultValues: { currentPassword: '', newPassword: '', confirm: '' },
  });
  const err = (m?: string) => (m ? t(m) : undefined);

  const change = useMutation({
    mutationFn: (v: Values) => userService.changePassword({ currentPassword: user.hasPassword ? v.currentPassword : undefined, newPassword: v.newPassword }),
    onSuccess: (u) => { updated(u); reset(); },
  });
  const logoutAll = useMutation({ mutationFn: authService.logoutAll, onSuccess: () => setSignedOutOthers(true) });

  return (
    <SettingsSection id="security" Icon={ShieldCheck} title={t('settings.security')} desc={t('settings.securityDesc')}>
      <form
        className="grid gap-4 sm:max-w-md" noValidate
        onSubmit={handleSubmit((v) => {
          if (user.hasPassword && !v.currentPassword) return setError('currentPassword', { message: 'auth.errors.required' });
          change.mutate(v);
        })}
      >
        <h3 className="font-sans text-base font-semibold">{user.hasPassword ? t('settings.changePassword') : t('settings.setPassword')}</h3>
        {user.hasPassword && (
          <PasswordField
            id="current-password" label={t('settings.currentPassword')} autoComplete="current-password" error={err(errors.currentPassword?.message)}
            labelAside={<Link to="/forgot-password" className="text-xs font-semibold text-wine hover:underline">{t('auth.forgot')}</Link>}
            {...register('currentPassword')}
          />
        )}
        <PasswordField id="new-password" label={t('auth.newPassword')} autoComplete="new-password" error={err(errors.newPassword?.message)} hint={<PasswordStrengthMeter password={watch('newPassword')} />} {...register('newPassword')} />
        <PasswordField id="confirm-password" label={t('auth.confirm')} autoComplete="new-password" error={err(errors.confirm?.message)} {...register('confirm')} />
        {change.isError && <FormNotice>{errorMessage(change.error, unavailable)}</FormNotice>}
        {change.isSuccess && <FormNotice tone="success">{t('settings.passwordChanged')}</FormNotice>}
        <div><button type="submit" className="btn-primary" disabled={change.isPending}>{change.isPending ? t('common.saving') : t('settings.updatePassword')}</button></div>
      </form>

      <div className="mt-8 flex flex-col gap-4 border-t border-gold/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-3">
          <MonitorSmartphone size={20} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
          <div>
            <h3 className="font-sans text-base font-semibold">{t('settings.sessions')}</h3>
            <p className="text-sm text-muted">{t('settings.sessionsDesc')}</p>
          </div>
        </div>
        <button type="button" className="btn-secondary shrink-0" onClick={() => logoutAll.mutate()} disabled={logoutAll.isPending}>
          {logoutAll.isPending ? t('auth.submitting') : t('settings.signOutOthers')}
        </button>
      </div>
      {signedOutOthers && <div className="mt-4"><FormNotice tone="success">{t('settings.signedOutOthers')}</FormNotice></div>}
      {logoutAll.isError && <div className="mt-4"><FormNotice>{errorMessage(logoutAll.error, unavailable)}</FormNotice></div>}
    </SettingsSection>
  );
}
