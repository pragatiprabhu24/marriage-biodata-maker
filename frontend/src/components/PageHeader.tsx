import { Reveal } from './Reveal';

export function PageHeader({ title, desc }: { title: string; desc?: string }) {
  return (
    <div className="pattern-dots bg-cream/60 py-16 text-center">
      <Reveal className="container-page">
        <h1 className="text-5xl font-semibold text-wine sm:text-6xl">{title}</h1>
        {desc && <p className="mx-auto mt-4 max-w-xl text-muted">{desc}</p>}
      </Reveal>
    </div>
  );
}
