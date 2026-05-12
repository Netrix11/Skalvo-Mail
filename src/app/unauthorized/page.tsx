import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <main className="min-h-screen bg-[#040506] px-6 py-16 text-white">
      <div className="mx-auto max-w-2xl border border-white/10 bg-[rgba(9,11,14,0.9)] p-8 shadow-[0_24px_80px_rgba(0,0,0,0.42)]">
        <p className="text-xs font-medium uppercase tracking-[0.24em] text-[var(--muted)]">
          Access restricted
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-white">
          This dashboard is limited to company admins.
        </h1>
        <p className="mt-4 text-base leading-7 text-[var(--muted-strong)]">
          Whop company owners and admins can access the Skalvo Mail dashboard.
          If you should have access, open the app from the correct company
          dashboard context or ask the company owner to review your role.
        </p>
        <div className="mt-8">
          <Link
            href="/"
            className="border border-white/10 px-5 py-3 text-sm font-semibold transition hover:border-white/20"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
