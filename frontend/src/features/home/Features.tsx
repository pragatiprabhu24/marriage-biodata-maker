import { Eye, Lock, Users, Type, Image as ImageIcon, SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Reveal } from '@/components/Reveal';
import { SectionHeading } from '@/components/SectionHeading';

const FEATURES = [
  { key: 'f1', Icon: Eye }, { key: 'f2', Icon: Type }, { key: 'f3', Icon: SlidersHorizontal },
  { key: 'f4', Icon: Lock }, { key: 'f5', Icon: ImageIcon }, { key: 'f6', Icon: Users },
] as const;

export function Features() {
  const { t } = useTranslation();
  return (
    <section className="bg-cream py-20">
      <div className="container-page">
        <SectionHeading title={t('feat.title')} />
        <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ key, Icon }, i) => (
            <Reveal key={key} delay={(i % 3) * 0.08}>
              <div className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold/50 text-wine"><Icon size={20} aria-hidden="true" /></span>
                <div>
                  <h3 className="text-xl font-semibold text-wine">{t(`feat.${key}.title`)}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{t(`feat.${key}.desc`)}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
