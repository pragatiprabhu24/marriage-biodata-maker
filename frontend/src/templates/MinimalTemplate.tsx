import { Avatar } from './Avatar';
import type { BiodataView, ViewSection } from './view';

function Section({ section }: { section: ViewSection }) {
  return (
    <section>
      <h3 className="mb-[0.7em] text-[0.8em] font-semibold uppercase tracking-[0.25em] text-bd-accent">{section.heading}</h3>
      {section.rows.length > 0 && (
        <dl className="divide-y divide-[#2B2423]/10 group-data-[dense=true]:grid group-data-[dense=true]:grid-cols-2 group-data-[dense=true]:gap-x-[1.4em] group-data-[dense=true]:divide-y-0">
          {section.rows.map((r) => (
            <div key={r.label} className="flex justify-between gap-[1em] py-[0.5em] group-data-[dense=true]:block group-data-[dense=true]:border-b group-data-[dense=true]:border-[#2B2423]/10 group-data-[dense=true]:py-[0.35em]">
              <dt className="shrink-0 text-[#827773] group-data-[dense=true]:text-[0.85em]">{r.label}</dt>
              <dd className="min-w-0 whitespace-pre-line break-words text-right font-medium group-data-[dense=true]:text-left">{r.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {section.text && <p className="mt-[0.5em] whitespace-pre-line leading-relaxed">{section.text}</p>}
    </section>
  );
}

/** Contact details sit in the sidebar under the name; labels above values to suit the narrow column. */
function SideSection({ section }: { section: ViewSection }) {
  return (
    <section className="mt-[1.6em]">
      <h3 className="mb-[0.5em] text-[0.75em] font-semibold uppercase tracking-[0.25em] text-[#827773]">{section.heading}</h3>
      <dl className="space-y-[0.45em] text-[0.9em]">
        {section.rows.map((r) => (
          <div key={r.label}>
            <dt className="text-[0.85em] text-[#827773]">{r.label}</dt>
            <dd className="whitespace-pre-line break-words font-medium">{r.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function MinimalTemplate({ view }: { view: BiodataView }) {
  const contact = view.sections.find((s) => s.id === 'contact');
  const main = view.sections.filter((s) => s.id !== 'contact');
  return (
    <div className="grid min-h-full grid-cols-[34%_1fr] bg-white text-[#2B2423]">
      <aside className="flex flex-col bg-bd-gold/15 px-[1.8em] py-[2.4em]">
        {view.photo && (
          <div className="mb-[1.2em] aspect-[4/5] w-full overflow-hidden rounded-[0.4em]">
            <Avatar photo={view.photo} tone="#E8DCC6" />
          </div>
        )}
        {view.name && <h2 className="font-bd-heading text-[2em] font-semibold leading-tight text-bd-accent">{view.name}</h2>}
        <p className="mt-[0.6em] text-[0.8em] uppercase tracking-[0.25em] text-[#827773]">{view.title}</p>
        {contact && <SideSection section={contact} />}
        {view.about && <p className="mt-auto whitespace-pre-line pt-[1.5em] text-[0.9em] leading-relaxed text-[#2B2423]/80">{view.about.text}</p>}
      </aside>
      <div className="min-w-0 space-y-[2em] px-[2.2em] py-[2.4em] group-data-[dense=true]:space-y-[1.2em]">
        {main.map((s) => <Section key={s.id} section={s} />)}
      </div>
    </div>
  );
}
