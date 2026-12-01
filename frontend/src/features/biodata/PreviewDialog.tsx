import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { BiodataSummary } from '@vivahcraft/shared';
import { Dialog } from '@/components/Dialog';
import { BiodataPreview } from '@/templates/BiodataPreview';
import { useLanguageStore } from '@/stores/languageStore';
import { isBlankView, layoutFor, viewForBiodata } from './templateLayout';

export function PreviewDialog({ biodata, onClose }: { biodata: BiodataSummary | null; onClose: () => void }) {
  const { t } = useTranslation();
  const lang = useLanguageStore((s) => s.language);
  const view = useMemo(() => (biodata ? viewForBiodata(biodata, lang) : null), [biodata, lang]);
  return (
    <Dialog
      open={Boolean(biodata)} onClose={onClose} title={biodata?.title ?? ''}
      description={view && isBlankView(view) ? t('editor.emptyPreview') : undefined} size="lg"
    >
      {biodata && view && (
        <div className="space-y-5">
          <div className="mx-auto max-w-md overflow-hidden rounded-xl border border-gold/30 shadow-card">
            <BiodataPreview layout={layoutFor(biodata.templateId)} view={view} />
          </div>
          <div className="flex justify-center">
            <Link to={`/biodata/${biodata.id}`} className="btn-primary"><Pencil size={15} aria-hidden="true" />{t('biodata.edit')}</Link>
          </div>
        </div>
      )}
    </Dialog>
  );
}
