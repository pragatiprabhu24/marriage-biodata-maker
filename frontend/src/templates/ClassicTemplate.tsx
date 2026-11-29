import { Avatar } from './Avatar';
import type { BiodataView, Row } from './view';

function Rows({ rows }: { rows: Row[] }) {
  return (
    <dl className="space-y-[0.45em]">
      {rows.map((r) => (
        <div key={r.label} className="grid grid-cols-[34%_1fr] gap-[0.8em]">
          <dt className="text-[#827773]">{r.label}</dt>
          <dd className="font-medium">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Heading({ children }: { children: string }) {
  return (
    <div className="mb-[0.8em] flex items-center gap-[0.8em]">
      <span className="h-px flex-1 bg-[#C7A66A]/60" />
      <h3 className="font-display text-[1.45em] font-semibold tracking-wide text-[#7B263A]">{children}</h3>
      <span className="h-px flex-1 bg-[#C7A66A]/60" />
    </div>
  );
}

export function ClassicTemplate({ view }: { view: BiodataView }) {
  return (
    <div className="relative h-full bg-[#FFFCF7] p-[2.6em] text-[#2B2423]">
      <div className="pointer-events-none absolute inset-[1.2em] rounded-[0.4em] border-[0.14em] border-[#C7A66A]" />
      <div className="pointer-events-none absolute inset-[1.8em] rounded-[0.2em] border border-[#C7A66A]/50" />
      <div className="relative flex h-full flex-col items-center px-[1.4em] py-[0.8em] text-center text-[1em]">
        <p className="text-[1.2em] text-[#C7A66A]">✦</p>
        <h2 className="font-display text-[2.1em] font-semibold text-[#7B263A]">{view.title}</h2>
        <div className="mt-[1em] h-[8.5em] w-[8.5em] overflow-hidden rounded-full border-[0.25em] border-[#C7A66A]/70">
          <Avatar photoUrl={view.photoUrl} />
        </div>
        <p className="mt-[0.7em] font-display text-[1.9em] font-semibold">{view.name}</p>
        <div className="mt-[1.2em] w-full text-left">
          <Heading>{view.personal.heading}</Heading>
          <Rows rows={view.personal.rows} />
        </div>
        <div className="mt-[1.2em] w-full text-left">
          <Heading>{view.family.heading}</Heading>
          <Rows rows={view.family.rows} />
        </div>
        <p className="mt-[1.3em] max-w-[90%] text-[0.95em] italic leading-relaxed text-[#827773]">{view.about.text}</p>
      </div>
    </div>
  );
}
