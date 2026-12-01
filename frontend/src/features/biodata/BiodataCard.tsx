import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Copy, Download, Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { BiodataSummary } from '@vivahcraft/shared';
import { BiodataPreview } from '@/templates/BiodataPreview';
import { useLanguageStore } from '@/stores/languageStore';
import { layoutFor, viewForBiodata } from './templateLayout';
import { completionSummary } from './completion';

interface Props {
  biodata: BiodataSummary;
  onPreview: (b: BiodataSummary) => void;
  onDuplicate: (b: BiodataSummary) => void;
  onDelete: (b: BiodataSummary) => void;
  busy?: boolean;
}

function MoreActions({ biodata, onDuplicate, onDelete, busy }: Omit<Props, 'onPreview'>) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const firstItem = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    firstItem.current?.focus();
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const item = 'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm hover:bg-wine-soft focus-visible:bg-wine-soft outline-none';
  return (
    <div className="relative" ref={ref}>
      <button
        type="button" onClick={() => setOpen((o) => !o)} disabled={busy}
        aria-haspopup="menu" aria-expanded={open} aria-controls={open ? menuId : undefined}
        aria-label={t('biodata.moreActions', { title: biodata.title })}
        className="grid h-10 w-10 place-items-center rounded-full border border-gold/40 text-ink/70 hover:bg-wine-soft hover:text-wine"
      >
        <MoreHorizontal size={18} aria-hidden="true" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId} role="menu" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.12 }} style={{ transformOrigin: 'bottom right' }}
            className="absolute bottom-12 right-0 z-20 w-44 rounded-xl border border-gold/30 bg-ivory p-1 shadow-soft"
          >
            <button ref={firstItem} role="menuitem" type="button" className={item} onClick={() => { setOpen(false); onDuplicate(biodata); }}>
              <Copy size={15} className="text-gold" aria-hidden="true" />{t('biodata.duplicate')}
            </button>
            <button role="menuitem" type="button" className={`${item} text-wine`} onClick={() => { setOpen(false); onDelete(biodata); }}>
              <Trash2 size={15} aria-hidden="true" />{t('biodata.delete')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function BiodataCard({ biodata, onPreview, onDuplicate, onDelete, busy }: Props) {
  const { t, i18n } = useTranslation();
  const lang = useLanguageStore((s) => s.language);
  const edited = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium' }).format(new Date(biodata.updatedAt));
  const downloadHint = useId();
  const view = useMemo(() => viewForBiodata(biodata, lang), [biodata, lang]);
  const progress = useMemo(() => completionSummary(biodata.content, biodata.photoVersion !== null), [biodata]);

  return (
    <motion.article layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} className="card flex flex-col p-4">
      <button type="button" onClick={() => onPreview(biodata)} className="group block overflow-hidden rounded-xl border border-gold/20" aria-label={t('biodata.previewOf', { title: biodata.title })}>
        <div className="pointer-events-none max-h-56 overflow-hidden transition-transform duration-300 group-hover:scale-[1.02]">
          <BiodataPreview layout={layoutFor(biodata.templateId)} view={view} />
        </div>
      </button>
      <div className="mt-4 flex-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate font-sans text-lg font-semibold text-ink">{biodata.title}</h3>
          {progress.complete ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 size={13} aria-hidden="true" />{t('biodata.completed')}
            </span>
          ) : (
            <span className="shrink-0 rounded-full bg-gold-soft/70 px-2.5 py-1 text-xs font-medium text-ink/70">
              {t('biodata.progressShort', { done: progress.done, total: progress.total })}
            </span>
          )}
        </div>
        <p className="mt-0.5 text-xs text-muted">
          {t(`tplItems.${biodata.templateId}.name`)} · {t('biodata.edited', { date: edited })}
        </p>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <Link to={`/biodata/${biodata.id}`} className="btn-primary flex-1 !px-3 !py-2.5"><Pencil size={15} aria-hidden="true" />{t('biodata.edit')}</Link>
        <button type="button" onClick={() => onPreview(biodata)} className="grid h-10 w-10 place-items-center rounded-full border border-gold/40 text-ink/70 hover:bg-wine-soft hover:text-wine" aria-label={t('biodata.preview')}>
          <Eye size={17} aria-hidden="true" />
        </button>
        {/* PDF export is the next phase; disabled rather than pretending to work. */}
        <button type="button" disabled aria-describedby={downloadHint} title={t('biodata.downloadSoon')} className="grid h-10 w-10 cursor-not-allowed place-items-center rounded-full border border-gold/30 text-ink/30" aria-label={t('biodata.download')}>
          <Download size={17} aria-hidden="true" />
        </button>
        <span id={downloadHint} className="sr-only">{t('biodata.downloadSoon')}</span>
        <MoreActions biodata={biodata} onDuplicate={onDuplicate} onDelete={onDelete} busy={busy} />
      </div>
    </motion.article>
  );
}
