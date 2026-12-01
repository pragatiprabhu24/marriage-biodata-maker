import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Eye, Maximize2, Pencil } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { BiodataSummary } from '@vivahcraft/shared';
import { AccountPageHeader } from '@/components/AccountPageHeader';
import { Dialog } from '@/components/Dialog';
import { FormNotice } from '@/components/form/Field';
import { Seo } from '@/components/Seo';
import { BiodataPreview } from '@/templates/BiodataPreview';
import { buildView } from '@/templates/view';
import { biodataKeys, biodataService } from '@/services/biodataService';
import { useLanguageStore } from '@/stores/languageStore';
import { layoutFor } from '../templateLayout';
import { completionSummary, type CompletableStep } from '../completion';
import { Autosaver, type SaveStatus } from './autosave';
import { STEPS, editorSchema, editorValuesFrom, prepareForSave, type EditorValues, type StepId } from './editorSchema';
import { SaveIndicator } from './SaveIndicator';
import { AboutStep, CareerStep, ContactStep, DesignStep, ExpectationsStep, FamilyStep, HoroscopeStep, PersonalStep } from './Steps';
import { PhotoStep } from './PhotoStep';

/** Which form paths belong to each step, so a step with an invalid field can be flagged. */
const STEP_FIELDS: Record<StepId, string[]> = {
  personal: ['content.personal'],
  horoscope: ['content.horoscope'],
  career: ['content.career'],
  family: ['content.family'],
  expectations: ['content.expectations'],
  contact: ['content.contact'],
  about: ['content.about'],
  photo: [],
  design: ['title', 'templateId', 'content.style'],
};

const hasErrorAt = (errors: object, path: string) =>
  path.split('.').reduce<unknown>((node, key) => (node as Record<string, unknown> | undefined)?.[key], errors) !== undefined;

