import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { LANGUAGES, type LanguageCode } from '@vivahcraft/shared';
import { BiodataPreview } from '@/templates/BiodataPreview';

/** Pick a language on the left, see a document in that script on the right. */
export function LanguageShowcase() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const [lang, setLang] = useState<LanguageCode>('mr');

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1fr_380px]">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-label={t('lang.pageTitle')}>
        {LANGUAGES.map((l) => {
          const active = l.code === lang;
          return (
            <li key={l.code}>
              <button
                type="button" aria-pressed={active} onClick={() => setLang(l.code)}
                className={`w-full rounded-2xl border p-4 text-left transition-all ${active ? 'border-wine bg-wine text-ivory shadow-soft' : 'border-gold/30 bg-white/70 hover:border-wine/40 hover:bg-white'}`}
              >
                <span className="block text-2xl font-semibold">{l.native}</span>
                <span className={`mt-1 block text-xs ${active ? 'text-gold-soft' : 'text-muted'}`}>{l.name} · {t('lang.script', { script: l.script })}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mx-auto w-full max-w-[380px] overflow-hidden rounded-xl border border-gold/30 shadow-soft">
        <AnimatePresence mode="wait">
          <motion.div
            key={lang}
            initial={reduce ? false : { opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: -16 }}
            transition={{ duration: 0.22 }}
          >
            <BiodataPreview layout="royal" lang={lang} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
