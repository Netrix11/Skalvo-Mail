import { cn } from "@/lib/cn";

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("block space-y-2", className)}>
      {htmlFor ? (
        <label htmlFor={htmlFor} className="text-sm font-semibold text-white">
          {label}
        </label>
      ) : (
        <span className="text-sm font-semibold text-white">{label}</span>
      )}
      {children}
      {error ? (
        <span className="block text-xs leading-5 text-red-200">{error}</span>
      ) : hint ? (
        <span className="block text-xs leading-5 text-[var(--muted)]">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

export const fieldInputClass =
  "w-full border border-white/10 bg-black/30 px-3 py-3 text-sm text-white outline-none transition placeholder:text-white/25 hover:border-white/18 focus:border-[var(--accent)] focus:ring-2 focus:ring-[rgba(14,165,233,0.18)] disabled:cursor-not-allowed disabled:opacity-45";
