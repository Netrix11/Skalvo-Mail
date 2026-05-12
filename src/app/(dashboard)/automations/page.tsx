import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { automationRunLogs } from "@/db/schema";
import { listAutomationFlows } from "@/lib/automations";
import { canCreateCampaign } from "@/lib/permissions";
import { requireWorkspaceContext } from "@/lib/workspace-context";
import { createAutomationAction, runAutomationBatchAction } from "./actions";

export default async function AutomationsPage() {
  const context = await requireWorkspaceContext();
  const db = getDb();
  const flows = await listAutomationFlows(context.activeWorkspace.id);
  const runLogs = await db
    .select()
    .from(automationRunLogs)
    .orderBy(desc(automationRunLogs.createdAt))
    .limit(10);

  return (
    <div className="space-y-8">
      <section className="border border-white/10 bg-[var(--panel)] p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[var(--muted)]">
          Automations
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-white">
          Safe lifecycle flows.
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--muted-strong)]">
          Website form/API leads can enroll contacts into welcome or webhook
          flows. The runner logs actions in mock mode.
        </p>
      </section>

      {canCreateCampaign(context.role) && (
        <form
          action={createAutomationAction}
          className="grid gap-3 border border-white/10 p-5 md:grid-cols-[1fr_1fr_auto]"
        >
          <input
            name="name"
            required
            placeholder="Flow name"
            className="border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
          />
          <select
            name="triggerType"
            className="border border-white/10 bg-black px-4 py-3 text-sm text-white outline-none"
          >
            <option value="welcome">Welcome</option>
            <option value="webhook">Webhook/API lead</option>
            <option value="tag_added">Tag added</option>
            <option value="inactivity">Inactivity</option>
          </select>
          <button
            type="submit"
            className="border border-[var(--accent)] px-4 py-3 text-sm font-semibold text-white"
          >
            Create flow
          </button>
        </form>
      )}

      <form action={runAutomationBatchAction}>
        <button
          type="submit"
          className="border border-white/10 px-4 py-3 text-sm font-semibold text-white"
        >
          Run due automation batch
        </button>
      </form>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="border border-white/10 p-5">
          <h2 className="text-lg font-semibold text-white">Flows</h2>
          <div className="mt-4 space-y-3 text-sm text-[var(--muted)]">
            {flows.length
              ? flows.map((flow) => (
                  <p key={flow.id}>
                    {flow.name} · {flow.triggerType} ·{" "}
                    {flow.enabled ? "enabled" : "paused"}
                  </p>
                ))
              : "No flows yet."}
          </div>
        </div>
        <div className="border border-white/10 p-5">
          <h2 className="text-lg font-semibold text-white">Recent run logs</h2>
          <div className="mt-4 space-y-3 text-sm text-[var(--muted)]">
            {runLogs.length
              ? runLogs.map((log) => <p key={log.id}>{log.message}</p>)
              : "No automation runs yet."}
          </div>
        </div>
      </section>
    </div>
  );
}
