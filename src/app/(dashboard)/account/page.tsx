import { ProfileAvatar } from "@/components/profile-avatar";
import { getDb } from "@/db";
import { requireAppSession } from "@/lib/app-auth";

export default async function AccountPage() {
  const session = await requireAppSession();
  const db = getDb();
  const memberships = await db.query.workspaceMemberships.findMany({
    where: (membership, { eq }) => eq(membership.userId, session.profileId),
    with: {
      workspace: true,
    },
  });

  return (
    <div className="space-y-8">
      <section className="border border-white/10 bg-[rgba(9,11,14,0.88)] p-8 shadow-[0_24px_80px_rgba(0,0,0,0.28)]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <ProfileAvatar
              name={session.displayName}
              fallback={session.avatarFallback}
              imageUrl={session.avatarUrl}
            />
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[var(--muted)]">
                Account
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-white">
                {session.displayName}
              </h1>
            </div>
          </div>

          <div className="border border-white/10 px-5 py-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
              Auth mode
            </p>
            <p className="mt-2 text-sm font-medium capitalize text-white">
              {session.mode}
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <article className="border border-white/10 p-6">
          <h2 className="text-xl font-semibold tracking-[-0.04em] text-white">
            Identity
          </h2>
          <dl className="mt-5 space-y-4 text-sm">
            <div>
              <dt className="text-[var(--muted)]">Display name</dt>
              <dd className="mt-1 text-white">{session.displayName}</dd>
            </div>
            <div>
              <dt className="text-[var(--muted)]">Email</dt>
              <dd className="mt-1 text-white">
                {session.email || "Not shared"}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--muted)]">Workspace access</dt>
              <dd className="mt-1 text-white">
                {memberships.length > 0
                  ? `${memberships.length} linked workspace${memberships.length > 1 ? "s" : ""}`
                  : "No linked workspace yet"}
              </dd>
            </div>
          </dl>
        </article>

        <article className="border border-white/10 p-6">
          <h2 className="text-xl font-semibold tracking-[-0.04em] text-white">
            Access source
          </h2>
          <div className="mt-5 text-sm leading-7 text-[var(--muted-strong)]">
            {session.mode === "whop"
              ? "This account is being resolved from Whop. Only Whop company team members with admin-level access can enter the dashboard path."
              : "This account is using the standalone Supabase auth flow. You can create a workspace now or continue reviewing the app before attaching data to it."}
          </div>
        </article>
      </section>
    </div>
  );
}
