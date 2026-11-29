import { Reveal } from './Reveal';

export function SectionHeading({ title, desc, eyebrow }: { title: string; desc?: string; eyebrow?: string }) {
  return (
    <Reveal className="mx-auto mb-12 max-w-2xl text-center">
      {eyebrow && <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-gold">{eyebrow}</p>}
      <h2 className="text-4xl font-semibold leading-tight text-wine sm:text-5xl">{title}</h2>
      {desc && <p className="mt-4 text-base leading-relaxed text-muted">{desc}</p>}
      <div className="mx-auto mt-6 flex items-center justify-center gap-3 text-gold" aria-hidden="true">
        <span className="h-px w-12 bg-gold/60" /><span>✦</span><span className="h-px w-12 bg-gold/60" />
      </div>
    </Reveal>
  );
}
