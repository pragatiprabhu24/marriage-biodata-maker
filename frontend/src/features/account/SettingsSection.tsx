import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Reveal } from '@/components/Reveal';

export function SettingsSection({ id, Icon, title, desc, children, tone = 'default' }: {
  id: string; Icon: LucideIcon; title: string; desc?: string; children: ReactNode; tone?: 'default' | 'danger';
}) {
  return (
    <Reveal>
      <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-24 rounded-3xl border p-6 sm:p-8 ${tone === 'danger' ? 'border-wine/30 bg-wine-soft/40' : 'border-gold/25 bg-white/70 shadow-card'}`}>
        <div className="mb-6 flex items-start gap-3">
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tone === 'danger' ? 'bg-wine text-ivory' : 'bg-wine-soft text-wine'}`}><Icon size={19} aria-hidden="true" /></span>
          <div>
            <h2 id={`${id}-title`} className="text-2xl font-semibold text-wine">{title}</h2>
            {desc && <p className="mt-0.5 text-sm text-muted">{desc}</p>}
          </div>
        </div>
        {children}
      </section>
    </Reveal>
  );
}
