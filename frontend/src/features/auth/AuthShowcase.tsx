import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LANGUAGES, type BiodataColor, type LanguageCode, type TemplateLayout } from '@vivahcraft/shared';
import { BiodataPreview } from '@/templates/BiodataPreview';
import { buildSampleView } from '@/templates/view';
import { useLanguageStore } from '@/stores/languageStore';

/** "Welcome" in each language, written the way a family would say it. */
const WELCOME: Record<LanguageCode, string> = {
  en: 'Welcome', hi: 'स्वागत है', mr: 'स्वागत आहे', gu: 'સ્વાગત છે', ta: 'நல்வரவு',
  te: 'స్వాగతం', bn: 'স্বাগতম', kn: 'ಸುಸ್ವಾಗತ', ml: 'സ്വാഗതം',
};

/** Cycles through every language, starting with the site language. Stops for reduced motion. */
function useWelcomeCycle(ms = 2400) {
  const reduce = useReducedMotion();
  const start = useLanguageStore((s) => s.language);
  const order = useMemo(() => {
    const i = Math.max(0, LANGUAGES.findIndex((l) => l.code === start));
    return [...LANGUAGES.slice(i), ...LANGUAGES.slice(0, i)].map((l) => l.code as LanguageCode);
  }, [start]);
  const [i, setI] = useState(0);
  useEffect(() => setI(0), [start]);
  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % order.length), ms);
    return () => window.clearInterval(id);
  }, [reduce, order, ms]);
  return order[i]!;
}

