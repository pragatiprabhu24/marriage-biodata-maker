import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LANGUAGES, TEMPLATES, type LanguageCode, type TemplateLayout } from '@vivahcraft/shared';
import { BiodataPreview } from '@/templates/BiodataPreview';

const HERO_LANGS: LanguageCode[] = ['en', 'hi', 'mr', 'ta'];
const HERO_TEMPLATES = TEMPLATES.filter((t) => t.layout !== null);

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button" onClick={onClick} aria-pressed={active}
      className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${active ? 'bg-wine text-ivory' : 'bg-white/70 text-ink/70 hover:bg-white'}`}
    >
      {children}
    </button>
  );
}

function HeroPreview() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const [lang, setLang] = useState<LanguageCode>('en');
  const [layout, setLayout] = useState<TemplateLayout>('classic');

  return (
    <div className="mx-auto w-full max-w-[420px]">
      <motion.div
        animate={reduce ? undefined : { y: [0, -10, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="relative"
      >
        <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gold/20 blur-2xl" aria-hidden="true" />
        <div className="overflow-hidden rounded-xl border border-gold/30 shadow-soft" aria-label={t('hero.previewLabel')}>
          <AnimatePresence mode="wait">
            <motion.div
              key={`${layout}-${lang}`}
              initial={reduce ? false : { opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <BiodataPreview layout={layout} lang={lang} />
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
      <div className="mt-6 flex flex-col items-center gap-3">
        <div role="group" aria-label={t('hero.previewTemplate')} className="flex flex-wrap justify-center gap-2">
          {HERO_TEMPLATES.map((tpl) => tpl.layout && (
            <Chip key={tpl.id} active={layout === tpl.layout} onClick={() => setLayout(tpl.layout as TemplateLayout)}>
              {t(`tplItems.${tpl.id}.name`)}
            </Chip>
          ))}
        </div>
        <div role="group" aria-label={t('hero.previewLanguage')} className="flex flex-wrap justify-center gap-2">
          {HERO_LANGS.map((code) => (
            <Chip key={code} active={lang === code} onClick={() => setLang(code)}>
              {LANGUAGES.find((l) => l.code === code)?.native}
            </Chip>
          ))}
        </div>
      </div>
    </div>
  );
}

export function HeroSection() {
  const { t } = useTranslation();
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-cream/60 to-ivory">
      <div className="pattern-dots absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="container-page relative grid items-center gap-14 py-16 lg:grid-cols-[1.05fr_1fr] lg:py-24">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/70 px-4 py-1.5 text-xs font-medium text-wine">
            <span className="text-gold" aria-hidden="true">✦</span>{t('hero.badge')}
          </span>
          <h1 className="mt-6 text-5xl font-semibold leading-[1.08] text-wine sm:text-6xl lg:text-7xl">{t('hero.title')}</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{t('hero.desc')}</p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link to="/register" className="btn-primary">{t('hero.cta1')}<ArrowRight size={16} aria-hidden="true" /></Link>
            <Link to="/templates" className="btn-secondary">{t('hero.cta2')}</Link>
          </div>
          <p className="mt-6 flex items-center gap-2 text-sm text-muted">
            <ShieldCheck size={16} className="text-gold" aria-hidden="true" />{t('hero.note')}
          </p>
        </motion.div>
        <HeroPreview />
      </div>
    </section>
  );
}
