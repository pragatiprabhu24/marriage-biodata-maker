import { AlertCircle, AlertTriangle, CheckCircle2, CircleDot, Loader2, WifiOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { SaveStatus } from './autosave';

const ICONS: Record<SaveStatus, { Icon: typeof CheckCircle2; className: string }> = {
  saved: { Icon: CheckCircle2, className: 'text-emerald-700' },
  saving: { Icon: Loader2, className: 'animate-spin text-muted' },
  pending: { Icon: CircleDot, className: 'text-gold' },
  error: { Icon: AlertCircle, className: 'text-wine' },
  offline: { Icon: WifiOff, className: 'text-wine' },
  invalid: { Icon: AlertTriangle, className: 'text-wine' },
};

export function SaveIndicator({ status, onRetry }: { status: SaveStatus; onRetry: () => void }) {
  const { t } = useTranslation();
  const { Icon, className } = ICONS[status];
  return (
    <div className="flex items-center gap-2 text-sm" role="status" aria-live="polite">
      <Icon size={16} className={className} aria-hidden="true" />
      <span className={status === 'saved' || status === 'saving' || status === 'pending' ? 'text-muted' : 'text-wine'}>
        {t(`editor.status.${status}`)}
      </span>
      {status === 'error' && (
        <button type="button" onClick={onRetry} className="font-semibold text-wine underline-offset-2 hover:underline">
          {t('editor.status.retry')}
        </button>
      )}
    </div>
  );
}
