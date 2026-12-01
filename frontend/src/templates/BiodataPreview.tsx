import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { LanguageCode, TemplateLayout } from '@vivahcraft/shared';
import { ClassicTemplate } from './ClassicTemplate';
import { RoyalTemplate } from './RoyalTemplate';
import { MinimalTemplate } from './MinimalTemplate';
import { buildSampleView, type BiodataView } from './view';
import { themeVars } from './theme';

const LAYOUTS: Record<TemplateLayout, (p: { view: BiodataView }) => JSX.Element> = {
  classic: ClassicTemplate,
  royal: RoyalTemplate,
  minimal: MinimalTemplate,
};

/** Smallest text scale used to keep long biodata on one page before reporting an overflow. */
export const MIN_FIT_SCALE = 0.5;
/** Below this scale, two-column rows are tried. */
const DENSE_BELOW = 0.9;

interface Props {
  layout: TemplateLayout;
  /** Provide real data; falls back to sample data for `lang`. */
  view?: BiodataView;
  lang?: LanguageCode;
  className?: string;
  /** Called after layout with whether the content still overflows one page at the smallest scale. */
  onOverflowChange?: (overflowing: boolean) => void;
}

const fontSizeFor = (scale: number) => `calc(100cqw / 38 * ${scale})`;

/**
 * A4 (210x297) page that scales with its container: all template sizing is in `em`,
 * and the font-size derives from the container width, so previews stay crisp at any size.
 * Long content is shrunk (down to MIN_FIT_SCALE) so it stays on a single page.
 */
export function BiodataPreview({ layout, view, lang = 'en', className = '', onOverflowChange }: Props) {
  const data = useMemo(() => view ?? buildSampleView(lang), [view, lang]);
  const Layout = LAYOUTS[layout];
  const pageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [dense, setDenseState] = useState(false);
  const onOverflowRef = useRef(onOverflowChange);
  onOverflowRef.current = onOverflowChange;

  useLayoutEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    const fits = () => page.scrollHeight <= page.clientHeight + 1;
    const apply = (s: number) => { page.style.fontSize = fontSizeFor(s); };
    const setDense = (d: boolean) => { page.dataset.dense = String(d); };
    /** Largest scale in [MIN_FIT_SCALE, 1] that fits. Sizes are em-based, so height is monotonic in scale. */
    const search = () => {
      apply(1);
      if (fits()) return 1;
      let lo = MIN_FIT_SCALE;
      let hi = 1;
      for (let i = 0; i < 7; i++) {
        const mid = (lo + hi) / 2;
        apply(mid);
        if (fits()) lo = mid;
        else hi = mid;
      }
      return lo;
    };
    const fit = () => {
      if (page.clientHeight === 0) return; // hidden (e.g. a collapsed mobile tab); refit when shown
      // Single-column rows read best; switch to two columns only when that keeps the text noticeably larger.
      setDense(false);
      let best = search();
      let useDense = false;
      if (best < DENSE_BELOW) {
        const overflowAt = () => page.scrollHeight - page.clientHeight;
        apply(MIN_FIT_SCALE);
        const plainOverflow = overflowAt();
        setDense(true);
        const denseBest = search();
        apply(MIN_FIT_SCALE);
        // Use two columns if it allows larger text, or (when nothing fits) if it overflows less.
        if (denseBest > best || (!fits() && overflowAt() < plainOverflow)) { best = denseBest; useDense = true; }
      }
      setDense(useDense);
      apply(best);
      setScale(best);
      setDenseState(useDense);
      onOverflowRef.current?.(!fits());
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(page);
    let cancelled = false;
    void document.fonts?.ready.then(() => { if (!cancelled) fit(); });
    return () => { cancelled = true; ro.disconnect(); };
  }, [data, layout]);

  return (
    <div className={className} style={{ containerType: 'inline-size' }}>
      <div
        ref={pageRef}
        data-dense={dense}
        lang={data.lang}
        className="biodata-page group aspect-[210/297] w-full overflow-hidden bg-white font-bd-body"
        style={{ ...themeVars(data.style.font, data.style.color), fontSize: fontSizeFor(scale), lineHeight: 1.35 }}
      >
        <Layout view={data} />
      </div>
    </div>
  );
}
