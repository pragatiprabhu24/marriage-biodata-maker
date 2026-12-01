import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { Check, Download, FileText, Palette, PenLine } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BIODATA_COLORS, type TemplateLayout } from '@vivahcraft/shared';
import { SectionHeading } from '@/components/SectionHeading';
import { BiodataPreview } from '@/templates/BiodataPreview';
import { buildSampleView } from '@/templates/view';
import { COLOR_THEMES } from '@/templates/theme';
import { useLanguageStore } from '@/stores/languageStore';

const STEPS = [
  { key: 's1', Icon: PenLine }, { key: 's2', Icon: Palette }, { key: 's3', Icon: Download },
] as const;
const STEP_MS = 4800;
const LAYOUTS: TemplateLayout[] = ['classic', 'royal', 'minimal'];
const TEMPLATE_IDS: Record<TemplateLayout, string> = { classic: 'classic-traditional', royal: 'royal-burgundy', minimal: 'minimal-modern' };

/** Text that types itself out, with a blinking caret while it is being typed. */
function Typed({ text, start, reduce }: { text: string; start: number; reduce: boolean | null }) {
  const [n, setN] = useState(reduce ? text.length : 0);
  useEffect(() => {
    if (reduce) return;
    setN(0);
    let id = 0;
    const begin = window.setTimeout(() => {
      id = window.setInterval(() => setN((c) => (c >= text.length ? c : c + 1)), 55);
    }, start);
    return () => { window.clearTimeout(begin); window.clearInterval(id); };
  }, [text, start, reduce]);
  const typing = n < text.length;
  return (
    <span>
      {Array.from(text).slice(0, n).join('')}
      {typing && <span className="ml-px inline-block h-[1.1em] w-0.5 translate-y-[0.15em] animate-pulse bg-wine" />}
    </span>
  );
}

/** Step 1: a small form filling itself in. */
function FormStage({ reduce }: { reduce: boolean | null }) {
  const { t } = useTranslation();
  const fields = [
    [t('editor.firstName'), t('bio.sample.name')],
    [t('bio.occupation'), t('bio.sample.occupation')],
    [t('bio.location'), t('bio.sample.location')],
  ] as const;
  let delay = 300;
  return (
    <div className="space-y-4 p-6 sm:p-8">
      {fields.map(([label, value]) => {
        const start = delay;
        delay += Array.from(value).length * 55 + 350;
        return (
          <div key={label}>
            <p className="mb-1.5 text-xs font-medium text-muted">{label}</p>
            <div className="rounded-xl border border-gold/40 bg-white px-4 py-3 text-sm text-ink shadow-sm"><Typed text={value} start={start} reduce={reduce} /></div>
          </div>
        );
      })}
    </div>
  );
}

/** Step 2: templates and colours changing on a live preview. */
function DesignStage({ reduce }: { reduce: boolean | null }) {
  const { t } = useTranslation();
  const lang = useLanguageStore((s) => s.language);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setI((n) => n + 1), 800);
    return () => window.clearInterval(id);
  }, [reduce]);
  const color = BIODATA_COLORS[i % BIODATA_COLORS.length]!;
  const layout = LAYOUTS[Math.floor(i / 2) % LAYOUTS.length]!;
  const view = useMemo(() => buildSampleView(lang, { style: { color } }), [lang, color]);
  return (
    <div className="grid h-full grid-cols-[1fr_44%] items-center gap-5 p-6 sm:p-8">
      <div className="space-y-5">
        <div className="flex flex-wrap gap-1.5">
          {LAYOUTS.map((l) => (
            <span key={l} className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${l === layout ? 'border-wine bg-wine text-ivory' : 'border-gold/40 text-ink/60'}`}>
              {t(`tplItems.${TEMPLATE_IDS[l]}.name`)}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {BIODATA_COLORS.map((c) => (
            <motion.span
              key={c} className="h-6 w-6 rounded-full"
              animate={{ scale: c === color ? 1.25 : 1 }}
              style={{ background: COLOR_THEMES[c].accent, boxShadow: c === color ? `0 0 0 2px #fff, 0 0 0 4px ${COLOR_THEMES[c].accent}` : `inset 0 0 0 3px ${COLOR_THEMES[c].gold}` }}
            />
          ))}
        </div>
        <p className="text-sm font-semibold text-ink">{t(`editor.colors.${color}`)}</p>
      </div>
      <div className="overflow-hidden rounded-lg shadow-soft ring-1 ring-gold/20">
        <BiodataPreview layout={layout} view={view} />
      </div>
    </div>
  );
}

