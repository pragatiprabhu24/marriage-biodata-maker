import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { SessionUser } from '@vivahcraft/shared';
import { Dialog } from '@/components/Dialog';
import { FormNotice, PasswordField, TextField } from '@/components/form/Field';
import { biodataKeys, biodataService } from '@/services/biodataService';
import { userService } from '@/services/userService';
import { errorMessage } from '@/services/http';
import { useSessionActions } from '@/features/auth/useSession';
import { SettingsSection } from './SettingsSection';

type Pending = 'biodata' | 'account' | null;

export function DangerZone({ user }: { user: SessionUser }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { signedOut } = useSessionActions();
  const [dialog, setDialog] = useState<Pending>(null);
  const [typed, setTyped] = useState('');
  const [password, setPassword] = useState('');
  const [doneMessage, setDoneMessage] = useState<string | null>(null);

  const close = () => { setDialog(null); setTyped(''); setPassword(''); deleteBiodata.reset(); deleteAccount.reset(); };

  const deleteBiodata = useMutation({
    mutationFn: biodataService.removeAll,
    onSuccess: (r) => {
      void queryClient.invalidateQueries({ queryKey: biodataKeys.all });
      setDoneMessage(t('settings.biodataDeleted', { count: r.deleted }));
      close();
    },
  });
  const deleteAccount = useMutation({
    mutationFn: () => userService.deleteAccount({ password: user.hasPassword ? password : undefined, confirm: 'DELETE' }),
    onSuccess: () => {
      signedOut();
      navigate('/', { replace: true });
    },
  });

  const active = dialog === 'account' ? deleteAccount : deleteBiodata;
  const confirm = () => (dialog === 'account' ? deleteAccount.mutate() : deleteBiodata.mutate());
  const canConfirm = typed === 'DELETE' && (dialog !== 'account' || !user.hasPassword || password.length > 0);

  return (
    <SettingsSection id="danger" Icon={AlertTriangle} title={t('settings.danger')} desc={t('settings.dangerDesc')} tone="danger">
      <div className="divide-y divide-wine/15">
        {(['biodata', 'account'] as const).map((kind) => (
          <div key={kind} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-sans text-base font-semibold">{t(`settings.delete.${kind}.title`)}</h3>
              <p className="text-sm text-muted">{t(`settings.delete.${kind}.desc`)}</p>
            </div>
            <button type="button" className="btn shrink-0 border border-wine/40 text-wine hover:bg-wine hover:text-ivory" onClick={() => setDialog(kind)}>
              {t(`settings.delete.${kind}.cta`)}
            </button>
          </div>
        ))}
      </div>
      {doneMessage && <div className="mt-4"><FormNotice tone="success">{doneMessage}</FormNotice></div>}

      <Dialog open={dialog !== null} onClose={close} title={dialog ? t(`settings.delete.${dialog}.confirmTitle`) : ''} description={dialog ? t(`settings.delete.${dialog}.confirmDesc`) : undefined}>
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (canConfirm) confirm(); }}>
          {dialog === 'account' && user.hasPassword && (
            <PasswordField id="delete-password" label={t('settings.currentPassword')} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          )}
          <TextField id="delete-confirm" label={t('settings.typeDelete')} autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} />
          {active.isError && <FormNotice>{errorMessage(active.error, t('auth.unavailable'))}</FormNotice>}
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button type="button" className="btn-secondary" onClick={close}>{t('common.cancel')}</button>
            <button type="submit" className="btn bg-wine text-ivory hover:bg-wine-dark" disabled={!canConfirm || active.isPending}>
              {active.isPending ? t('common.deleting') : dialog ? t(`settings.delete.${dialog}.cta`) : ''}
            </button>
          </div>
        </form>
      </Dialog>
    </SettingsSection>
  );
}
