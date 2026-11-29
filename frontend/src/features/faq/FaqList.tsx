import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const KEYS = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'] as const;

export function FaqList() {
  const { t } = useTranslation();
  const [openKey, setOpenKey] = useState<string | null>('q1');
  const base = useId();

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      {KEYS.map((k) => {
        const open = openKey === k;
        return (
          <div key={k} className="card overflow-hidden">
            <h3>
              <button
                type="button" aria-expanded={open} aria-controls={`${base}-${k}`}
                onClick={() => setOpenKey(open ? null : k)}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-sans text-base font-semibold"
              >
                {t(`faq.${k}.q`)}
                <ChevronDown size={18} aria-hidden="true" className={`shrink-0 text-wine transition-transform ${open ? 'rotate-180' : ''}`} />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  id={`${base}-${k}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22 }} className="overflow-hidden"
                >
                  <p className="px-6 pb-5 text-sm leading-relaxed text-muted">{t(`faq.${k}.a`)}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
