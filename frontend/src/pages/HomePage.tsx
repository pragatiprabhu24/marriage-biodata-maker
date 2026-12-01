import { useTranslation } from 'react-i18next';
import { Seo } from '@/components/Seo';
import { SectionHeading } from '@/components/SectionHeading';
import { HeroSection } from '@/features/home/HeroSection';
import { LanguageWall } from '@/features/home/LanguageWall';
import { HowItWorks } from '@/features/home/HowItWorks';
import { LookGallery } from '@/features/home/LookGallery';
import { Features } from '@/features/home/Features';
import { FinalCta } from '@/features/home/FinalCta';
import { PricingCards } from '@/features/pricing/PricingCards';
import { FaqList } from '@/features/faq/FaqList';
import { BILLING_ENABLED } from '@/config/features';

export default function HomePage() {
  const { t } = useTranslation();
  return (
    <>
      <Seo title={t('brand.tagline')} description={t('hero.desc')} />
      <HeroSection />
      <LanguageWall />
      <HowItWorks />
      <LookGallery />
      <Features />
      {BILLING_ENABLED && <section className="container-page py-20" id="pricing">
        <SectionHeading title={t('price.title')} desc={t('price.desc')} />
        <PricingCards />
      </section>}
      <section className="container-page py-20" id="faq">
        <SectionHeading title={t('faq.title')} />
        <FaqList />
      </section>
      <FinalCta />
    </>
  );
}
