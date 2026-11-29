import { useTranslation } from 'react-i18next';
import { Seo } from '@/components/Seo';
import { PageHeader } from '@/components/PageHeader';
import { FaqList } from '@/features/faq/FaqList';

export default function FaqPage() {
  const { t } = useTranslation();
  return (
    <>
      <Seo title={t('faq.title')} description={t('faq.pageDesc')} />
      <PageHeader title={t('faq.title')} desc={t('faq.pageDesc')} />
      <div className="container-page py-14">
        <FaqList />
      </div>
    </>
  );
}
