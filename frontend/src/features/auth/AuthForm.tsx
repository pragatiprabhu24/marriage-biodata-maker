import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { authService, ServiceUnavailableError } from '@/services/authService';
import { loginSchema, registerSchema } from './schemas';

type Mode = 'login' | 'register';
interface Values { name?: string; email: string; password: string; confirm?: string }

function Field({ id, label, error, ...rest }: { id: string; label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <input id={id} className="input" aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} {...rest} />
      {error && <p id={`${id}-err`} role="alert" className="mt-1 text-xs text-wine">{error}</p>}
    </div>
  );
}

export function AuthForm({ mode }: { mode: Mode }) {
  const { t } = useTranslation();
  const [notice, setNotice] = useState<string | null>(null);
  const isRegister = mode === 'register';

  const { register, handleSubmit, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(isRegister ? registerSchema : loginSchema),
  });

  const mutation = useMutation({
    mutationFn: (v: Values) => (isRegister ? authService.register(v as never) : authService.login(v as never)),
    onError: (e) => setNotice(e instanceof ServiceUnavailableError ? t('auth.unavailable') : e.message),
    onSuccess: () => setNotice(null),
  });

  const err = (key: keyof Values) => { const m = errors[key]?.message; return m ? t(m) : undefined; };

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="card p-8">
        <h1 className="text-4xl font-semibold text-wine">{t(isRegister ? 'auth.registerTitle' : 'auth.loginTitle')}</h1>
        <p className="mt-2 text-sm text-muted">{t(isRegister ? 'auth.registerDesc' : 'auth.loginDesc')}</p>

        <form className="mt-8 space-y-4" noValidate onSubmit={handleSubmit((v) => { setNotice(null); mutation.mutate(v); })}>
          {isRegister && <Field id="name" label={t('auth.name')} autoComplete="name" error={err('name')} {...register('name')} />}
          <Field id="email" type="email" label={t('auth.email')} autoComplete="email" error={err('email')} {...register('email')} />
          <Field id="password" type="password" label={t('auth.password')} autoComplete={isRegister ? 'new-password' : 'current-password'} error={err('password')} {...register('password')} />
          {isRegister && <Field id="confirm" type="password" label={t('auth.confirm')} autoComplete="new-password" error={err('confirm')} {...register('confirm')} />}

          {notice && <p role="alert" className="rounded-xl bg-wine-soft px-4 py-3 text-sm text-wine">{notice}</p>}

          <button type="submit" className="btn-primary w-full" disabled={mutation.isPending}>
            {mutation.isPending ? t('auth.submitting') : t(isRegister ? 'auth.submitRegister' : 'auth.submitLogin')}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          {t(isRegister ? 'auth.haveAccount' : 'auth.noAccount')}{' '}
          <Link className="font-semibold text-wine hover:underline" to={isRegister ? '/login' : '/register'}>
            {t(isRegister ? 'nav.login' : 'nav.register')}
          </Link>
        </p>
      </div>
    </div>
  );
}
