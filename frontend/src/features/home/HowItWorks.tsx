import { Download, Languages, PenLine } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Reveal } from '@/components/Reveal';
import { SectionHeading } from '@/components/SectionHeading';

const STEPS = [
  { key: 's1', Icon: Languages }, { key: 's2', Icon: PenLine }, { key: 's3', Icon: Download },
] as const;

export function HowItWorks() {
  const { t } = useTranslation();
  return (
    <section className="container-page py-20">
      <SectionHeading title={t('how.title')} />
      <ol className="grid gap-6 md:grid-cols-3">
        {STEPS.map(({ key, Icon }, i) => (
          <Reveal key={key} delay={i * 0.1}>
            <li className="card relative h-full p-8">
              <span className="absolute right-6 top-4 font-display text-6xl text-gold/30" aria-hidden="true">{i + 1}</span>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-wine-soft text-wine"><Icon size={22} aria-hidden="true" /></span>
              <h3 className="mt-5 text-2xl font-semibold text-wine">{t(`how.${key}.title`)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t(`how.${key}.desc`)}</p>
            </li>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
