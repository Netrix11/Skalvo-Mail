import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { campaigns, contacts, sendLogs } from "@/db/schema";
import { requireWorkspaceContext } from "@/lib/workspace-context";

export default async function AnalyticsPage() {
  const context = await requireWorkspaceContext();
  const db = getDb();
  const [workspaceContacts, workspaceCampaigns, logs] = await Promise.all([
    db
      .select()
      .from(contacts)
      .where(eq(contacts.workspaceId, context.activeWorkspace.id)),
    db
      .select()
      .from(campaigns)
      .where(eq(campaigns.workspaceId, context.activeWorkspace.id)),
    db
      .select()
      .from(sendLogs)
      .where(eq(sendLogs.workspaceId, context.activeWorkspace.id)),
  ]);

  const delivered = logs.filter((log) => log.status === "delivered").length;

  return (
    <div className="space-y-8">
      <section className="border border-white/10 bg-[var(--panel)] p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[var(--muted)]">
          Analytics
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-white">
          Mock delivery intelligence.
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--muted-strong)]">
          Metrics are based on real stored records, with delivery events
          simulated by the Phase 1 mock sender.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        {[
          ["Contacts", workspaceContacts.length],
          ["Campaigns", workspaceCampaigns.length],
          ["Send logs", logs.length],
          ["Delivered", delivered],
        ].map(([label, value]) => (
          <article key={label} className="border border-white/10 p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
              {label}
            </p>
            <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
