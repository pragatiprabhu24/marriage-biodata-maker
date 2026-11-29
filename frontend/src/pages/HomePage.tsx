import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Seo } from '@/components/Seo';
import { SectionHeading } from '@/components/SectionHeading';
import { HeroSection } from '@/features/home/HeroSection';
import { HowItWorks } from '@/features/home/HowItWorks';
import { Features } from '@/features/home/Features';
import { FinalCta } from '@/features/home/FinalCta';
import { LanguageShowcase } from '@/features/languages/LanguageShowcase';
import { TemplateGallery } from '@/features/templates/TemplateGallery';
import { PricingCards } from '@/features/pricing/PricingCards';
import { FaqList } from '@/features/faq/FaqList';

export default function HomePage() {
  const { t } = useTranslation();
  return (
    <>
      <Seo title={t('brand.tagline')} description={t('hero.desc')} />
      <HeroSection />
      <section className="container-page py-20" id="languages">
        <SectionHeading title={t('lang.title')} desc={t('lang.desc')} />
        <LanguageShowcase />
      </section>
      <section className="bg-cream py-20" id="templates">
        <div className="container-page">
          <SectionHeading title={t('tpl.title')} desc={t('tpl.desc')} />
          <TemplateGallery limit={6} />
          <div className="mt-10 text-center">
            <Link to="/templates" className="btn-secondary">{t('tpl.viewAll')}</Link>
          </div>
        </div>
      </section>
      <HowItWorks />
      <Features />
      <section className="container-page py-20" id="pricing">
        <SectionHeading title={t('price.title')} desc={t('price.desc')} />
        <PricingCards />
      </section>
      <section className="container-page pb-20" id="faq">
        <SectionHeading title={t('faq.title')} />
        <FaqList />
      </section>
      <FinalCta />
    </>
  );
}
