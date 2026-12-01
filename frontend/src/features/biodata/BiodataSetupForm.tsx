import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FormNotice, TextField } from '@/components/form/Field';
import { BiodataPreview } from '@/templates/BiodataPreview';
import type { BiodataInput } from '@/services/biodataService';
import { layoutFor } from './templateLayout';
import { TemplatePicker } from './Pickers';
import { useLanguageStore } from '@/stores/languageStore';

interface Props {
  initial: BiodataInput;
  submitLabel: string;
  pendingLabel: string;
  pending: boolean;
  error?: string | null;
  onSubmit: (value: BiodataInput) => void;
  footer?: React.ReactNode;
}

/** Title and template, with the live preview updating as choices change. The biodata uses the site language. */
export function BiodataSetupForm({ initial, submitLabel, pendingLabel, pending, error, onSubmit, footer }: Props) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const language = useLanguageStore((s) => s.language);
  const [value, setValue] = useState<BiodataInput>(initial);
  const [titleError, setTitleError] = useState<string | undefined>();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const title = value.title.trim();
    if (!title) return setTitleError(t('biodata.titleRequired'));
    if (title.length > 120) return setTitleError(t('biodata.titleTooLong'));
    setTitleError(undefined);
    onSubmit({ ...value, title, language });
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
      <form onSubmit={submit} noValidate className="space-y-8">
        <TextField
          id="title" label={t('biodata.titleLabel')} placeholder={t('biodata.titlePlaceholder')} maxLength={120}
          value={value.title} error={titleError} onChange={(e) => setValue((v) => ({ ...v, title: e.target.value }))}
          hint={<p className="text-xs text-muted">{t('biodata.titleHint')}</p>}
        />

        <TemplatePicker value={value.templateId} onChange={(templateId) => setValue((v) => ({ ...v, templateId }))} />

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
            <motion.div key={`${value.templateId}-${language}`} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.2 }}>
              <BiodataPreview layout={layoutFor(value.templateId)} lang={language} />
            </motion.div>
          </AnimatePresence>
        </div>
        <p className="mt-3 text-xs text-muted">{t('biodata.sampleNotice')}</p>
      </aside>
    </div>
  );
}
