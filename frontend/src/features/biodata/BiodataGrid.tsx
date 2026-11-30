import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { FilePlus2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { BiodataSummary } from '@vivahcraft/shared';
import { Dialog } from '@/components/Dialog';
import { FormNotice } from '@/components/form/Field';
import { errorMessage } from '@/services/http';
import { BiodataCard } from './BiodataCard';
import { PreviewDialog } from './PreviewDialog';
import { useBiodataActions } from './useBiodataActions';

export function EmptyBiodata() {
  const { t } = useTranslation();
  return (
    <div className="card pattern-dots flex flex-col items-center px-6 py-16 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full border border-gold/50 bg-ivory text-wine"><FilePlus2 size={28} aria-hidden="true" /></span>
      <h3 className="mt-5 text-3xl font-semibold text-wine">{t('dashboard.emptyTitle')}</h3>
      <p className="mt-2 max-w-sm text-sm text-muted">{t('dashboard.emptyDesc')}</p>
      <Link to="/biodata/new" className="btn-primary mt-7">{t('dashboard.createBiodata')}</Link>
    </div>
  );
}

export function BiodataGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => <div key={i} className="card h-80 animate-pulse bg-cream/60" />)}
    </div>
  );
}

/** Cards plus their preview and delete-confirmation dialogs. */
export function BiodataGrid({ items }: { items: BiodataSummary[] }) {
  const { t } = useTranslation();
  const { duplicate, remove } = useBiodataActions();
  const [previewing, setPreviewing] = useState<BiodataSummary | null>(null);
  const [deleting, setDeleting] = useState<BiodataSummary | null>(null);
  const actionError = duplicate.error ?? remove.error;

  return (
    <>
      {actionError && <div className="mb-4"><FormNotice>{errorMessage(actionError, t('auth.unavailable'))}</FormNotice></div>}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence initial={false}>
          {items.map((b) => (
            <BiodataCard
              key={b.id} biodata={b} busy={duplicate.isPending || remove.isPending}
              onPreview={setPreviewing} onDuplicate={(x) => duplicate.mutate(x.id)} onDelete={setDeleting}
            />
          ))}
        </AnimatePresence>
      </div>

      <PreviewDialog biodata={previewing} onClose={() => setPreviewing(null)} />

      <Dialog open={Boolean(deleting)} onClose={() => setDeleting(null)} title={t('biodata.deleteTitle')} description={t('biodata.deleteDesc', { title: deleting?.title ?? '' })}>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" className="btn-secondary" onClick={() => setDeleting(null)}>{t('common.cancel')}</button>
          <button
            type="button" className="btn bg-wine text-ivory hover:bg-wine-dark" disabled={remove.isPending}
            onClick={() => deleting && remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
          >
            {remove.isPending ? t('common.deleting') : t('biodata.delete')}
          </button>
        </div>
      </Dialog>
    </>
  );
}
