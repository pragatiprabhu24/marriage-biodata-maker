import { Check, Crown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LANGUAGES, type LanguageCode } from '@vivahcraft/shared';
import { AVAILABLE_TEMPLATES } from './templateLayout';

export function LanguagePicker({ value, onChange, name = 'language' }: { value: LanguageCode; onChange: (v: LanguageCode) => void; name?: string }) {
  const { t } = useTranslation();
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium">{t('biodata.languageLabel')}</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {LANGUAGES.map((l) => (
          <label key={l.code} className={`cursor-pointer rounded-xl border px-3 py-2.5 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-wine ${value === l.code ? 'border-wine bg-wine text-ivory' : 'border-gold/30 bg-white/70 hover:border-wine/40'}`}>
            <input type="radio" name={name} value={l.code} className="sr-only" checked={value === l.code} onChange={() => onChange(l.code as LanguageCode)} />
            <span className="font-semibold">{l.native}</span>
            <span className={`ml-1.5 text-xs ${value === l.code ? 'text-gold-soft' : 'text-muted'}`}>{l.name}</span>
          </label>
        ))}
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
                {selected ? <Check size={16} className="text-wine" aria-hidden="true" /> : tpl.premium && <Crown size={14} className="text-gold" aria-label={t('tpl.premium')} />}
              </span>
              <span className="mt-1 block text-xs text-muted">{tpl.premium ? t('biodata.premiumTemplate') : t('tpl.free')}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
