import { useEffect, useMemo, useRef, useState } from 'react';
import {
  animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform,
  type AnimationPlaybackControls, type MotionValue, type PanInfo,
} from 'framer-motion';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BIODATA_COLORS, LANGUAGES, type LanguageCode, type TemplateLayout } from '@vivahcraft/shared';
import { BiodataPreview } from '@/templates/BiodataPreview';
import { buildSampleView, type BiodataView } from '@/templates/view';
import { useLanguageStore } from '@/stores/languageStore';

const LAYOUTS: TemplateLayout[] = ['classic', 'royal', 'minimal'];
const COUNT = LANGUAGES.length;
const HOLD_MS = 2600;
const SPRING = { type: 'spring', stiffness: 110, damping: 19 } as const;

/** Signed distance from the centre on a ring of COUNT cards, in (-COUNT/2, COUNT/2]. */
const ringOffset = (d: number) => {
  const m = ((d % COUNT) + COUNT) % COUNT;
  return m > COUNT / 2 ? m - COUNT : m;
};
const indexAt = (p: number) => ((Math.round(p) % COUNT) + COUNT) % COUNT;

interface Card { code: LanguageCode; native: string; layout: TemplateLayout; view: BiodataView }

/** One card on the arc: its place, tilt, size and shade all follow the shared position. */
function ArcCard({ card, index, pos, spacing, compact, current, onPick }: {
  card: Card; index: number; pos: MotionValue<number>; spacing: number; compact: boolean; current: boolean; onPick: () => void;
}) {
  const { t } = useTranslation();
  const d = useTransform(pos, (p) => ringOffset(index - p));
  const x = useTransform(d, (v) => v * spacing);
  const y = useTransform(d, (v) => Math.abs(v) ** 1.5 * 16);
  const rotateY = useTransform(d, (v) => Math.max(-2.5, Math.min(2.5, v)) * -16);
  const rotateZ = useTransform(d, (v) => v * 2.2);
  const scale = useTransform(d, (v) => 1 - Math.min(Math.abs(v), 3.2) * 0.11);
  const opacity = useTransform(d, (v) => Math.max(0, Math.min(1, 3.6 - Math.abs(v))));
  const shade = useTransform(d, (v) => Math.min(Math.abs(v), 3) * 0.16);
  const zIndex = useTransform(d, (v) => 100 - Math.round(Math.abs(v) * 10));
  const hidden = useTransform(opacity, (o) => (o < 0.05 ? 'hidden' : 'visible'));
  // On narrow screens the cards overlap, so only the centred card keeps its name.
  const labelOpacity = useTransform(d, (v) => (compact ? Math.max(0, 1 - Math.abs(v) * 1.6) : 1));

  return (
    <motion.li
      className="absolute left-1/2 top-0 -ml-[85px] w-[170px] sm:-ml-[110px] sm:w-[220px]"
      style={{ x, y, rotateY, rotateZ, scale, opacity, zIndex, visibility: hidden }}
    >
      <button
        type="button" lang={card.code} onClick={onPick}
        aria-label={t('home.switchTo', { language: card.native })} aria-pressed={current}
        className="group/card block w-full rounded-xl text-left outline-offset-4"
      >
        <div className={`relative overflow-hidden rounded-xl bg-white shadow-[0_30px_60px_-20px_rgba(0,0,0,0.65)] transition-transform duration-300 group-hover/card:-translate-y-2 ${current ? 'ring-4 ring-gold' : 'ring-1 ring-white/20'}`}>
          <BiodataPreview layout={card.layout} view={card.view} />
          <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-wine-dark" style={{ opacity: shade }} />
        </div>
        <motion.p style={{ opacity: labelOpacity }} className="mt-3 flex items-center justify-center gap-1.5 text-center text-lg font-semibold text-ivory">
          {current && <Check size={16} className="text-gold" aria-hidden="true" />}
          {card.native}
        </motion.p>
        {current && <motion.p style={{ opacity: labelOpacity }} className="text-center text-xs uppercase tracking-widest text-gold-soft/80">{t('home.current')}</motion.p>}
      </button>
    </motion.li>
  );
}

/**
 * The same sample biodata in all nine languages on a turning 3D arc. It moves on by itself,
 * pausing on each language; drag or use the arrows to turn it, tap a card to switch the site.
 */
