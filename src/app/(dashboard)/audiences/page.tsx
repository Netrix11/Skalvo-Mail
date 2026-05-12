import { eq } from "drizzle-orm";
import { Boxes, Globe2, UsersRound } from "lucide-react";
import { SubmitButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, fieldInputClass } from "@/components/ui/field";
import { PremiumShell, SectionHeader, Surface } from "@/components/ui/surface";
import { getDb } from "@/db";
import { contactLists, contactSegments } from "@/db/schema";
import { requireWorkspaceContext } from "@/lib/workspace-context";
import {
  createAudienceGroupAction,
  createAudienceSegmentAction,
} from "./actions";

export default async function AudiencesPage() {
  const context = await requireWorkspaceContext();
  const db = getDb();
  const lists = await db
    .select()
    .from(contactLists)
    .where(eq(contactLists.workspaceId, context.activeWorkspace.id));
  const segments = await db
    .select()
    .from(contactSegments)
    .where(eq(contactSegments.workspaceId, context.activeWorkspace.id));

  return (
    <PremiumShell>
      <SectionHeader
        eyebrow="Audiences"
        title="Groups, sources, and targeting logic."
        description="This is becoming the control center for manual groups, website-connected groups, variables, and future Whop-sourced audiences."
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <Surface className="p-5" tone="strong">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center border border-white/10 bg-white/[0.04] text-[var(--accent)]">
              <UsersRound className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">
                Create audience group
              </h2>
              <p className="text-sm text-[var(--muted)]">
                Manual groups are the targeting unit for campaigns.
              </p>
            </div>
          </div>
          <form action={createAudienceGroupAction} className="space-y-4">
            <Field label="Group name" hint="Example: Newsletter leads">
              <input
                name="name"
                required
                placeholder="Newsletter leads"
                className={fieldInputClass}
              />
            </Field>
            <Field
              label="Group description"
              hint="Later, Jaby will use this to understand who this audience is."
            >
              <textarea
                name="description"
                placeholder="People who asked to receive weekly updates."
                className={`${fieldInputClass} min-h-28 resize-none`}
              />
            </Field>
            <SubmitButton variant="primary" pendingLabel="Creating group...">
              Create group
            </SubmitButton>
          </form>
        </Surface>

        <Surface className="p-5" tone="strong">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center border border-white/10 bg-white/[0.04] text-[var(--accent)]">
              <Boxes className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">
                Save a filter
              </h2>
              <p className="text-sm text-[var(--muted)]">
                Segments stay as filters until the new group engine lands.
              </p>
            </div>
          </div>
          <form action={createAudienceSegmentAction} className="space-y-4">
            <Field label="Segment name">
              <input
                name="name"
                required
                placeholder="Subscribed website leads"
                className={fieldInputClass}
              />
            </Field>
            <div className="grid gap-3 md:grid-cols-3">
              <Field label="Source">
                <input
                  name="source"
                  placeholder="form"
                  className={fieldInputClass}
                />
              </Field>
              <Field label="Group">
                <input
                  name="group"
                  placeholder="newsletter"
                  className={fieldInputClass}
                />
              </Field>
              <Field label="Status">
                <select name="status" className={fieldInputClass}>
                  <option value="subscribed">Subscribed</option>
                  <option value="unsubscribed">Unsubscribed</option>
                  <option value="bounced">Bounced</option>
                </select>
              </Field>
            </div>
            <SubmitButton variant="secondary" pendingLabel="Saving filter...">
              Save filter
            </SubmitButton>
          </form>
        </Surface>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Surface className="p-5">
          <h2 className="text-lg font-semibold text-white">Groups</h2>
          <div className="mt-4 space-y-3">
            {lists.length ? (
              lists.map((list) => (
                <article
                  key={list.id}
                  className="border border-white/10 bg-white/[0.025] p-4"
                >
                  <p className="font-semibold text-white">{list.name}</p>
                  <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                    {list.description || "No group description yet."}
                  </p>
                </article>
              ))
            ) : (
              <EmptyState
                icon={UsersRound}
                title="No audience groups yet"
                description="Create the first group here, or add contacts from the Contacts tab and tie them into groups during the next run."
              />
            )}
          </div>
        </Surface>
        <Surface className="p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-white">
              Website connections
            </h2>
            <Globe2 className="h-5 w-5 text-[var(--accent)]" />
          </div>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            Website API/SDK setup is moving here from Settings. Run 3 will make
            this a full setup flow with group variables, code instructions, and
            live contact intake.
          </p>
          <div className="mt-5 space-y-3">
            {segments.length ? (
              segments.map((segment) => (
                <article
                  key={segment.id}
                  className="border border-white/10 bg-white/[0.025] p-4"
                >
                  <p className="font-semibold text-white">{segment.name}</p>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Saved filter ready for targeting rebuild.
                  </p>
                </article>
              ))
            ) : (
              <EmptyState
                icon={Globe2}
                title="No saved audience filters"
                description="Filters and website-connected groups will become the targeting layer for automations."
              />
            )}
          </div>
        </Surface>
      </div>
    </PremiumShell>
  );
}
