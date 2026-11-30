import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Trans, useTranslation } from 'react-i18next';
import { safeRedirectPath } from '@vivahcraft/shared';
import { Seo } from '@/components/Seo';
import { FormNotice, PasswordField, PasswordStrengthMeter, TextField } from '@/components/form/Field';
import { authService } from '@/services/authService';
import { errorMessage } from '@/services/http';
import { AuthCard, GoogleButton } from '@/features/auth/AuthCard';
import { registerSchema, type RegisterInput } from '@/features/auth/schemas';
import { useSessionActions } from '@/features/auth/useSession';

export default function RegisterPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const from = safeRedirectPath((location.state as { from?: string } | null)?.from);
  const { signedIn } = useSessionActions();
  const [notice, setNotice] = useState<string | null>(null);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { acceptTerms: false },
  });
  const err = (m?: string) => (m ? t(m) : undefined);

  const signup = useMutation({
    mutationFn: (v: RegisterInput) => authService.register({ name: v.name, email: v.email, password: v.password, acceptTerms: true }),
    onSuccess: signedIn,
    onError: (e) => setNotice(errorMessage(e, t('auth.unavailable'))),
  });

  return (
    <>
      <Seo title={t('auth.registerTitle')} description={t('auth.registerDesc')} />
      <AuthCard
        title={t('auth.registerTitle')}
        desc={t('auth.registerDesc')}
        footer={<>{t('auth.haveAccount')} <Link className="font-semibold text-wine hover:underline" to="/login" state={location.state}>{t('nav.login')}</Link></>}
      >
        <GoogleButton returnTo={from} label={t('auth.googleRegister')} />
        <form className="space-y-4" noValidate onSubmit={handleSubmit((v) => { setNotice(null); signup.mutate(v); })} aria-busy={signup.isPending}>
          <TextField id="name" label={t('auth.name')} autoComplete="name" error={err(errors.name?.message)} {...register('name')} />
          <TextField id="email" type="email" label={t('auth.email')} autoComplete="email" inputMode="email" error={err(errors.email?.message)} {...register('email')} />
          <PasswordField
            id="password" label={t('auth.password')} autoComplete="new-password" error={err(errors.password?.message)}
            hint={<PasswordStrengthMeter password={watch('password') ?? ''} />} {...register('password')}
          />
          <PasswordField id="confirm" label={t('auth.confirm')} autoComplete="new-password" error={err(errors.confirm?.message)} {...register('confirm')} />

          <div>
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-wine" aria-invalid={!!errors.acceptTerms} aria-describedby={errors.acceptTerms ? 'terms-err' : undefined} {...register('acceptTerms')} />
              <span className="text-muted">
                <Trans
                  i18nKey="auth.acceptTerms"
                  components={{
                    terms: <Link to="/terms" target="_blank" className="font-semibold text-wine hover:underline" />,
                    privacy: <Link to="/privacy" target="_blank" className="font-semibold text-wine hover:underline" />,
                  }}
                />
              </span>
            </label>
            {errors.acceptTerms && <p id="terms-err" role="alert" className="mt-1 text-xs text-wine">{err(errors.acceptTerms.message)}</p>}
          </div>

          {notice && <FormNotice>{notice}</FormNotice>}
          <button type="submit" className="btn-primary w-full" disabled={signup.isPending}>
            {signup.isPending && <span className="h-4 w-4 animate-spin rounded-full border-2 border-ivory/40 border-t-ivory" aria-hidden="true" />}
            {signup.isPending ? t('auth.creatingAccount') : t('auth.submitRegister')}
          </button>
        </form>
      </AuthCard>
    </>
  );
}
