import { Avatar } from './Avatar';
import type { BiodataView, Row } from './view';

function Block({ heading, rows }: { heading: string; rows: Row[] }) {
  return (
    <section>
      <h3 className="mb-[0.6em] border-b-[0.12em] border-[#C7A66A] pb-[0.3em] font-display text-[1.4em] font-semibold text-[#7B263A]">{heading}</h3>
      <dl className="space-y-[0.55em]">
        {rows.map((r) => (
          <div key={r.label}>
            <dt className="text-[0.82em] uppercase tracking-wider text-[#827773]">{r.label}</dt>
            <dd className="font-medium">{r.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function RoyalTemplate({ view }: { view: BiodataView }) {
  return (
    <div className="flex h-full flex-col bg-[#FFFCF7] text-[#2B2423]">
      <header className="relative bg-[#7B263A] px-[2.4em] pb-[3.6em] pt-[2.4em] text-[#FFFCF7]">
        <p className="text-[0.85em] uppercase tracking-[0.3em] text-[#C7A66A]">{view.title}</p>
        <h2 className="mt-[0.3em] max-w-[60%] font-display text-[2.5em] font-semibold leading-tight">{view.name}</h2>
        <div className="absolute -bottom-[3.2em] right-[2.4em] h-[8.6em] w-[7em] overflow-hidden rounded-[0.5em] border-[0.25em] border-[#C7A66A] bg-white shadow-lg">
          <Avatar photoUrl={view.photoUrl} />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[0.3em] bg-[#C7A66A]" />
      </header>
      <div className="grid flex-1 grid-cols-[1.15fr_1fr] gap-[2em] px-[2.4em] pb-[2em] pt-[3.4em]">
        <Block heading={view.personal.heading} rows={view.personal.rows} />
        <div className="space-y-[1.8em]">
          <Block heading={view.family.heading} rows={view.family.rows} />
          <section>
            <h3 className="mb-[0.6em] border-b-[0.12em] border-[#C7A66A] pb-[0.3em] font-display text-[1.4em] font-semibold text-[#7B263A]">{view.about.heading}</h3>
            <p className="text-[0.95em] leading-relaxed text-[#2B2423]/85">{view.about.text}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
