import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { MailCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Seo } from '@/components/Seo';
import { FormNotice, TextField } from '@/components/form/Field';
import { authService } from '@/services/authService';
import { errorMessage } from '@/services/http';
import { AuthCard } from '@/features/auth/AuthCard';
import { forgotSchema, type ForgotInput } from '@/features/auth/schemas';

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [notice, setNotice] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors } } = useForm<ForgotInput>({ resolver: zodResolver(forgotSchema) });
  const request = useMutation({
    mutationFn: (v: ForgotInput) => authService.forgotPassword(v.email),
    onError: (e) => setNotice(errorMessage(e, t('auth.unavailable'))),
  });

  return (
    <>
      <Seo title={t('auth.forgotTitle')} description={t('auth.forgotDesc')} />
      <AuthCard
        title={t('auth.forgotTitle')}
        desc={request.isSuccess ? undefined : t('auth.forgotDesc')}
        footer={<Link className="font-semibold text-wine hover:underline" to="/login">{t('auth.backToLogin')}</Link>}
      >
        {request.isSuccess ? (
          // Same message whether or not the email has an account.
          <div className="text-center" role="status">
            <MailCheck className="mx-auto text-gold" size={40} aria-hidden="true" />
            <p className="mt-4 text-sm leading-relaxed text-muted">{t('auth.forgotSent')}</p>
          </div>
        ) : (
          <form className="space-y-4" noValidate onSubmit={handleSubmit((v) => { setNotice(null); request.mutate(v); })}>
            <TextField id="email" type="email" label={t('auth.email')} autoComplete="email" inputMode="email" error={errors.email?.message && t(errors.email.message)} {...register('email')} />
            {notice && <FormNotice>{notice}</FormNotice>}
            <button type="submit" className="btn-primary w-full" disabled={request.isPending}>
              {request.isPending ? t('auth.submitting') : t('auth.sendResetLink')}
            </button>
          </form>
        )}
      </AuthCard>
    </>
  );
}
