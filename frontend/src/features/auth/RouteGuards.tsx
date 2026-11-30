import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useIsPresent } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { safeRedirectPath } from '@vivahcraft/shared';
import { errorMessage } from '@/services/http';
import { useSession } from './useSession';

export function SessionLoading() {
  const { t } = useTranslation();
  return (
    <div className="grid min-h-[50vh] place-items-center" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-3 text-muted">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-gold/30 border-t-wine" aria-hidden="true" />
        <span className="text-sm">{t('common.loading')}</span>
      </div>
    </div>
  );
}

function SessionError({ error, retry }: { error: unknown; retry: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="container-page py-24 text-center" role="alert">
      <p className="text-wine">{errorMessage(error, t('auth.unavailable'))}</p>
      <button type="button" className="btn-secondary mt-6" onClick={retry}>{t('common.retry')}</button>
    </div>
  );
}

/*
 * Both guards bail out while their page is animating out (useIsPresent() === false). The exiting
 * page re-renders with the *new* location, and redirecting from there would overwrite the
 * remembered destination (e.g. `from` would become "/login").
 */

/** Renders child routes only for signed-in users; otherwise sends them to /login and remembers where they were going. */
export function ProtectedRoute() {
  const { status, error, refetch } = useSession();
  const location = useLocation();
  const isPresent = useIsPresent();
  if (status === 'loading') return <SessionLoading />;
  if (status === 'error') return <SessionError error={error} retry={() => void refetch()} />;
  if (status === 'unauthenticated') {
    return isPresent ? <Navigate to="/login" replace state={{ from: location.pathname + location.search }} /> : null;
  }
  return <Outlet />;
}

/** Login/register pages: signed-in users go straight to where they were heading (or the dashboard). */
export function GuestRoute() {
  const { status } = useSession();
  const location = useLocation();
  const isPresent = useIsPresent();
  if (status === 'loading') return <SessionLoading />;
  if (status === 'authenticated') {
    const from = (location.state as { from?: string } | null)?.from;
    return isPresent ? <Navigate to={safeRedirectPath(from)} replace /> : null;
  }
  return <Outlet />;
}
