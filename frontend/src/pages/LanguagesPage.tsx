import { useTranslation } from 'react-i18next';
import { Seo } from '@/components/Seo';
import { PageHeader } from '@/components/PageHeader';
import { LanguageShowcase } from '@/features/languages/LanguageShowcase';

export default function LanguagesPage() {
  const { t } = useTranslation();
  return (
    <>
      <Seo title={t('lang.pageTitle')} description={t('lang.pageDesc')} />
      <PageHeader title={t('lang.pageTitle')} desc={t('lang.pageDesc')} />
      <div className="container-page py-14">
        <LanguageShowcase />
        <div className="card mt-14 p-8 text-center">
          <h2 className="text-3xl font-semibold text-wine">{t('lang.bilingualTitle')}</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted">{t('lang.bilingualDesc')}</p>
        </div>
      </div>
    </>
  );
}
