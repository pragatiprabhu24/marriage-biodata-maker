import { useTranslation } from 'react-i18next';
import { Seo } from '@/components/Seo';
import { PageHeader } from '@/components/PageHeader';

interface Section { h: string; p: string }

export default function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const { t } = useTranslation();
  const title = t(`legal.${kind}Title`);
  const sections = t(`legal.${kind}`, { returnObjects: true }) as Section[];
  return (
    <>
      <Seo title={title} description={sections[0]?.p ?? title} />
      <PageHeader title={title} />
      <article className="container-page max-w-3xl space-y-8 py-14">
        <p className="rounded-xl bg-gold-soft px-4 py-3 text-sm">{t('legal.notice')}</p>
        {sections.map((s) => (
          <section key={s.h}>
            <h2 className="text-2xl font-semibold text-wine">{s.h}</h2>
            <p className="mt-2 leading-relaxed text-muted">{s.p}</p>
          </section>
        ))}
      </article>
    </>
  );
}
