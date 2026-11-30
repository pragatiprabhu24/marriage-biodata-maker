import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Crown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LANGUAGES, type LanguageCode } from '@vivahcraft/shared';
import { FormNotice, TextField } from '@/components/form/Field';
import { BiodataPreview } from '@/templates/BiodataPreview';
import type { BiodataInput } from '@/services/biodataService';
import { AVAILABLE_TEMPLATES, layoutFor } from './templateLayout';

interface Props {
  initial: BiodataInput;
  submitLabel: string;
  pendingLabel: string;
  pending: boolean;
  error?: string | null;
  onSubmit: (value: BiodataInput) => void;
  footer?: React.ReactNode;
}

/** Title, language and template, with the live preview updating as choices change. */
export function BiodataSetupForm({ initial, submitLabel, pendingLabel, pending, error, onSubmit, footer }: Props) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const [value, setValue] = useState<BiodataInput>(initial);
  const [titleError, setTitleError] = useState<string | undefined>();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const title = value.title.trim();
    if (!title) return setTitleError(t('biodata.titleRequired'));
    if (title.length > 120) return setTitleError(t('biodata.titleTooLong'));
    setTitleError(undefined);
    onSubmit({ ...value, title });
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
      <form onSubmit={submit} noValidate className="space-y-8">
        <TextField
          id="title" label={t('biodata.titleLabel')} placeholder={t('biodata.titlePlaceholder')} maxLength={120}
          value={value.title} error={titleError} onChange={(e) => setValue((v) => ({ ...v, title: e.target.value }))}
          hint={<p className="text-xs text-muted">{t('biodata.titleHint')}</p>}
        />

        <fieldset>
          <legend className="mb-3 text-sm font-medium">{t('biodata.languageLabel')}</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {LANGUAGES.map((l) => (
              <label key={l.code} className={`cursor-pointer rounded-xl border px-3 py-2.5 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-wine ${value.language === l.code ? 'border-wine bg-wine text-ivory' : 'border-gold/30 bg-white/70 hover:border-wine/40'}`}>
                <input type="radio" name="language" value={l.code} className="sr-only" checked={value.language === l.code} onChange={() => setValue((v) => ({ ...v, language: l.code as LanguageCode }))} />
                <span className="font-semibold">{l.native}</span>
                <span className={`ml-1.5 text-xs ${value.language === l.code ? 'text-gold-soft' : 'text-muted'}`}>{l.name}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-sm font-medium">{t('biodata.templateLabel')}</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {AVAILABLE_TEMPLATES.map((tpl) => {
              const selected = value.templateId === tpl.id;
              return (
                <label key={tpl.id} className={`relative cursor-pointer rounded-2xl border p-3 transition-all has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-wine ${selected ? 'border-wine bg-white shadow-card' : 'border-gold/30 bg-white/60 hover:border-wine/40'}`}>
                  <input type="radio" name="template" value={tpl.id} className="sr-only" checked={selected} onChange={() => setValue((v) => ({ ...v, templateId: tpl.id }))} />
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

        {error && <FormNotice>{error}</FormNotice>}
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" className="btn-primary" disabled={pending}>{pending ? pendingLabel : submitLabel}</button>
          {footer}
        </div>
      </form>

      <aside className="lg:sticky lg:top-24 lg:self-start" aria-label={t('hero.previewLabel')}>
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-gold">{t('hero.previewLabel')}</p>
        <div className="overflow-hidden rounded-xl border border-gold/30 shadow-soft">
          <AnimatePresence mode="wait">
            <motion.div key={`${value.templateId}-${value.language}`} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.2 }}>
              <BiodataPreview layout={layoutFor(value.templateId)} lang={value.language} />
            </motion.div>
          </AnimatePresence>
        </div>
        <p className="mt-3 text-xs text-muted">{t('biodata.sampleNotice')}</p>
      </aside>
    </div>
  );
}
