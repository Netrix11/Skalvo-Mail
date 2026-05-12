import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { emailTemplates } from "@/db/schema";
import { requireWorkspaceContext } from "@/lib/workspace-context";
import { createTemplateAction } from "./actions";

export default async function TemplatesPage() {
  const context = await requireWorkspaceContext();
  const db = getDb();
  const templates = await db
    .select()
    .from(emailTemplates)
    .where(eq(emailTemplates.workspaceId, context.activeWorkspace.id))
    .orderBy(desc(emailTemplates.createdAt));

  return (
    <div className="space-y-8">
      <section className="border border-white/10 bg-[var(--panel)] p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[var(--muted)]">
          Templates
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-white">
          Reusable layouts for campaigns and automations.
        </h1>
      </section>

      <form
        action={createTemplateAction}
        className="grid gap-3 border border-white/10 p-5"
      >
        <div className="grid gap-3 md:grid-cols-3">
          <input
            name="name"
            required
            placeholder="Template name"
            className="border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
          />
          <input
            name="subject"
            required
            placeholder="Subject"
            className="border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
          />
          <select
            name="category"
            className="border border-white/10 bg-black px-4 py-3 text-sm text-white outline-none"
          >
            <option value="custom">Custom</option>
            <option value="welcome">Welcome</option>
            <option value="newsletter">Newsletter</option>
            <option value="re-engagement">Re-engagement</option>
          </select>
        </div>
        <textarea
          name="htmlBody"
          rows={6}
          placeholder="<p>Template body</p>"
          className="border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
        />
        <button
          type="submit"
          className="w-fit border border-[var(--accent)] px-4 py-3 text-sm font-semibold text-white"
        >
          Create template
        </button>
      </form>

      <section className="grid gap-3">
        {templates.length ? (
          templates.map((template) => (
            <article key={template.id} className="border border-white/10 p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                {template.category}
              </p>
              <h2 className="mt-2 text-lg font-semibold text-white">
                {template.name}
              </h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {template.subject}
              </p>
            </article>
          ))
        ) : (
          <div className="border border-dashed border-white/10 p-6 text-sm text-[var(--muted)]">
            No templates yet.
          </div>
        )}
      </section>
    </div>
  );
}
