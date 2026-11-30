import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Seo } from '@/components/Seo';
import { FormNotice, PasswordField, PasswordStrengthMeter } from '@/components/form/Field';
import { authService } from '@/services/authService';
import { ApiError, errorMessage } from '@/services/http';
import { AuthCard } from '@/features/auth/AuthCard';
import { SessionLoading } from '@/features/auth/RouteGuards';
import { newPasswordSchema, type NewPasswordInput } from '@/features/auth/schemas';
import { useSessionActions } from '@/features/auth/useSession';

function LinkProblem({ kind }: { kind: 'expired' | 'invalid' }) {
  const { t } = useTranslation();
  return (
    <div className="text-center" role="alert">
      <p className="text-sm leading-relaxed text-muted">{t(`auth.reset.${kind}`)}</p>
      <Link to="/forgot-password" className="btn-primary mt-6">{t('auth.reset.requestNew')}</Link>
    </div>
  );
}

export default function ResetPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const { signedIn } = useSessionActions();
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<'expired' | 'invalid' | null>(null);

  const check = useQuery({ queryKey: ['reset-token', token], queryFn: () => authService.validateResetToken(token), enabled: Boolean(token), retry: false });
  const { register, handleSubmit, watch, formState: { errors } } = useForm<NewPasswordInput>({ resolver: zodResolver(newPasswordSchema) });
  const err = (m?: string) => (m ? t(m) : undefined);

  const reset = useMutation({
    mutationFn: (v: NewPasswordInput) => authService.resetPassword(token, v.password),
    onSuccess: (user) => {
      signedIn(user);
      navigate('/dashboard', { replace: true });
    },
    onError: (e) => {
      if (e instanceof ApiError && (e.code === 'expired' || e.code === 'invalid')) setFailure(e.code);
      else setNotice(errorMessage(e, t('auth.unavailable')));
    },
  });

  const status = !token ? 'invalid' : failure ?? check.data;

  return (
    <>
      <Seo title={t('auth.reset.title')} description={t('auth.reset.desc')} />
      <AuthCard title={t('auth.reset.title')} desc={status === 'valid' ? t('auth.reset.desc') : undefined}>
        {token && check.isPending ? (
          <SessionLoading />
        ) : check.isError ? (
          <FormNotice>{errorMessage(check.error, t('auth.unavailable'))}</FormNotice>
        ) : status === 'expired' || status === 'invalid' ? (
          <LinkProblem kind={status} />
        ) : (
          <form className="space-y-4" noValidate onSubmit={handleSubmit((v) => { setNotice(null); reset.mutate(v); })}>
            <PasswordField
              id="password" label={t('auth.newPassword')} autoComplete="new-password" error={err(errors.password?.message)}
              hint={<PasswordStrengthMeter password={watch('password') ?? ''} />} {...register('password')}
            />
            <PasswordField id="confirm" label={t('auth.confirm')} autoComplete="new-password" error={err(errors.confirm?.message)} {...register('confirm')} />
            {notice && <FormNotice>{notice}</FormNotice>}
            <button type="submit" className="btn-primary w-full" disabled={reset.isPending}>
              {reset.isPending ? t('auth.submitting') : t('auth.reset.submit')}
            </button>
          </form>
        )}
      </AuthCard>
    </>
  );
}
