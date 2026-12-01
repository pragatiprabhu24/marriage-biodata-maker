import type { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { authService } from '@/services/authService';
import { AuthShowcase, WelcomeWord } from './AuthShowcase';

/** "V" monogram inside a slowly turning dashed gold ring. */
function Monogram({ reduce }: { reduce: boolean | null }) {
  return (
    <div className="relative mx-auto grid h-16 w-16 place-items-center" aria-hidden="true">
      <motion.svg
        viewBox="0 0 64 64" className="absolute inset-0 h-full w-full text-gold"
        animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
      >
        <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 5" />
      </motion.svg>
      <motion.span
        className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-wine to-wine-dark font-display text-2xl text-ivory shadow-card"
        initial={reduce ? false : { scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.15 }}
      >
        V
      </motion.span>
    </div>
  );
}

/**
 * Shared frame for every auth screen: an animated showcase on the left (large screens)
 * and the form card on the right, which slides in with its contents following just after.
 */
export function AuthCard({ title, desc, children, footer }: { title: string; desc?: string; children: ReactNode; footer?: ReactNode }) {
  const reduce = useReducedMotion();
  const rise = (delay: number) => (reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, delay } });
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-[1fr_1.05fr]">
      <AuthShowcase />
      <div className="relative flex items-center justify-center overflow-hidden px-5 py-12 sm:py-16">
        <div className="pattern-dots absolute inset-0 opacity-70" aria-hidden="true" />
        <motion.div
          aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/20 blur-3xl"
          animate={reduce ? undefined : { scale: [1, 1.15, 1], opacity: [0.6, 1, 0.6] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="relative w-full max-w-md"
          initial={reduce ? false : { opacity: 0, y: 28, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
        >
          {/* Small screens get the changing "Welcome" above the card instead of the showcase. */}
          <div className="mb-6 text-center lg:hidden">
            <WelcomeWord className="font-display text-4xl text-wine" showName={false} />
          </div>
          <div className="card relative overflow-hidden bg-ivory/95 p-7 shadow-soft sm:p-9">
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 animate-gradient-x bg-gradient-to-r from-wine via-gold to-wine bg-[length:200%_100%]" />
            <Monogram reduce={reduce} />
            <motion.h1 {...rise(0.1)} className="mt-4 text-center text-4xl font-semibold text-wine">{title}</motion.h1>
            {desc && <motion.p {...rise(0.16)} className="mt-2 text-center text-sm text-muted">{desc}</motion.p>}
            <motion.div {...rise(0.24)} className="mt-8">{children}</motion.div>
          </div>
          {footer && <motion.div {...rise(0.32)} className="mt-6 text-center text-sm text-muted">{footer}</motion.div>}
        </motion.div>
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