/** Step 3: the finished document dropping into place as a PDF. */
function DownloadStage({ reduce }: { reduce: boolean | null }) {
  const { t } = useTranslation();
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 p-8 text-center">
      <motion.div
        className="relative grid h-28 w-24 place-items-center rounded-xl border border-gold/40 bg-white shadow-soft"
        initial={reduce ? false : { y: -40, opacity: 0, rotate: -6 }} animate={{ y: 0, opacity: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 160, damping: 14 }}
      >
        <FileText size={40} className="text-wine" aria-hidden="true" />
        <span className="absolute -bottom-2 rounded-md bg-wine px-2 py-0.5 text-[10px] font-bold text-ivory">PDF</span>
        <motion.span
          className="absolute -right-3 -top-3 grid h-9 w-9 place-items-center rounded-full bg-emerald-500 text-white shadow-card"
          initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.7, type: 'spring', stiffness: 300, damping: 12 }}
        >
          <Check size={18} strokeWidth={3} aria-hidden="true" />
        </motion.span>
      </motion.div>
      <motion.div
        className="flex items-center gap-2 rounded-full bg-wine px-5 py-2.5 text-sm font-semibold text-ivory shadow-card"
        animate={reduce ? undefined : { y: [0, -4, 0] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Download size={16} aria-hidden="true" />A4 · PDF
      </motion.div>
      <p className="max-w-xs text-sm text-muted">{t('how.s3.desc')}</p>
    </div>
  );
}

/** Three steps that play themselves once scrolled into view; picking one jumps straight to it. */
export function HowItWorks() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const [active, setActive] = useState(0);
  const playing = inView && !reduce;

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => setActive((a) => (a + 1) % STEPS.length), STEP_MS);
    return () => window.clearTimeout(id);
  }, [active, playing]);

  const stages = [FormStage, DesignStage, DownloadStage];
  const Stage = stages[active]!;

  return (
    <section className="container-page py-20">
      <SectionHeading title={t('how.title')} />
      <div ref={ref} className="grid items-center gap-8 lg:grid-cols-[1fr_1.15fr]">
        <ol className="space-y-3">
          {STEPS.map(({ key, Icon }, i) => {
            const on = i === active;
            return (
              <li key={key}>
                <button
                  type="button" onClick={() => setActive(i)} aria-current={on ? 'step' : undefined}
                  className={`relative w-full overflow-hidden rounded-2xl border p-5 text-left transition-all duration-300 ${on ? 'border-wine/30 bg-white shadow-soft' : 'border-transparent hover:bg-white/60'}`}
                >
                  <div className="flex items-start gap-4">
                    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl transition-colors ${on ? 'bg-wine text-ivory' : 'bg-wine-soft text-wine'}`}>
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-gold">{i + 1}</p>
                      <h3 className={`text-2xl font-semibold transition-colors ${on ? 'text-wine' : 'text-ink/70'}`}>{t(`how.${key}.title`)}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted">{t(`how.${key}.desc`)}</p>
                    </div>
                  </div>
                  {on && playing && (
                    <motion.span key={`bar-${active}`} className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-wine to-gold" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: STEP_MS / 1000, ease: 'linear' }} />
                  )}
                </button>
              </li>
            );
          })}
        </ol>
        <div className="relative" aria-hidden="true">
          <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-gold/25 via-wine/10 to-transparent blur-2xl" />
          <div className="card h-[340px] overflow-hidden bg-ivory/90 sm:h-[360px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={active} className="h-full"
                initial={reduce ? false : { opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: -30 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              >
                <Stage reduce={reduce} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
