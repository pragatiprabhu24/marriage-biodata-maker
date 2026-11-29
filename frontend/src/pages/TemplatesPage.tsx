import { useTranslation } from 'react-i18next';
import { Seo } from '@/components/Seo';
import { PageHeader } from '@/components/PageHeader';
import { TemplateGallery } from '@/features/templates/TemplateGallery';

export default function TemplatesPage() {
  const { t } = useTranslation();
  return (
    <>
      <Seo title={t('tpl.pageTitle')} description={t('tpl.pageDesc')} />
      <PageHeader title={t('tpl.pageTitle')} desc={t('tpl.pageDesc')} />
      <div className="container-page py-14">
        <TemplateGallery withFilters />
      </div>
    </>
  );
}
