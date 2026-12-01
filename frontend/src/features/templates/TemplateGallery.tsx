import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TEMPLATES } from '@vivahcraft/shared';
import { Reveal } from '@/components/Reveal';
import { useLanguageStore } from '@/stores/languageStore';
import { TemplateCard } from './TemplateCard';
import { BILLING_ENABLED } from '@/config/features';

type Filter = 'all' | 'free' | 'premium';

export function TemplateGallery({ withFilters = false, limit }: { withFilters?: boolean; limit?: number }) {
  const { t } = useTranslation();
  const lang = useLanguageStore((s) => s.language);
  const [filter, setFilter] = useState<Filter>('all');

  const items = useMemo(() => {
    const list = TEMPLATES.filter((tpl) => filter === 'all' || (filter === 'premium') === tpl.premium);
    return limit ? list.slice(0, limit) : list;
  }, [filter, limit]);

  return (
    <div>
      {withFilters && BILLING_ENABLED && (
        <div className="mb-8 flex justify-center gap-2" role="group" aria-label={t('tpl.pageTitle')}>
          {(['all', 'free', 'premium'] as const).map((f) => (
            <button
              key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-2 text-sm font-medium ${filter === f ? 'bg-wine text-ivory' : 'bg-white/70 text-ink/70 hover:bg-white'}`}
            >
              {t(`tpl.filter.${f}`)}
            </button>
          ))}
        </div>
      )}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((tpl, i) => (
          <Reveal key={tpl.id} delay={(i % 3) * 0.08}><TemplateCard template={tpl} lang={lang} /></Reveal>
        ))}
      </div>
    </div>
  );
}