/** "Welcome" changing language with a soft blur. Decorative: the page title says it in words. */
export function WelcomeWord({ className = '', showName = true }: { className?: string; showName?: boolean }) {
  const lang = useWelcomeCycle();
  const reduce = useReducedMotion();
  return (
    <div aria-hidden="true" className="relative">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={lang}
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -18, filter: 'blur(10px)' }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
        >
          <p lang={lang} className={`py-[0.1em] font-semibold leading-tight ${className}`}>{WELCOME[lang]}</p>
          {showName && <p className="mt-1 text-xs uppercase tracking-[0.3em] opacity-60">{LANGUAGES.find((l) => l.code === lang)?.name}</p>}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/** Rangoli-style rings of petals; two layers turn slowly in opposite directions. */
function Mandala({ reduce }: { reduce: boolean | null }) {
  const petals = (n: number, r: number, len: number, w: number) =>
    Array.from({ length: n }, (_, i) => <ellipse key={i} cx={0} cy={-r} rx={w} ry={len} transform={`rotate(${(i * 360) / n})`} />);
  const spin = (dir: 1 | -1, duration: number) => (reduce ? {} : { animate: { rotate: 360 * dir }, transition: { duration, repeat: Infinity, ease: 'linear' as const } });
  return (
    <div className="absolute -bottom-40 -right-40 h-[640px] w-[640px] text-gold" aria-hidden="true">
      <motion.svg viewBox="-200 -200 400 400" className="absolute inset-0 h-full w-full opacity-25" fill="none" stroke="currentColor" strokeWidth="1" {...spin(1, 140)}>
        <circle r="192" /><circle r="176" strokeDasharray="2 7" />
        {petals(32, 150, 24, 8)}
        <circle r="118" />
      </motion.svg>
      <motion.svg viewBox="-200 -200 400 400" className="absolute inset-0 h-full w-full opacity-30" fill="none" stroke="currentColor" strokeWidth="1.2" {...spin(-1, 90)}>
        {petals(16, 88, 24, 9)}
        <circle r="56" strokeDasharray="3 5" />
        {petals(8, 32, 18, 7)}
        <circle r="9" />
      </motion.svg>
    </div>
  );
}

const SPARKS = [
  { left: '12%', top: '18%', d: 0 }, { left: '78%', top: '12%', d: 1.1 }, { left: '64%', top: '34%', d: 2.2 },
  { left: '22%', top: '56%', d: 0.6 }, { left: '88%', top: '52%', d: 1.7 }, { left: '40%', top: '8%', d: 2.8 },
  { left: '8%', top: '86%', d: 1.3 }, { left: '52%', top: '62%', d: 0.3 },
];

/** Three sample biodata fanned out, in different languages, templates and colours. */
function CardFan({ reduce }: { reduce: boolean | null }) {
  const site = useLanguageStore((s) => s.language);
  const cards = useMemo(() => {
    const others = LANGUAGES.map((l) => l.code as LanguageCode).filter((c) => c !== site && c !== 'en');
    const picks: [LanguageCode, TemplateLayout, BiodataColor, number][] = [
      [others[1]!, 'royal', 'emerald', -12],
      [site, 'classic', 'maroon', 0],
      [others[3]!, 'minimal', 'royalBlue', 12],
    ];
    return picks.map(([lang, layout, color, rotate]) => ({ lang, layout, rotate, view: buildSampleView(lang, { style: { color } }) }));
  }, [site]);
  return (
    <div className="relative mx-auto mt-10 h-[250px] w-[420px] max-w-full" aria-hidden="true">
      {cards.map((c, i) => (
        <motion.div
          key={c.lang + c.layout}
          className="absolute left-[calc(50%-75px)] top-0 w-[150px] overflow-hidden rounded-lg shadow-[0_20px_50px_-15px_rgba(0,0,0,0.5)] ring-1 ring-white/20"
          style={{ zIndex: i === 1 ? 2 : 1 }}
          initial={reduce ? false : { opacity: 0, y: 80, rotate: 0, x: 0 }}
          animate={reduce ? { rotate: c.rotate, x: (i - 1) * 105 } : { opacity: 1, y: [0, -8, 0], rotate: c.rotate, x: (i - 1) * 105 }}
          transition={{
            opacity: { duration: 0.5, delay: 0.3 + i * 0.12 },
            rotate: { type: 'spring', stiffness: 90, damping: 12, delay: 0.3 + i * 0.12 },
            x: { type: 'spring', stiffness: 90, damping: 14, delay: 0.3 + i * 0.12 },
            y: { duration: 5 + i, repeat: Infinity, ease: 'easeInOut', delay: 1 + i * 0.4 },
          }}
        >
          <BiodataPreview layout={c.layout} view={c.view} />
        </motion.div>
      ))}
    </div>
  );
}

/** Left half of the login and sign-up screens (large screens only). */
export function AuthShowcase() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  return (
    <aside className="relative hidden overflow-hidden bg-gradient-to-br from-wine-dark via-wine to-[#93354B] px-12 py-14 text-ivory lg:flex lg:flex-col" aria-label={t('lang.title')}>
      <Mandala reduce={reduce} />
      <div className="pointer-events-none absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-gold/20 blur-3xl" aria-hidden="true" />
      {SPARKS.map((s, i) => (
        <motion.span
          key={i} aria-hidden="true" className="absolute text-gold"
          style={{ left: s.left, top: s.top, fontSize: i % 2 ? 10 : 14 }}
          animate={reduce ? undefined : { opacity: [0.15, 1, 0.15], scale: [0.7, 1.2, 0.7] }}
          transition={{ duration: 3, repeat: Infinity, delay: s.d, ease: 'easeInOut' }}
        >
          ✦
        </motion.span>
      ))}

      <div className="relative">
        <WelcomeWord className="font-display text-6xl text-gold-soft xl:text-7xl" />
        <motion.h2
          initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-8 max-w-md text-4xl font-semibold leading-tight text-ivory"
        >
          {t('lang.title')}
        </motion.h2>
        <ul className="mt-6 space-y-3">
          {(['perkFree', 'floatLangs', 'perkFast'] as const).map((k, i) => (
            <motion.li
              key={k} className="flex items-center gap-3 text-ivory/90"
              initial={reduce ? false : { opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, delay: 0.35 + i * 0.1 }}
            >
              <span className="grid h-6 w-6 place-items-center rounded-full bg-gold/25 text-gold-soft"><Check size={14} strokeWidth={3} aria-hidden="true" /></span>
              {t(`hero.${k}`)}
            </motion.li>
          ))}
        </ul>
      </div>
      <div className="relative mt-auto pt-6"><CardFan reduce={reduce} /></div>
    </aside>
  );
}