export function LanguageWall() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const { language, setLanguage } = useLanguageStore();
  const cards = useMemo<Card[]>(
    () => LANGUAGES.map((l, i) => ({
      code: l.code as LanguageCode, native: l.native, layout: LAYOUTS[i % LAYOUTS.length]!,
      view: buildSampleView(l.code as LanguageCode, { style: { color: BIODATA_COLORS[i % BIODATA_COLORS.length]! } }),
    })),
    [],
  );

  // Start with the visitor's own language in the middle.
  const startIndex = Math.max(0, cards.findIndex((c) => c.code === language));
  const pos = useMotionValue(startIndex);
  const [focus, setFocus] = useState(startIndex);
  useMotionValueEvent(pos, 'change', (p) => setFocus((f) => (indexAt(p) === f ? f : indexAt(p))));

  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { amount: 0.35 });
  const [width, setWidth] = useState(1200);
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e!.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const spacing = Math.max(95, Math.min(195, width / 6.2));

  const [paused, setPaused] = useState(false);
  const dragging = useRef(false);
  const dragStart = useRef(0);
  const anim = useRef<AnimationPlaybackControls | null>(null);

  const goTo = (target: number) => {
    anim.current?.stop();
    anim.current = null;
    if (reduce) pos.set(target);
    else anim.current = animate(pos, target, SPRING);
  };
  /** Turns the shortest way round to card i. */
  const bringToCentre = (i: number) => goTo(Math.round(pos.get()) + ringOffset(i - pos.get()));
  const step = (dir: 1 | -1) => goTo(Math.round(pos.get()) + dir);

  // Auto-advance: hold each language, then turn to the next one.
  const playing = inView && !paused && !reduce;
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => step(1), HOLD_MS);
    return () => window.clearInterval(id);
  }, [playing]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => anim.current?.stop(), []);

  const onPanStart = () => {
    anim.current?.stop();
    dragging.current = true;
    dragStart.current = pos.get();
    setPaused(true);
  };
  const onPan = (_: PointerEvent, info: PanInfo) => pos.set(dragStart.current - info.offset.x / spacing);
  const onPanEnd = (_: PointerEvent, info: PanInfo) => {
    goTo(Math.round(pos.get() - info.velocity.x / spacing / 4));
    setPaused(false);
    // The click that ends a drag must not count as picking a card.
    window.setTimeout(() => { dragging.current = false; }, 0);
  };

  const pick = (i: number) => {
    if (dragging.current) return;
    bringToCentre(i);
    setLanguage(cards[i]!.code);
  };


  return (
    <section id="languages" className="relative overflow-hidden bg-gradient-to-br from-wine-dark via-wine to-[#93354B] py-20 text-ivory">
      <div className="pattern-dots absolute inset-0 opacity-20" aria-hidden="true" />
      <div className="container-page relative">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="text-4xl font-semibold leading-tight text-ivory sm:text-5xl">{t('home.wallTitle')}</h2>
          <p className="mt-4 text-base leading-relaxed text-ivory/75">{t('home.wallDesc')}</p>
          <p className="mt-3 text-sm font-medium text-gold-soft">{t('home.wallHint')}</p>
        </motion.div>
      </div>

      <div
        ref={stageRef}
        className="relative mt-12"
        onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      >
        <motion.ul
          className="relative mx-auto h-[310px] cursor-grab touch-pan-y select-none active:cursor-grabbing sm:h-[410px]"
          style={{ perspective: 1400, transformStyle: 'preserve-3d' }}
          onPanStart={onPanStart} onPan={onPan} onPanEnd={onPanEnd}
        >
          {cards.map((c, i) => (
            <ArcCard key={c.code} card={c} index={i} pos={pos} spacing={spacing} compact={width < 640} current={c.code === language} onPick={() => pick(i)} />
          ))}
        </motion.ul>

        <div className="container-page relative mt-4 flex items-center justify-center gap-3">
          <button type="button" onClick={() => step(-1)} aria-label={t('home.prev')} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/25 text-ivory transition-colors hover:bg-white/10">
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          {/* One dot per language; the centred one stretches into a bar. */}
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {cards.map((c, i) => (
              <span
                key={c.code} onClick={() => bringToCentre(i)}
                className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${i === focus ? 'w-7 bg-gold' : 'w-2 bg-white/30 hover:bg-white/60'}`}
              />
            ))}
          </div>
          <button type="button" onClick={() => step(1)} aria-label={t('home.next')} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/25 text-ivory transition-colors hover:bg-white/10">
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