export function BiodataEditor({ biodata, justCreated }: { biodata: BiodataSummary; justCreated?: boolean }) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();
  const requested = params.get('step');
  const step: StepId = (STEPS as readonly string[]).includes(requested ?? '') ? (requested as StepId) : 'personal';
  const stepIndex = STEPS.indexOf(step);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [pane, setPane] = useState<'edit' | 'preview'>('edit');
  const [fullPreview, setFullPreview] = useState(false);
  const [overflow, setOverflow] = useState(false);
  const [photoVersion, setPhotoVersion] = useState(biodata.photoVersion);
  const [status, setStatus] = useState<SaveStatus>('saved');
  const language = useLanguageStore((s) => s.language);

  const form = useForm<EditorValues>({
    defaultValues: editorValuesFrom(biodata),
    resolver: zodResolver(editorSchema),
    mode: 'onChange',
  });
  const values = useWatch({ control: form.control }) as EditorValues;
  const errors = form.formState.errors;

  // ---------- Autosave ----------
  const saverRef = useRef<Autosaver<EditorValues> | null>(null);
  if (!saverRef.current) {
    saverRef.current = new Autosaver<EditorValues>({
      initial: editorValuesFrom(biodata),
      prepare: prepareForSave,
      onStatus: setStatus,
      isOnline: () => navigator.onLine,
      save: async (v) => {
        const saved = await biodataService.update(biodata.id, v);
        queryClient.setQueryData(biodataKeys.one(biodata.id), saved);
        void queryClient.invalidateQueries({ queryKey: biodataKeys.lists });
      },
    });
  }
  const saver = saverRef.current;

  useEffect(() => { saver.update(values); }, [saver, values]);

  // A biodata prints in the site language; keep the stored language in step with it.
  useEffect(() => {
    if (form.getValues('language') !== language) form.setValue('language', language, { shouldDirty: true });
  }, [form, language]);

  useEffect(() => {
    const onOnline = () => void saver.flush();
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!saver.hasUnsaved) return;
      void saver.flush();
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('beforeunload', onBeforeUnload);
      void saver.flush(); // leaving the editor inside the app: send whatever is pending
      saver.dispose();
    };
  }, [saver]);

  // ---------- Steps ----------
  const goTo = useCallback((next: StepId) => {
    setParams((p) => { p.set('step', next); return p; }, { replace: true });
    setPane('edit');
    requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
      headingRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
  }, [setParams, reduce]);

  // ---------- Preview ----------
  const deferred = useDeferredValue(values);
  const photoUrl = biodataService.photoUrl(biodata.id, photoVersion);
  const view = useMemo(
    () => buildView(deferred.content, { lang: language, photoUrl }),
    [deferred, photoUrl, language],
  );
  const isEmpty = !view.name && view.sections.length === 0 && !view.about && !view.photo;
  const layout = layoutFor(deferred.templateId);
  const progress = useMemo(() => completionSummary(deferred.content, photoVersion !== null), [deferred.content, photoVersion]);
  const stepDone = (s: StepId) => s !== 'design' && progress.steps[s as CompletableStep];

  const onPhotoUpdated = useCallback((b: BiodataSummary) => {
    setPhotoVersion(b.photoVersion);
    queryClient.setQueryData(biodataKeys.one(biodata.id), b);
    void queryClient.invalidateQueries({ queryKey: biodataKeys.lists });
  }, [queryClient, biodata.id]);

  const stepBody: Record<StepId, JSX.Element> = {
    personal: <PersonalStep />,
    horoscope: <HoroscopeStep />,
    career: <CareerStep />,
    family: <FamilyStep />,
    expectations: <ExpectationsStep />,
    contact: <ContactStep />,
    about: <AboutStep />,
    photo: <PhotoStep biodataId={biodata.id} photoUrl={photoUrl} onUpdated={onPhotoUpdated} />,
    design: <DesignStep />,
  };

  const preview = (
    <div className="overflow-hidden rounded-xl border border-gold/30 shadow-soft">
      <BiodataPreview layout={layout} view={view} onOverflowChange={setOverflow} />
    </div>
  );

  return (
    <FormProvider {...form}>
      <Seo title={values.title || biodata.title} description={t('biodata.editDesc')} />
      <AccountPageHeader
        title={values.title || biodata.title}
        subtitle={t('biodata.editDesc')}
        action={
          <div className="flex flex-col items-start gap-3 sm:items-end">
            <Link to="/biodata" className="inline-flex items-center gap-1.5 text-sm font-semibold text-wine hover:underline">
              <ArrowLeft size={15} aria-hidden="true" />{t('biodata.backToList')}
            </Link>
            <SaveIndicator status={status} onRetry={() => void saver.flush()} />
          </div>
        }
      />

      <div className="container-page py-8 sm:py-10">
        {justCreated && <div className="mb-6"><FormNotice tone="success">{t('biodata.createdNotice')}</FormNotice></div>}

        {/* Mobile: switch between the form and the preview. */}
        <div className="mb-6 grid grid-cols-2 rounded-full border border-gold/30 bg-white/70 p-1 lg:hidden" role="tablist" aria-label={t('editor.preview')}>
          {(['edit', 'preview'] as const).map((p) => (
            <button
              key={p} type="button" role="tab" aria-selected={pane === p} onClick={() => setPane(p)}
              className={`flex items-center justify-center gap-2 rounded-full py-2 text-sm font-semibold transition-colors ${pane === p ? 'bg-wine text-ivory' : 'text-ink/70'}`}
            >
              {p === 'edit' ? <Pencil size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
              {t(`editor.${p}`)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_430px]">
          <div className={`min-w-0 ${pane === 'preview' ? 'hidden lg:block' : ''}`}>
            <div className="mb-6" aria-live="polite">
              {progress.complete ? (
                <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                  <CheckCircle2 size={22} className="shrink-0 text-emerald-600" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-emerald-800">{t('editor.completed')}</p>
                    <p className="text-xs text-emerald-700/80">{t('editor.completedDesc')}</p>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-gold/30 bg-white/70 px-4 py-3">
                  <p className="text-sm font-medium text-ink">{t('editor.progress', { done: progress.done, total: progress.total })}</p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gold-soft" aria-hidden="true">
                    <div className="h-full rounded-full bg-wine transition-[width] duration-500" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
                  </div>
                </div>
              )}
            </div>
            <nav aria-label={t('editor.stepsLabel')} className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:overflow-visible sm:px-0">
              <ol className="flex min-w-max gap-2 sm:min-w-0 sm:flex-wrap">
                {STEPS.map((s, i) => {
                  const active = s === step;
                  const invalid = STEP_FIELDS[s].some((path) => hasErrorAt(errors, path));
                  const done = !invalid && stepDone(s);
                  return (
                    <li key={s}>
                      <button
                        type="button" onClick={() => goTo(s)} aria-current={active ? 'step' : undefined}
                        className={`relative flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${active ? 'border-wine bg-wine text-ivory' : 'border-gold/30 bg-white/70 text-ink/80 hover:border-wine/40'}`}
                      >
                        <span
                          className={`grid h-5 w-5 place-items-center rounded-full text-[11px] transition-colors ${done ? (active ? 'bg-ivory text-wine' : 'bg-emerald-600 text-white') : active ? 'bg-ivory/20' : 'bg-gold-soft text-ink/70'}`}
                          aria-hidden="true"
                        >
                          {done ? <Check size={12} strokeWidth={3} /> : i + 1}
                        </span>
                        {t(`editor.steps.${s}`)}
                        {done && <span className="sr-only">({t('editor.stepComplete')})</span>}
                        {invalid && (
                          <>
                            <span className="h-2 w-2 rounded-full bg-wine ring-2 ring-ivory" aria-hidden="true" />
                            <span className="sr-only">({t('editor.needsAttention')})</span>
                          </>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>

            <form noValidate onSubmit={(e) => e.preventDefault()} className="card mt-6 p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-widest text-gold">{t('editor.stepOf', { current: stepIndex + 1, total: STEPS.length })}</p>
              <h2 ref={headingRef} tabIndex={-1} className="mt-1 text-3xl font-semibold text-wine outline-none">{t(`editor.steps.${step}`)}</h2>
              <p className="mt-2 text-sm text-muted">{t(`editor.intro.${step}`)}</p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={step} className="mt-8"
                  initial={reduce ? false : { opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: -12 }}
                  transition={{ duration: 0.18 }}
                >
                  {stepBody[step]}
                </motion.div>
              </AnimatePresence>

              <div className="mt-10 flex items-center justify-between gap-3 border-t border-gold/20 pt-6">
                {stepIndex > 0 ? (
                  <button type="button" className="btn-secondary" onClick={() => goTo(STEPS[stepIndex - 1]!)}>
                    <ArrowLeft size={16} aria-hidden="true" />{t('editor.back')}
                  </button>
                ) : <span />}
                {stepIndex < STEPS.length - 1 ? (
                  <button type="button" className="btn-primary" onClick={() => goTo(STEPS[stepIndex + 1]!)}>
                    {t('editor.next')}<ArrowRight size={16} aria-hidden="true" />
                  </button>
                ) : (
                  <Link to="/dashboard" className="btn-primary">{t('editor.finish')}</Link>
                )}
              </div>
            </form>
          </div>

          <aside className={`${pane === 'edit' ? 'hidden lg:block' : ''} lg:sticky lg:top-24 lg:self-start`} aria-label={t('editor.preview')}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-gold">{t('editor.preview')}</p>
              <button type="button" onClick={() => setFullPreview(true)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-wine hover:underline">
                <Maximize2 size={14} aria-hidden="true" />{t('editor.fullPreview')}
              </button>
            </div>
            {preview}
            {isEmpty && <p className="mt-3 text-xs text-muted">{t('editor.emptyPreview')}</p>}
            {overflow && <div className="mt-3"><FormNotice>{t('editor.overflow')}</FormNotice></div>}
          </aside>
        </div>
      </div>

      <Dialog open={fullPreview} onClose={() => setFullPreview(false)} title={values.title || biodata.title} size="lg">
        <div className="mx-auto max-w-xl overflow-hidden rounded-xl border border-gold/30 shadow-card">
          <BiodataPreview layout={layout} view={view} />
        </div>
      </Dialog>
    </FormProvider>
  );
}
