import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, type Variants } from 'framer-motion';
import { ArrowRight, Check, Languages, Sparkles, UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BIODATA_COLORS, LANGUAGES, TEMPLATES, type BiodataColor, type LanguageCode, type TemplateLayout } from '@vivahcraft/shared';
import { BiodataPreview } from '@/templates/BiodataPreview';
import { buildSampleView } from '@/templates/view';
import { COLOR_THEMES } from '@/templates/theme';
import { useLanguageStore } from '@/stores/languageStore';
import { useSession } from '@/features/auth/useSession';
import { saveHeroDraft } from './heroDraft';

/** How long each language stays on the card during the automatic tour. */
const TOUR_MS = 3200;
const TOUR_LAYOUTS = TEMPLATES.filter((tpl) => tpl.status === 'available' && tpl.layout).map((tpl) => tpl.layout as TemplateLayout);

/** Letters from each script drifting in the background. */
const GLYPHS = [
  { ch: 'अ', lang: 'hi', left: '4%', top: '14%', size: '8rem', dur: 13 },
  { ch: 'ક', lang: 'gu', left: '38%', top: '6%', size: '5rem', dur: 11 },
  { ch: 'த', lang: 'ta', left: '90%', top: '10%', size: '6.5rem', dur: 14 },
  { ch: 'అ', lang: 'te', left: '48%', top: '78%', size: '7rem', dur: 12 },
  { ch: 'অ', lang: 'bn', left: '12%', top: '72%', size: '6rem', dur: 15 },
  { ch: 'ಕ', lang: 'kn', left: '82%', top: '82%', size: '5.5rem', dur: 10 },
  { ch: 'മ', lang: 'ml', left: '64%', top: '40%', size: '4.5rem', dur: 16 },
  { ch: 'म', lang: 'mr', left: '30%', top: '90%', size: '4rem', dur: 12 },
] as const;

const nativeName = (code: LanguageCode) => LANGUAGES.find((l) => l.code === code)?.native ?? code;

/**
 * The automatic tour: every few seconds the card moves to the next language (starting with the
 * site language) and, to show the variety on offer, the next template and colour as well.
 */
function useTour(start: LanguageCode, playing: boolean) {
  const order = useMemo(() => {
    const i = Math.max(0, LANGUAGES.findIndex((l) => l.code === start));
    return [...LANGUAGES.slice(i), ...LANGUAGES.slice(0, i)].map((l) => l.code as LanguageCode);
  }, [start]);
  const [step, setStep] = useState(0);
  useEffect(() => setStep(0), [start]);
  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => setStep((n) => n + 1), TOUR_MS);
    return () => window.clearTimeout(id);
  }, [step, playing]);
  return {
    lang: order[step % order.length]!,
    layout: TOUR_LAYOUTS[step % TOUR_LAYOUTS.length]!,
    color: BIODATA_COLORS[step % BIODATA_COLORS.length]!,
  };
}

