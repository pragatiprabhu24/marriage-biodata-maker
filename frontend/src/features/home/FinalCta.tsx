import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Reveal } from '@/components/Reveal';

export function FinalCta() {
  const { t } = useTranslation();
  return (
    <section className="container-page py-10">
      <Reveal>
        <div className="relative overflow-hidden rounded-4xl bg-wine px-8 py-16 text-center text-ivory">
          <div className="pattern-dots absolute inset-0 opacity-40" aria-hidden="true" />
          <div className="relative">
            <p className="text-gold" aria-hidden="true">✦</p>
            <h2 className="mt-2 text-4xl font-semibold sm:text-5xl">{t('final.title')}</h2>
            <p className="mx-auto mt-4 max-w-md text-ivory/80">{t('final.desc')}</p>
            <Link to="/register" className="btn mt-8 bg-gold text-ink hover:bg-gold-soft">{t('final.cta')}</Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
