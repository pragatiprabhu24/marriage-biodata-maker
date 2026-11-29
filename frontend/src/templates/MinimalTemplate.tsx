import { Avatar } from './Avatar';
import type { BiodataView, Row } from './view';

function Section({ heading, rows }: { heading: string; rows: Row[] }) {
  return (
    <section>
      <h3 className="mb-[0.7em] text-[0.8em] font-semibold uppercase tracking-[0.25em] text-[#827773]">{heading}</h3>
      <dl className="divide-y divide-[#2B2423]/10">
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between gap-[1em] py-[0.5em]">
            <dt className="text-[#827773]">{r.label}</dt>
            <dd className="text-right font-medium">{r.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function MinimalTemplate({ view }: { view: BiodataView }) {
  return (
    <div className="grid h-full grid-cols-[34%_1fr] bg-white text-[#2B2423]">
      <aside className="flex flex-col bg-[#F8F1E8] px-[1.8em] py-[2.4em]">
        <div className="aspect-[4/5] w-full overflow-hidden rounded-[0.4em]">
          <Avatar photoUrl={view.photoUrl} tone="#E8DCC6" />
        </div>
        <h2 className="mt-[1.2em] font-display text-[2em] font-semibold leading-tight">{view.name}</h2>
        <p className="mt-[0.6em] text-[0.8em] uppercase tracking-[0.25em] text-[#827773]">{view.title}</p>
        <p className="mt-auto text-[0.9em] leading-relaxed text-[#2B2423]/80">{view.about.text}</p>
      </aside>
      <main className="space-y-[2em] px-[2.2em] py-[2.4em]">
        <Section heading={view.personal.heading} rows={view.personal.rows} />
        <Section heading={view.family.heading} rows={view.family.rows} />
      </main>
    </div>
  );
}
