import { Check, Crown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BIODATA_COLORS, BIODATA_FONTS, LANGUAGES, type BiodataColor, type BiodataFont } from '@vivahcraft/shared';
import { COLOR_THEMES, FONT_STACKS } from '@/templates/theme';
import { useLanguageStore } from '@/stores/languageStore';
import { AVAILABLE_TEMPLATES } from './templateLayout';
import { BILLING_ENABLED } from '@/config/features';

const ring = 'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-wine has-[:focus-visible]:ring-offset-2';

/** Font style cards, each previewing the biodata title in that style and the current language. */
export function FontPicker({ value, onChange, name = 'font' }: { value: BiodataFont; onChange: (v: BiodataFont) => void; name?: string }) {
  const { t } = useTranslation();
  const lang = useLanguageStore((s) => s.language);
  const sample = LANGUAGES.find((l) => l.code === lang)?.sample ?? 'Marriage Biodata';
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium">{t('editor.fontLabel')}</legend>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {BIODATA_FONTS.map((f) => {
          const selected = value === f;
          return (
            <label key={f} className={`relative cursor-pointer rounded-2xl border p-3 transition-all ${ring} ${selected ? 'border-wine bg-white shadow-card' : 'border-gold/30 bg-white/60 hover:border-wine/40'}`}>
              <input type="radio" name={name} value={f} className="sr-only" checked={selected} onChange={() => onChange(f)} />
              <span lang={lang} className="block truncate text-xl font-semibold text-ink" style={{ fontFamily: FONT_STACKS[f].heading }}>{sample}</span>
              <span className="mt-1 flex items-center justify-between text-xs text-muted">
                {t(`editor.fonts.${f}`)}
                {selected && <Check size={14} className="text-wine" aria-hidden="true" />}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Colour swatches: the main colour with its companion shade as a ring. */
export function ColorPicker({ value, onChange, name = 'color' }: { value: BiodataColor; onChange: (v: BiodataColor) => void; name?: string }) {
  const { t } = useTranslation();
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium">{t('editor.colorLabel')}</legend>
      <div className="flex flex-wrap gap-x-4 gap-y-3">
        {BIODATA_COLORS.map((c) => {
          const selected = value === c;
          const { accent, gold } = COLOR_THEMES[c];
          return (
            <label key={c} className={`flex w-16 cursor-pointer flex-col items-center gap-1.5 rounded-xl p-1 ${ring}`}>
              <input type="radio" name={name} value={c} className="sr-only" checked={selected} onChange={() => onChange(c)} />
              <span
                className={`grid h-11 w-11 place-items-center rounded-full transition-transform ${selected ? 'scale-110 ring-2 ring-ink/70 ring-offset-2' : 'hover:scale-105'}`}
                style={{ background: accent, boxShadow: `inset 0 0 0 4px ${gold}` }}
                aria-hidden="true"
              >
                {selected && <Check size={16} className="text-white" />}
              </span>
              <span className={`text-center text-[11px] leading-tight ${selected ? 'font-semibold text-ink' : 'text-muted'}`}>{t(`editor.colors.${c}`)}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function TemplatePicker({ value, onChange, name = 'template' }: { value: string; onChange: (v: string) => void; name?: string }) {
  const { t } = useTranslation();
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium">{t('biodata.templateLabel')}</legend>
      <div className="grid gap-3 sm:grid-cols-3">
        {AVAILABLE_TEMPLATES.map((tpl) => {
          const selected = value === tpl.id;
          return (
            <label key={tpl.id} className={`relative cursor-pointer rounded-2xl border p-3 transition-all has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-wine ${selected ? 'border-wine bg-white shadow-card' : 'border-gold/30 bg-white/60 hover:border-wine/40'}`}>
              <input type="radio" name={name} value={tpl.id} className="sr-only" checked={selected} onChange={() => onChange(tpl.id)} />
              <span className="flex items-center justify-between gap-2 text-sm font-semibold">
                {t(`tplItems.${tpl.id}.name`)}
                {selected ? <Check size={16} className="text-wine" aria-hidden="true" /> : BILLING_ENABLED && tpl.premium && <Crown size={14} className="text-gold" aria-label={t('tpl.premium')} />}
              </span>
              {BILLING_ENABLED && <span className="mt-1 block text-xs text-muted">{tpl.premium ? t('biodata.premiumTemplate') : t('tpl.free')}</span>}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
