import type { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { authService } from '@/services/authService';

/** Shared frame for every auth screen. */
export function AuthCard({ title, desc, children, footer }: { title: string; desc?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="pattern-dots px-5 py-14 sm:py-20">
      <div className="mx-auto w-full max-w-md">
        <div className="card bg-ivory/95 p-7 sm:p-9">
          <p className="text-center text-gold" aria-hidden="true">✦</p>
          <h1 className="mt-1 text-center text-4xl font-semibold text-wine">{title}</h1>
          {desc && <p className="mt-2 text-center text-sm text-muted">{desc}</p>}
          <div className="mt-8">{children}</div>
        </div>
        {footer && <div className="mt-6 text-center text-sm text-muted">{footer}</div>}
      </div>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

/** Rendered only when the API reports Google OAuth as configured. */
export function GoogleButton({ returnTo, label }: { returnTo: string; label: string }) {
  const { t } = useTranslation();
  const providers = useQuery({ queryKey: ['auth-providers'], queryFn: authService.providers, staleTime: Infinity, retry: false });
  if (!providers.data?.google) return null;
  return (
    <>
      <a href={authService.googleUrl(returnTo)} className="btn w-full border border-gold/40 bg-white text-ink hover:bg-cream">
        <GoogleMark />{label}
      </a>
      <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-widest text-muted" aria-hidden="true">
        <span className="h-px flex-1 bg-gold/30" />{t('auth.or')}<span className="h-px flex-1 bg-gold/30" />
      </div>
    </>
  );
}
