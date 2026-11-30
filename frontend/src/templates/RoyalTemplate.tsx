import { Avatar } from './Avatar';
import type { BiodataView, ViewSection } from './view';

const headingClass = 'mb-[0.6em] border-b-[0.12em] border-[#C7A66A] pb-[0.3em] font-display text-[1.4em] font-semibold text-[#7B263A]';

function Block({ section }: { section: ViewSection }) {
  return (
    <section>
      <h3 className={headingClass}>{section.heading}</h3>
      {section.rows.length > 0 && (
        <dl className="grid grid-cols-1 gap-y-[0.55em] group-data-[dense=true]:grid-cols-2 group-data-[dense=true]:gap-x-[1em] group-data-[dense=true]:gap-y-[0.4em]">
          {section.rows.map((r) => (
            <div key={r.label}>
              <dt className="text-[0.82em] uppercase tracking-wider text-[#827773]">{r.label}</dt>
              <dd className="whitespace-pre-line break-words font-medium">{r.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {section.text && <p className="mt-[0.5em] whitespace-pre-line text-[0.95em] leading-relaxed text-[#2B2423]/85">{section.text}</p>}
    </section>
  );
}

const LEFT: ViewSection['id'][] = ['personal', 'horoscope', 'career'];

export function RoyalTemplate({ view }: { view: BiodataView }) {
  const left = view.sections.filter((s) => LEFT.includes(s.id));
  const right = view.sections.filter((s) => !LEFT.includes(s.id));
  return (
    <div className="flex min-h-full flex-col bg-[#FFFCF7] text-[#2B2423]">
      <header className={`relative bg-[#7B263A] px-[2.4em] pt-[2.4em] text-[#FFFCF7] ${view.photo ? 'pb-[3.6em]' : 'pb-[2.4em]'}`}>
        <p className="text-[0.85em] uppercase tracking-[0.3em] text-[#C7A66A]">{view.title}</p>
        {view.name && <h2 className="mt-[0.3em] max-w-[60%] font-display text-[2.5em] font-semibold leading-tight">{view.name}</h2>}
        {view.photo && (
          <div className="absolute -bottom-[3.2em] right-[2.4em] h-[8.6em] w-[7em] overflow-hidden rounded-[0.5em] border-[0.25em] border-[#C7A66A] bg-white shadow-lg">
            <Avatar photo={view.photo} />
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-[0.3em] bg-[#C7A66A]" />
      </header>
      <div className={`grid flex-1 grid-cols-[1.15fr_1fr] gap-[2em] px-[2.4em] pb-[2em] ${view.photo ? 'pt-[3.4em]' : 'pt-[2em]'}`}>
        <div className="min-w-0 space-y-[1.8em]">
          {left.map((s) => <Block key={s.id} section={s} />)}
        </div>
        <div className="min-w-0 space-y-[1.8em]">
          {right.map((s) => <Block key={s.id} section={s} />)}
          {view.about && <Block section={{ id: 'expectations', heading: view.about.heading, rows: [], text: view.about.text }} />}
        </div>
      </div>
    </div>
  );
}
