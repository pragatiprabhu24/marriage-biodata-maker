import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { BiodataColor, BiodataFont, LanguageCode, TemplateLayout } from '@vivahcraft/shared';
import { SectionHeading } from '@/components/SectionHeading';
import { BiodataPreview } from '@/templates/BiodataPreview';
import { buildSampleView } from '@/templates/view';
import { useSession } from '@/features/auth/useSession';

/** Six combinations of template, font and colour, each shown in a different language. */
const LOOKS: { lang: LanguageCode; layout: TemplateLayout; templateId: string; font: BiodataFont; color: BiodataColor }[] = [
  { lang: 'mr', layout: 'classic', templateId: 'classic-traditional', font: 'classic', color: 'maroon' },
  { lang: 'ta', layout: 'royal', templateId: 'royal-burgundy', font: 'traditional', color: 'emerald' },
  { lang: 'hi', layout: 'minimal', templateId: 'minimal-modern', font: 'modern', color: 'rose' },
  { lang: 'te', layout: 'classic', templateId: 'classic-traditional', font: 'elegant', color: 'royalBlue' },
  { lang: 'gu', layout: 'royal', templateId: 'royal-burgundy', font: 'classic', color: 'saffron' },
  { lang: 'en', layout: 'minimal', templateId: 'minimal-modern', font: 'elegant', color: 'purple' },
];

export function LookGallery() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const { status } = useSession();
  const looks = useMemo(() => LOOKS.map((l) => ({ ...l, view: buildSampleView(l.lang, { style: { font: l.font, color: l.color } }) })), []);
  const signedIn = status === 'authenticated';

  return (
    <section id="templates" className="bg-cream py-20">
      <div className="container-page">
        <SectionHeading title={t('home.galleryTitle')} desc={t('home.galleryDesc')} />
        <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {looks.map((l, i) => (
            <motion.li
              key={`${l.lang}-${l.layout}-${l.color}`}
              initial={reduce ? false : { opacity: 0, y: 40, rotate: i % 2 ? 2 : -2 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: (i % 3) * 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.div
                whileHover={reduce ? undefined : { y: -10, rotate: i % 2 ? 1.2 : -1.2 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                className="mx-auto max-w-[320px] overflow-hidden rounded-xl bg-white shadow-soft ring-1 ring-gold/20 transition-shadow hover:shadow-[0_30px_60px_-20px_rgba(43,36,35,0.35)]"
              >
                <BiodataPreview layout={l.layout} view={l.view} />
              </motion.div>
              <p className="mt-4 text-center text-sm font-semibold text-ink">{t(`tplItems.${l.templateId}.name`)}</p>
              <p className="text-center text-xs text-muted">{t(`editor.fonts.${l.font}`)} · {t(`editor.colors.${l.color}`)}</p>
            </motion.li>
          ))}
        </ul>
        <div className="mt-14 flex flex-wrap items-center justify-center gap-4">
          <Link to={signedIn ? '/biodata/new' : '/register'} state={signedIn ? undefined : { from: '/biodata/new' }} className="btn-primary group !px-7 !py-3.5 text-base">
            {t('home.createYours')}<ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
          </Link>
          <Link to="/templates" className="btn-secondary">{t('tpl.viewAll')}</Link>
        </div>
      </div>
    </section>
  );
}
