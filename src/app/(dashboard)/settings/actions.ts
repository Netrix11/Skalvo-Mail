"use server";

import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import {
  profiles,
  workspaceInvites,
  workspaceMemberships,
  workspaces,
} from "@/db/schema";
import {
  canManageTeam,
  canManageWorkspaceIdentity,
  isOwnerRole,
} from "@/lib/permissions";
import { createWebsiteApiKey, createWebsiteForm } from "@/lib/website-intake";
import {
  getWorkspaceContext,
  requireWorkspaceContext,
} from "@/lib/workspace-context";

export async function updateWorkspaceIdentityAction(formData: FormData) {
  const context = await requireWorkspaceContext();

  if (!canManageWorkspaceIdentity(context.role)) {
    return;
  }

  const db = getDb();
  await db
    .update(workspaces)
    .set({
      name: String(formData.get("name") || context.activeWorkspace.name),
      slug: String(formData.get("slug") || context.activeWorkspace.slug),
      creatorName: String(
        formData.get("creatorName") || context.activeWorkspace.creatorName,
      ),
      creatorEmail: String(
        formData.get("creatorEmail") || context.activeWorkspace.creatorEmail,
      ),
      fromName: String(
        formData.get("fromName") || context.activeWorkspace.fromName,
      ),
      fromEmail: String(
        formData.get("fromEmail") || context.activeWorkspace.fromEmail,
      ),
      updatedAt: new Date(),
    })
    .where(eq(workspaces.id, context.activeWorkspace.id));

  revalidatePath("/settings");
}

export async function addReplyToAction(formData: FormData) {
  const context = await requireWorkspaceContext();

  if (!isOwnerRole(context.role)) {
    return;
  }

  const nextReply = String(formData.get("replyTo") || "").trim();
  if (!nextReply) {
    return;
  }

  const db = getDb();
  await db
    .update(workspaces)
    .set({
      replyToEmails: Array.from(
        new Set([...(context.activeWorkspace.replyToEmails || []), nextReply]),
      ),
      updatedAt: new Date(),
    })
    .where(eq(workspaces.id, context.activeWorkspace.id));

  revalidatePath("/settings");
}

export async function inviteExistingUserAction(formData: FormData) {
  const context = await requireWorkspaceContext();

  if (!canManageTeam(context.role)) {
    return;
  }

  const db = getDb();
  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();
  const role = String(formData.get("role") || "admin") as
    | "owner_invited"
    | "admin";
  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.email, email))
    .limit(1);

  if (!profile) {
    return;
  }

  await db.insert(workspaceInvites).values({
    workspaceId: context.activeWorkspace.id,
    email: profile.email ?? email,
    role,
    tokenHash: randomUUID(),
    status: "pending",
    invitedByProfileId: context.session.profileId,
  });

  revalidatePath("/settings");
}

export async function acceptWorkspaceInviteAction(formData: FormData) {
  const context = await getWorkspaceContext();
  const inviteId = String(formData.get("inviteId") || "");
  const email = context.session.email?.trim().toLowerCase();

  if (!inviteId || !email) {
    return;
  }

  const db = getDb();
  const [invite] = await db
    .select()
    .from(workspaceInvites)
    .where(
      and(
        eq(workspaceInvites.id, inviteId),
        eq(workspaceInvites.email, email),
        eq(workspaceInvites.status, "pending"),
      ),
    )
    .limit(1);

  if (!invite) {
    return;
  }

  await db
    .insert(workspaceMemberships)
    .values({
      workspaceId: invite.workspaceId,
      userId: context.session.profileId,
      role: invite.role,
    })
    .onConflictDoUpdate({
      target: [workspaceMemberships.workspaceId, workspaceMemberships.userId],
      set: { role: invite.role, updatedAt: new Date() },
    });

  await db
    .update(workspaceInvites)
    .set({
      status: "accepted",
      acceptedByProfileId: context.session.profileId,
      respondedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(workspaceInvites.id, invite.id));

  revalidatePath("/settings");
  revalidatePath("/dashboard");
  redirect("/settings");
}

export async function createWebsiteFormAction(formData: FormData) {
  const context = await requireWorkspaceContext();
  await createWebsiteForm({
    workspaceId: context.activeWorkspace.id,
    actorProfileId: context.session.profileId,
    name: String(formData.get("name") || "Website form"),
  });
  revalidatePath("/settings");
}

export async function createWebsiteApiKeyAction(formData: FormData) {
  const context = await requireWorkspaceContext();
  const { token } = await createWebsiteApiKey({
    workspaceId: context.activeWorkspace.id,
    actorProfileId: context.session.profileId,
    name: String(formData.get("name") || "Website API key"),
  });

  redirect(`/settings?newWebsiteToken=${encodeURIComponent(token)}`);
}
