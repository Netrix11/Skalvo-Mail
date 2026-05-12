import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { workspaceMemberships, workspaces } from "@/db/schema";
import { type AppSession, requireAppSession } from "@/lib/app-auth";
import { normalizeWorkspaceRole, type WorkspaceRole } from "@/lib/permissions";

export type WorkspaceContext = {
  session: AppSession;
  workspaces: (typeof workspaces.$inferSelect)[];
  activeWorkspace: typeof workspaces.$inferSelect | null;
  activeMembership: typeof workspaceMemberships.$inferSelect | null;
  role: WorkspaceRole | null;
  hasWorkspace: boolean;
  skippedWorkspaceOnboarding: boolean;
  isLimited: boolean;
  pendingInviteCount: number;
};

function slugFromCompany(companyId: string, route?: string | null) {
  return (route ? `whop-${route}` : `whop-${companyId}`).toLowerCase();
}

async function ensureWhopWorkspace(session: AppSession) {
  if (session.mode !== "whop" || !session.whopCompanyId) {
    return null;
  }

  const whopCompanyId = session.whopCompanyId;
  const db = getDb();
  const [existingWorkspace] = await db.query.workspaces.findMany({
    where: (workspace, { and, eq }) =>
      and(
        eq(workspace.type, "whop"),
        eq(workspace.whopCompanyId, whopCompanyId),
      ),
    limit: 1,
  });

  const role = session.whopIsCompanyOwner ? "owner_creator" : "admin";

  if (existingWorkspace) {
    await db
      .insert(workspaceMemberships)
      .values({
        workspaceId: existingWorkspace.id,
        userId: session.profileId,
        role,
      })
      .onConflictDoUpdate({
        target: [workspaceMemberships.workspaceId, workspaceMemberships.userId],
        set: {
          role,
          updatedAt: new Date(),
        },
      });

    return existingWorkspace;
  }

  const [workspace] = await db
    .insert(workspaces)
    .values({
      name: session.whopCompanyName || "Whop company",
      slug: slugFromCompany(whopCompanyId, session.whopCompanyRoute),
      type: "whop",
      creatorName: session.displayName,
      creatorEmail: "hello@mail.skalvo.com",
      fromName: session.whopCompanyName || "Whop company",
      fromEmail: "hello@mail.skalvo.com",
      operatorProfileId: session.profileId,
      replyToEmails: ["hello@mail.skalvo.com"],
      whopCompanyId,
      whopAppId: process.env.NEXT_PUBLIC_WHOP_APP_ID ?? null,
    })
    .returning();

  await db.insert(workspaceMemberships).values({
    workspaceId: workspace.id,
    userId: session.profileId,
    role,
  });

  return workspace;
}

export async function getWorkspaceContext(): Promise<WorkspaceContext> {
  const session = await requireAppSession();

  if (session.mode === "whop") {
    await ensureWhopWorkspace(session);
  }

  const db = getDb();
  const memberships = await db.query.workspaceMemberships.findMany({
    where: (membership, { eq }) => eq(membership.userId, session.profileId),
    with: {
      workspace: true,
    },
  });

  const allWorkspaces = memberships.map((membership) => membership.workspace);
  const cookieStore = await cookies();
  const skippedWorkspaceOnboarding =
    cookieStore.get("workspaceOnboardingSkipped")?.value === "1";
  const savedWorkspaceId = cookieStore.get("workspaceId")?.value;
  const sessionEmail = session.email?.trim().toLowerCase();
  const pendingInviteCount = sessionEmail
    ? (
        await db.query.workspaceInvites.findMany({
          where: (invite, { and, eq }) =>
            and(eq(invite.email, sessionEmail), eq(invite.status, "pending")),
          columns: { id: true },
        })
      ).length
    : 0;
  const activeWorkspace =
    allWorkspaces.find((workspace) => workspace.id === savedWorkspaceId) ||
    allWorkspaces[0] ||
    null;
  const activeMembership =
    memberships.find(
      (membership) => membership.workspaceId === activeWorkspace?.id,
    ) || null;
  const role = activeMembership
    ? normalizeWorkspaceRole(activeMembership.role)
    : null;

  return {
    session,
    workspaces: allWorkspaces,
    activeWorkspace,
    activeMembership,
    role,
    hasWorkspace: allWorkspaces.length > 0,
    skippedWorkspaceOnboarding,
    pendingInviteCount,
    isLimited:
      session.mode === "standalone" &&
      allWorkspaces.length === 0 &&
      skippedWorkspaceOnboarding,
  };
}

export async function requireWorkspaceContext() {
  const context = await getWorkspaceContext();

  if (!context.activeWorkspace || !context.activeMembership) {
    redirect("/workspaces/new");
  }

  return {
    ...context,
    activeWorkspace: context.activeWorkspace,
    activeMembership: context.activeMembership,
    role: context.role,
  };
}
