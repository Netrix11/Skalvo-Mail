import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { getDb } from "@/db";
import {
  websiteApiKeys,
  websiteForms,
  workspaceInvites,
  workspaces,
} from "@/db/schema";
import {
  canManageTeam,
  canManageWorkspaceIdentity,
  getDisplayRole,
  isOwnerRole,
} from "@/lib/permissions";
import { getWorkspaceContext } from "@/lib/workspace-context";
import {
  acceptWorkspaceInviteAction,
  addReplyToAction,
  createWebsiteApiKeyAction,
  createWebsiteFormAction,
  inviteExistingUserAction,
  updateWorkspaceIdentityAction,
} from "./actions";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ newWebsiteToken?: string }>;
}) {
  const params = await searchParams;
  const context = await getWorkspaceContext();
  const db = getDb();
  const userEmail = context.session.email?.trim().toLowerCase();
  const pendingInvites = userEmail
    ? await db
        .select({
          id: workspaceInvites.id,
          role: workspaceInvites.role,
          createdAt: workspaceInvites.createdAt,
          workspaceName: workspaces.name,
        })
        .from(workspaceInvites)
        .innerJoin(workspaces, eq(workspaceInvites.workspaceId, workspaces.id))
        .where(
          and(
            eq(workspaceInvites.email, userEmail),
            eq(workspaceInvites.status, "pending"),
          ),
        )
    : [];

  if (!context.activeWorkspace) {
    return (
      <div className="space-y-8">
        <section className="border border-white/10 bg-[var(--panel)] p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[var(--muted)]">
            Settings
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-white">
            Workspace access.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--muted-strong)]">
            This account does not have a workspace yet. You can create one or
            accept a pending invite from another workspace.
          </p>
        </section>

        <section className="grid gap-5 lg:grid-cols-2">
          <div className="border border-[rgba(14,165,233,0.28)] bg-[rgba(14,165,233,0.06)] p-5">
            <h2 className="text-lg font-semibold text-white">
              Create workspace
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Create a workspace when you are ready to add contacts, campaigns,
              templates, automations, and sending settings.
            </p>
            <Link
              href="/workspaces/new"
              className="mt-5 inline-flex border border-[rgba(14,165,233,0.65)] bg-[linear-gradient(135deg,#38bdf8,#0ea5e9)] px-4 py-3 text-sm font-semibold text-[#02131f] shadow-[0_16px_50px_rgba(14,165,233,0.22)] transition hover:-translate-y-0.5 active:translate-y-0"
            >
              Create workspace
            </Link>
          </div>

          <InvitesPanel pendingInvites={pendingInvites} />
        </section>
      </div>
    );
  }

  const workspaceId = context.activeWorkspace.id;
  const memberships = await db.query.workspaceMemberships.findMany({
    where: (membership, { eq }) => eq(membership.workspaceId, workspaceId),
    with: { user: true },
  });
  const forms = await db
    .select()
    .from(websiteForms)
    .where(eq(websiteForms.workspaceId, workspaceId));
  const apiKeys = await db
    .select()
    .from(websiteApiKeys)
    .where(eq(websiteApiKeys.workspaceId, workspaceId));

  return (
    <div className="space-y-8">
      <section className="border border-white/10 bg-[var(--panel)] p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[var(--muted)]">
          Settings
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-white">
          Workspace controls and integrations.
        </h1>
      </section>

      {params.newWebsiteToken && (
        <div className="border border-[rgba(45,168,255,0.35)] bg-[rgba(45,168,255,0.08)] p-5 text-sm text-white">
          New website API token:{" "}
          <code className="text-[var(--accent)]">{params.newWebsiteToken}</code>
        </div>
      )}

      {canManageWorkspaceIdentity(context.role) && (
        <form
          action={updateWorkspaceIdentityAction}
          className="grid gap-3 border border-white/10 p-5 md:grid-cols-2"
        >
          <input
            name="name"
            defaultValue={context.activeWorkspace.name}
            className="border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
          />
          <input
            name="slug"
            defaultValue={context.activeWorkspace.slug}
            className="border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
          />
          <input
            name="creatorName"
            defaultValue={context.activeWorkspace.creatorName}
            className="border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
          />
          <input
            name="creatorEmail"
            defaultValue={context.activeWorkspace.creatorEmail}
            className="border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
          />
          <input
            name="fromName"
            defaultValue={context.activeWorkspace.fromName}
            className="border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
          />
          <input
            name="fromEmail"
            defaultValue={context.activeWorkspace.fromEmail}
            className="border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
          />
          <button
            type="submit"
            className="border border-[var(--accent)] px-4 py-3 text-sm font-semibold text-white"
          >
            Save workspace identity
          </button>
        </form>
      )}

      {isOwnerRole(context.role) && (
        <form
          action={addReplyToAction}
          className="grid gap-3 border border-white/10 p-5 md:grid-cols-[1fr_auto]"
        >
          <input
            name="replyTo"
            placeholder="Add reply-to email"
            className="border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
          />
          <button
            type="submit"
            className="border border-white/10 px-4 py-3 text-sm font-semibold text-white"
          >
            Add reply-to
          </button>
          <p className="text-sm text-[var(--muted)] md:col-span-2">
            Current:{" "}
            {(
              context.activeWorkspace.replyToEmails || [
                context.activeWorkspace.creatorEmail,
              ]
            ).join(", ")}
          </p>
        </form>
      )}

      {canManageTeam(context.role) && context.session.mode === "standalone" && (
        <form
          action={inviteExistingUserAction}
          className="grid gap-3 border border-white/10 p-5 md:grid-cols-[1fr_220px_auto]"
        >
          <input
            name="email"
            type="email"
            required
            placeholder="Existing user email"
            className="border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
          />
          <select
            name="role"
            className="border border-white/10 bg-black px-4 py-3 text-sm text-white outline-none"
          >
            <option value="admin">Admin</option>
            <option value="owner_invited">Owner</option>
          </select>
          <button
            type="submit"
            className="border border-white/10 px-4 py-3 text-sm font-semibold text-white"
          >
            Invite user
          </button>
        </form>
      )}

      {context.session.mode === "standalone" && (
        <InvitesPanel pendingInvites={pendingInvites} />
      )}

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="border border-white/10 p-5">
          <h2 className="text-lg font-semibold text-white">Team</h2>
          <div className="mt-4 space-y-3 text-sm text-[var(--muted)]">
            {memberships.map((membership) => (
              <p key={membership.id}>
                {membership.user.fullName || membership.user.email || "User"} ·{" "}
                {getDisplayRole(membership.role)}
              </p>
            ))}
          </div>
        </div>
        <div className="border border-white/10 p-5">
          <h2 className="text-lg font-semibold text-white">
            Website integration
          </h2>
          <form action={createWebsiteFormAction} className="mt-4 flex gap-2">
            <input
              name="name"
              placeholder="Form name"
              className="min-w-0 flex-1 border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
            />
            <button
              type="submit"
              className="border border-white/10 px-4 py-3 text-sm text-white"
            >
              Create form
            </button>
          </form>
          <form action={createWebsiteApiKeyAction} className="mt-3 flex gap-2">
            <input
              name="name"
              placeholder="API key name"
              className="min-w-0 flex-1 border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
            />
            <button
              type="submit"
              className="border border-white/10 px-4 py-3 text-sm text-white"
            >
              Create API key
            </button>
          </form>
          <div className="mt-4 space-y-2 text-xs text-[var(--muted)]">
            {forms.map((form) => (
              <p key={form.id}>
                Form: {form.name} · {form.publicKey}
              </p>
            ))}
            {apiKeys.map((key) => (
              <p key={key.id}>
                API key: {key.name} · {key.keyPrefix}...
              </p>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

type PendingInvite = {
  id: string;
  role: "owner_invited" | "admin";
  createdAt: Date;
  workspaceName: string;
};

function InvitesPanel({ pendingInvites }: { pendingInvites: PendingInvite[] }) {
  return (
    <div className="border border-white/10 bg-white/[0.025] p-5">
      <h2 className="text-lg font-semibold text-white">Invites</h2>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
        Pending workspace invitations for this account appear here. Accepting an
        invite adds the workspace to your app immediately.
      </p>
      <div className="mt-4 space-y-3">
        {pendingInvites.length ? (
          pendingInvites.map((invite) => (
            <article
              key={invite.id}
              className="flex flex-col gap-3 border border-white/10 bg-black/20 p-4 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <p className="text-sm font-semibold text-white">
                  {invite.workspaceName}
                </p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Invited as {getDisplayRole(invite.role)} on{" "}
                  {invite.createdAt.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              </div>
              <form action={acceptWorkspaceInviteAction}>
                <input type="hidden" name="inviteId" value={invite.id} />
                <button
                  type="submit"
                  className="border border-[rgba(14,165,233,0.55)] px-4 py-2 text-sm font-semibold text-sky-100 transition hover:-translate-y-0.5 hover:bg-[rgba(14,165,233,0.08)] active:translate-y-0"
                >
                  Accept invite
                </button>
              </form>
            </article>
          ))
        ) : (
          <div className="border border-dashed border-white/10 p-5 text-sm text-[var(--muted)]">
            No pending invites yet.
          </div>
        )}
      </div>
    </div>
  );
}
