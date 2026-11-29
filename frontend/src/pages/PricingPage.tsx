import { useTranslation } from 'react-i18next';
import { Seo } from '@/components/Seo';
import { PageHeader } from '@/components/PageHeader';
import { PricingCards } from '@/features/pricing/PricingCards';

export default function PricingPage() {
  const { t } = useTranslation();
  return (
    <>
      <Seo title={t('price.title')} description={t('price.desc')} />
      <PageHeader title={t('price.title')} desc={t('price.desc')} />
      <div className="container-page py-14">
        <PricingCards />
      </div>
    </>
  );
}
