import { cn } from "@/lib/cn";

export function PremiumShell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative space-y-6", className)}>
      <div className="-z-10 pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(14,165,233,0.08),transparent_32%),radial-gradient(circle_at_90%_20%,rgba(255,255,255,0.04),transparent_26%)]" />
      {children}
    </div>
  );
}

export function Surface({
  children,
  className,
  tone = "default",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "default" | "strong" | "soft";
}) {
  return (
    <section
      className={cn(
        "border border-white/10 shadow-[0_24px_100px_rgba(0,0,0,0.28)]",
        tone === "default" && "bg-[rgba(8,11,14,0.78)]",
        tone === "strong" && "bg-[rgba(10,14,18,0.94)]",
        tone === "soft" && "bg-white/[0.025]",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl">
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.055em] text-white md:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mt-3 text-sm leading-7 text-[var(--muted-strong)]">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  detail,
  tone = "neutral",
}: {
  label: string;
  value: string | number;
  detail?: string;
  tone?: "neutral" | "success" | "warning" | "danger" | "accent";
}) {
  const tones = {
    neutral: "border-white/10 bg-white/[0.025]",
    success: "border-emerald-500/25 bg-emerald-500/10",
    warning: "border-yellow-500/25 bg-yellow-500/10",
    danger: "border-red-500/25 bg-red-500/10",
    accent: "border-[rgba(14,165,233,0.28)] bg-[rgba(14,165,233,0.08)]",
  };

  return (
    <article className={cn("border p-5", tones[tone])}>
      <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
        {label}
      </p>
      <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-white">
        {value}
      </p>
      {detail && (
        <p className="mt-2 text-xs leading-5 text-[var(--muted)]">{detail}</p>
      )}
    </article>
  );
}

export function StatusPill({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "success" | "warning" | "danger" | "accent";
}) {
  const tones = {
    neutral: "border-white/10 bg-white/[0.04] text-[var(--muted-strong)]",
    success: "border-emerald-500/25 bg-emerald-500/10 text-emerald-200",
    warning: "border-yellow-500/25 bg-yellow-500/10 text-yellow-100",
    danger: "border-red-500/25 bg-red-500/10 text-red-200",
    accent:
      "border-[rgba(14,165,233,0.28)] bg-[rgba(14,165,233,0.1)] text-sky-200",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center border px-2.5 py-1 text-xs font-medium",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}
