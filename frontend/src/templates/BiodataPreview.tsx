import { useMemo } from 'react';
import type { LanguageCode, TemplateLayout } from '@vivahcraft/shared';
import { ClassicTemplate } from './ClassicTemplate';
import { RoyalTemplate } from './RoyalTemplate';
import { MinimalTemplate } from './MinimalTemplate';
import { buildSampleView, type BiodataView } from './view';

const LAYOUTS: Record<TemplateLayout, (p: { view: BiodataView }) => JSX.Element> = {
  classic: ClassicTemplate,
  royal: RoyalTemplate,
  minimal: MinimalTemplate,
};

interface Props {
  layout: TemplateLayout;
  /** Provide real data; falls back to sample data for `lang`. */
  view?: BiodataView;
  lang?: LanguageCode;
  className?: string;
}

/**
 * A4 (210x297) page that scales with its container: all template sizing is in `em`,
 * and the font-size derives from the container width, so previews stay crisp at any size.
 */
export function BiodataPreview({ layout, view, lang = 'en', className = '' }: Props) {
  const data = useMemo(() => view ?? buildSampleView(lang), [view, lang]);
  const Layout = LAYOUTS[layout];
  return (
    <div className={className} style={{ containerType: 'inline-size' }}>
      <div
        className="aspect-[210/297] w-full overflow-hidden bg-white font-sans"
        style={{ fontSize: 'calc(100cqw / 38)', lineHeight: 1.35 }}
      >
        <Layout view={data} />
      </div>
    </div>
  );
}
