import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { safeRedirectPath } from '@vivahcraft/shared';
import { Seo } from '@/components/Seo';
import { FormNotice, PasswordField, TextField } from '@/components/form/Field';
import { authService } from '@/services/authService';
import { ApiError, errorMessage } from '@/services/http';
import { AuthCard, GoogleButton } from '@/features/auth/AuthCard';
import { loginSchema, type LoginInput } from '@/features/auth/schemas';
import { useSessionActions } from '@/features/auth/useSession';

export default function LoginPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const [params] = useSearchParams();
  const from = safeRedirectPath((location.state as { from?: string } | null)?.from);
  const { signedIn } = useSessionActions();
  const [notice, setNotice] = useState<string | null>(params.get('error') === 'google' ? t('auth.googleFailed') : null);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });
  const err = (m?: string) => (m ? t(m) : undefined);

  // On success GuestRoute sees the session and redirects to `from`.
  const login = useMutation({
    mutationFn: authService.login,
    onSuccess: signedIn,
    onError: (e) => setNotice(e instanceof ApiError && e.status === 401 ? t('auth.errors.badCredentials') : errorMessage(e, t('auth.unavailable'))),
  });

  return (
    <>
      <Seo title={t('auth.loginTitle')} description={t('auth.loginDesc')} />
      <AuthCard
        title={t('auth.loginTitle')}
        desc={t('auth.loginDesc')}
        footer={<>{t('auth.noAccount')} <Link className="font-semibold text-wine hover:underline" to="/register" state={location.state}>{t('nav.register')}</Link></>}
      >
        <GoogleButton returnTo={from} label={t('auth.google')} />
        <form className="space-y-4" noValidate onSubmit={handleSubmit((v) => { setNotice(null); login.mutate(v); })} aria-busy={login.isPending}>
          <TextField id="email" type="email" label={t('auth.email')} autoComplete="email" inputMode="email" error={err(errors.email?.message)} {...register('email')} />
          <PasswordField
            id="password" label={t('auth.password')} autoComplete="current-password" error={err(errors.password?.message)}
            labelAside={<Link to="/forgot-password" className="text-xs font-semibold text-wine hover:underline">{t('auth.forgot')}</Link>}
            {...register('password')}
          />
          {notice && <FormNotice>{notice}</FormNotice>}
          <button type="submit" className="btn-primary w-full" disabled={login.isPending}>
            {login.isPending && <span className="h-4 w-4 animate-spin rounded-full border-2 border-ivory/40 border-t-ivory" aria-hidden="true" />}
            {login.isPending ? t('auth.signingIn') : t('auth.submitLogin')}
          </button>
        </form>
      </AuthCard>
    </>
  );
}
