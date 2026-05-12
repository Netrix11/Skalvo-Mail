type PlaceholderPageProps = {
  eyebrow: string;
  title: string;
  description: string;
};

export function PlaceholderPage({
  eyebrow,
  title,
  description,
}: PlaceholderPageProps) {
  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#8bccff]">
          {eyebrow}
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-white">
          {title}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-[var(--muted-strong)]">
          {description}
        </p>
      </section>

      <section className="rounded-[1.75rem] border border-dashed border-white/10 bg-white/[0.02] p-6 text-sm leading-7 text-[var(--muted)]">
        This page is scaffolded into the app shell and ready for the next
        implementation wave.
      </section>
    </div>
  );
}
