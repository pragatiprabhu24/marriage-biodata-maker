import { Avatar } from './Avatar';
import type { BiodataView, ViewSection } from './view';

function Heading({ children }: { children: string }) {
  return (
    <div className="mb-[0.8em] flex items-center gap-[0.8em]">
      <span className="h-px flex-1 bg-[#C7A66A]/60" />
      <h3 className="font-display text-[1.45em] font-semibold tracking-wide text-[#7B263A]">{children}</h3>
      <span className="h-px flex-1 bg-[#C7A66A]/60" />
    </div>
  );
}

/** In dense mode (long biodata) rows flow into two columns; see BiodataPreview. */
function Section({ section }: { section: ViewSection }) {
  return (
    <div className="mt-[1.2em] w-full text-left">
      <Heading>{section.heading}</Heading>
      {section.rows.length > 0 && (
        <dl className="grid grid-cols-1 gap-y-[0.45em] group-data-[dense=true]:grid-cols-2 group-data-[dense=true]:gap-x-[1.6em]">
          {section.rows.map((r) => (
            <div key={r.label} className="grid grid-cols-[34%_1fr] gap-[0.8em] group-data-[dense=true]:grid-cols-[42%_1fr]">
              <dt className="text-[#827773]">{r.label}</dt>
              <dd className="whitespace-pre-line break-words font-medium">{r.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {section.text && <p className="mt-[0.5em] whitespace-pre-line leading-relaxed">{section.text}</p>}
    </div>
  );
}

export function ClassicTemplate({ view }: { view: BiodataView }) {
  return (
    <div className="relative min-h-full bg-[#FFFCF7] p-[2.6em] text-[#2B2423]">
      <div className="pointer-events-none absolute inset-[1.2em] rounded-[0.4em] border-[0.14em] border-[#C7A66A]" />
      <div className="pointer-events-none absolute inset-[1.8em] rounded-[0.2em] border border-[#C7A66A]/50" />
      <div className="relative flex flex-col items-center px-[1.4em] py-[0.8em] text-center text-[1em]">
        <p className="text-[1.2em] text-[#C7A66A]">✦</p>
        <h2 className="font-display text-[2.1em] font-semibold text-[#7B263A]">{view.title}</h2>
        {view.photo && (
          <div className="mt-[1em] h-[8.5em] w-[8.5em] overflow-hidden rounded-full border-[0.25em] border-[#C7A66A]/70">
            <Avatar photo={view.photo} />
          </div>
        )}
        {view.name && <p className="mt-[0.7em] font-display text-[1.9em] font-semibold">{view.name}</p>}
        {view.sections.map((s) => <Section key={s.id} section={s} />)}
        {view.about && (
          <p className="mt-[1.3em] max-w-[90%] whitespace-pre-line text-[0.95em] italic leading-relaxed text-[#827773]">{view.about.text}</p>
        )}
      </div>
    </div>
  );
}
