import { useTranslation } from 'react-i18next';
import type { BiodataSummary } from '@vivahcraft/shared';
import { Dialog } from '@/components/Dialog';
import { BiodataPreview } from '@/templates/BiodataPreview';
import { layoutFor } from './templateLayout';

export function PreviewDialog({ biodata, onClose }: { biodata: BiodataSummary | null; onClose: () => void }) {
  const { t } = useTranslation();
  return (
    <Dialog open={Boolean(biodata)} onClose={onClose} title={biodata?.title ?? ''} description={t('biodata.sampleNotice')} size="lg">
      {biodata && (
        <div className="mx-auto max-w-md overflow-hidden rounded-xl border border-gold/30 shadow-card">
          <BiodataPreview layout={layoutFor(biodata.templateId)} lang={biodata.language} />
        </div>
      )}
    </Dialog>
  );
}
