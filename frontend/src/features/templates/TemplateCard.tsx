import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Crown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { LanguageCode, TemplateMeta } from '@vivahcraft/shared';
import { BiodataPreview } from '@/templates/BiodataPreview';
import { BILLING_ENABLED } from '@/config/features';

function Badge({ children, tone }: { children: React.ReactNode; tone: 'gold' | 'wine' | 'muted' }) {
  const cls = { gold: 'bg-gold-soft text-ink', wine: 'bg-wine text-ivory', muted: 'bg-ink/10 text-ink/70' }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${cls}`}>{children}</span>;
}

export function TemplateCard({ template, lang }: { template: TemplateMeta; lang: LanguageCode }) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const ready = template.status === 'available' && template.layout;

  return (
    <motion.article
      whileHover={reduce || !ready ? undefined : { y: -6 }}
      transition={{ duration: 0.2 }}
      className="card group flex flex-col overflow-hidden p-4"
    >
      <div className="relative overflow-hidden rounded-xl border border-gold/20">
        {ready ? (
          <BiodataPreview layout={template.layout!} lang={lang} />
        ) : (
          <div
            className="grid aspect-[210/297] place-items-center"
            style={{ background: `linear-gradient(160deg, ${template.swatch[0]}, ${template.swatch[1]}33)` }}
            aria-hidden="true"
          >
            <span className="font-display text-5xl" style={{ color: template.swatch[1] }}>✦</span>
          </div>
        )}
        <div className="absolute left-3 top-3 flex gap-2">
          {BILLING_ENABLED && (template.premium ? <Badge tone="wine"><Crown size={11} aria-hidden="true" />{t('tpl.premium')}</Badge> : <Badge tone="gold">{t('tpl.free')}</Badge>)}
          {!ready && <Badge tone="muted">{t('tpl.soon')}</Badge>}
        </div>
      </div>
      <div className="mt-4 flex-1">
        <h3 className="text-2xl font-semibold text-wine">{t(`tplItems.${template.id}.name`)}</h3>
        <p className="mt-1 text-sm text-muted">{t(`tplItems.${template.id}.desc`)}</p>
      </div>
      {ready && (
        <Link to="/register" className="btn-secondary mt-4 w-full">{t('tpl.use')}</Link>
      )}
    </motion.article>
  );
}
