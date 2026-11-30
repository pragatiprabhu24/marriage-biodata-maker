import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/** Heading block for signed-in pages: soft, editorial, not admin-dashboard. */
export function AccountPageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <div className="border-b border-gold/20 bg-gradient-to-b from-cream/70 to-ivory">
      <div className="container-page flex flex-col gap-6 py-10 sm:flex-row sm:items-end sm:justify-between sm:py-14">
        <motion.div initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <p className="text-gold" aria-hidden="true">✦</p>
          <h1 className="mt-1 text-4xl font-semibold text-wine sm:text-5xl">{title}</h1>
          {subtitle && <p className="mt-2 text-muted">{subtitle}</p>}
        </motion.div>
        {action}
      </div>
    </div>
  );
}