function Backdrop({ reduce }: { reduce: boolean | null }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="pattern-dots absolute inset-0 opacity-60" />
      <motion.div
        className="absolute -left-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-gold/25 blur-3xl"
        animate={reduce ? undefined : { x: [0, 60, 0], y: [0, 40, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -bottom-40 right-0 h-[30rem] w-[30rem] rounded-full bg-wine/10 blur-3xl"
        animate={reduce ? undefined : { x: [0, -50, 0], y: [0, -30, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
      {GLYPHS.map((g, i) => (
        <motion.span
          key={g.ch} lang={g.lang}
          className="absolute hidden select-none font-semibold text-wine/[0.06] lg:block"
          style={{ left: g.left, top: g.top, fontSize: g.size, lineHeight: 1 }}
          animate={reduce ? undefined : { y: [0, -24, 0], rotate: [-5, 5, -5] }}
          transition={{ duration: g.dur, repeat: Infinity, ease: 'easeInOut', delay: i * 0.6 }}
        >
          {g.ch}
        </motion.span>
      ))}
    </div>
  );
}

/** Headline whose language name changes script with the card. Screen readers get one steady sentence. */
function RotatingTitle({ lang, reduce }: { lang: LanguageCode; reduce: boolean | null }) {
  const { t } = useTranslation();
  const MARK = '⁣';
  const [before, after = ''] = t('hero.rotTitle', { language: MARK }).split(MARK);
  return (
    <h1 className="mt-6 text-5xl font-semibold leading-[1.15] text-ink sm:text-6xl lg:text-[4.2rem]">
      <span className="sr-only">{t('hero.rotTitle', { language: t('hero.floatLangs') })}</span>
      <span aria-hidden="true">
        {before}
        <motion.span layout={!reduce} className="relative inline-flex whitespace-nowrap align-baseline" transition={{ duration: 0.4, ease: 'easeOut' }}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={lang} lang={lang}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: '0.4em', filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: '-0.4em', filter: 'blur(10px)' }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="inline-block bg-gradient-to-r from-wine via-[#B4485F] to-gold bg-clip-text py-[0.12em] text-transparent"
            >
              {nativeName(lang)}
            </motion.span>
          </AnimatePresence>
          <svg className="absolute -bottom-[0.05em] left-0 h-[0.28em] w-full overflow-visible" viewBox="0 0 200 12" preserveAspectRatio="none">
            <motion.path
              key={lang} d="M2 8 C 40 2, 80 12, 120 6 S 180 4, 198 7"
              fill="none" stroke="#C7A66A" strokeWidth="3" strokeLinecap="round" pathLength={1} strokeDasharray="1"
              initial={{ strokeDashoffset: reduce ? 0 : 1 }} animate={{ strokeDashoffset: 0 }} transition={{ duration: 0.8, ease: 'easeInOut', delay: 0.15 }}
            />
          </svg>
        </motion.span>
        {after}
      </span>
    </h1>
  );
}

/** Card that tilts toward the pointer and flips to the next language. */
function TiltingCard({ lang, layout, name, color, reduce, onHoverChange }: {
  lang: LanguageCode; layout: TemplateLayout; name: string; color: BiodataColor; reduce: boolean | null; onHoverChange: (h: boolean) => void;
}) {
  const { t } = useTranslation();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 140, damping: 16 });
  const rotateY = useSpring(ry, { stiffness: 140, damping: 16 });
  const view = useMemo(() => buildSampleView(lang, { name, style: { color } }), [lang, name, color]);
  const accent = COLOR_THEMES[color].accent;

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 12);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 12);
  };
  const onLeave = () => { rx.set(0); ry.set(0); onHoverChange(false); };

  const chip = 'absolute z-10 hidden items-center gap-1.5 rounded-full border border-gold/40 bg-white/90 px-3 py-1.5 text-xs font-semibold text-ink shadow-soft backdrop-blur sm:inline-flex';
  const bob = (d: number) => (reduce ? {} : { animate: { y: [0, -8, 0] }, transition: { duration: d, repeat: Infinity, ease: 'easeInOut' as const } });

  return (
    <div className="relative mx-auto w-full max-w-[400px]" onMouseMove={onMove} onMouseEnter={() => onHoverChange(true)} onMouseLeave={onLeave}>
      {/* Slowly turning glow in the chosen colour. */}
      <motion.div
        aria-hidden="true"
        className="absolute -inset-10 -z-10 rounded-full opacity-50 blur-3xl"
        style={{ background: `conic-gradient(from 0deg, ${accent}, #C7A66A, ${accent}55, #C7A66A, ${accent})` }}
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      />
      <motion.span className={`${chip} -left-8 top-10`} {...bob(4)}><Check size={13} className="text-emerald-600" aria-hidden="true" />{t('hero.perkFree')}</motion.span>
      <motion.span className={`${chip} -right-10 top-1/3`} {...bob(5)}><Languages size={13} className="text-wine" aria-hidden="true" />{t('hero.floatLangs')}</motion.span>
      <motion.span className={`${chip} -bottom-4 -left-6`} {...bob(4.5)}><Sparkles size={13} className="text-gold" aria-hidden="true" />{t('hero.previewLabel')}</motion.span>

      <motion.div style={{ rotateX, rotateY, transformPerspective: 1200 }} animate={reduce ? undefined : { y: [0, -10, 0] }} transition={{ y: { duration: 6, repeat: Infinity, ease: 'easeInOut' } }}>
        <div style={{ perspective: 1400 }} aria-label={t('hero.previewLabel')} role="img">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${lang}-${layout}`}
              initial={reduce ? { opacity: 0 } : { rotateY: 75, opacity: 0, scale: 0.96 }}
              animate={{ rotateY: 0, opacity: 1, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { rotateY: -75, opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.38, ease: 'easeInOut' }}
              className="overflow-hidden rounded-xl border border-gold/30 bg-white shadow-[0_30px_80px_-20px_rgba(43,36,35,0.35)]"
            >
              <BiodataPreview layout={layout} view={view} />
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } } };
const rise: Variants = { hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } } };

function CtaButton({ to, state, onClick, label, className = '' }: { to: string; state?: object; onClick: () => void; label: string; className?: string }) {
  return (
    <Link to={to} state={state} onClick={onClick} className={`btn-primary group relative overflow-hidden !px-7 !py-3.5 text-base ${className}`}>
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-shine bg-gradient-to-r from-transparent via-white/35 to-transparent" />
      <span className="relative">{label}</span>
      <ArrowRight size={18} aria-hidden="true" className="relative transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

/** On phones, a "Create" bar slides up once the hero's own button has scrolled out of view. */
function StickyCta({ watchRef, children }: { watchRef: React.RefObject<HTMLElement>; children: React.ReactNode }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = watchRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setShow(!entry!.isIntersecting && entry!.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, [watchRef]);
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/30 bg-ivory/95 p-3 shadow-soft backdrop-blur md:hidden"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function HeroSection() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const siteLang = useLanguageStore((s) => s.language);
  const { status } = useSession();
  const tryRef = useRef<HTMLDivElement>(null);

  // The tour pauses while the pointer is on the card, and never runs for people who prefer reduced motion.
  const [hovering, setHovering] = useState(false);
  const { lang, layout, color } = useTour(siteLang, !reduce && !hovering);
  const [name, setName] = useState('');

  const signedIn = status === 'authenticated';
  const cta = {
    to: signedIn ? '/biodata/new' : '/register',
    state: signedIn ? undefined : { from: '/biodata/new' },
    onClick: () => saveHeroDraft({ name, templateId: '', color: 'maroon' }),
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-cream via-ivory to-ivory">
      <Backdrop reduce={reduce} />
      <div className="container-page relative grid items-center gap-16 py-14 lg:grid-cols-[1.05fr_1fr] lg:py-20">
        <motion.div variants={stagger} initial="hidden" animate="show">
          <motion.span variants={rise} className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/80 px-4 py-1.5 text-xs font-semibold text-wine shadow-card">
            <Sparkles size={14} className="text-gold" aria-hidden="true" />{t('hero.badgeFree')}
          </motion.span>
          <motion.div variants={rise}><RotatingTitle lang={lang} reduce={reduce} /></motion.div>
          <motion.p variants={rise} className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{t('hero.desc')}</motion.p>

          <motion.div ref={tryRef} variants={rise} className="mt-8 max-w-xl rounded-3xl border border-gold/30 bg-white/80 p-4 shadow-soft backdrop-blur sm:p-5">
            <label htmlFor="hero-name" className="flex items-center gap-2 text-sm font-semibold text-ink">
              <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </span>
              {t('hero.tryLabel')}
            </label>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <UserRound size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
                <input
                  id="hero-name" type="text" value={name} maxLength={60} autoComplete="name"
                  onChange={(e) => setName(e.target.value)} placeholder={t('hero.namePlaceholder')}
                  className="input !rounded-full !py-3.5 !pl-11 text-base"
                />
              </div>
              <CtaButton {...cta} label={name.trim() ? t('hero.continue') : t('hero.cta1')} className="justify-center" />
            </div>
          </motion.div>

          <motion.ul variants={rise} className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink/75">
            {(['perkFree', 'perkNoCard', 'perkFast'] as const).map((k) => (
              <li key={k} className="flex items-center gap-1.5">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-100 text-emerald-700"><Check size={12} strokeWidth={3} aria-hidden="true" /></span>
                {t(`hero.${k}`)}
              </li>
            ))}
            <li><Link to="/templates" className="font-semibold text-wine hover:underline">{t('hero.cta2')} →</Link></li>
          </motion.ul>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.2, ease: 'easeOut' }}>
          <TiltingCard lang={lang} layout={layout} name={name} color={color} reduce={reduce} onHoverChange={setHovering} />
        </motion.div>
      </div>

      <StickyCta watchRef={tryRef}>
        <CtaButton {...cta} label={t('hero.cta1')} className="w-full justify-center" />
      </StickyCta>
    </section>
  );
}
