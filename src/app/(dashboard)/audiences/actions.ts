"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { contactLists, contactSegments } from "@/db/schema";
import { requireWorkspaceContext } from "@/lib/workspace-context";

export async function createAudienceGroupAction(formData: FormData) {
  const context = await requireWorkspaceContext();
  const db = getDb();

  await db.insert(contactLists).values({
    workspaceId: context.activeWorkspace.id,
    name: String(formData.get("name") || "Untitled audience"),
    description: String(formData.get("description") || ""),
    isDynamic: false,
  });

  revalidatePath("/audiences");
  revalidatePath("/lists");
}

export async function createAudienceSegmentAction(formData: FormData) {
  const context = await requireWorkspaceContext();
  const db = getDb();

  await db.insert(contactSegments).values({
    workspaceId: context.activeWorkspace.id,
    name: String(formData.get("name") || "Untitled segment"),
    description: String(formData.get("description") || ""),
    filterRules: {
      source: String(formData.get("source") || "any"),
      group: String(formData.get("group") || ""),
      status: String(formData.get("status") || "subscribed"),
    },
    createdByProfileId: context.session.profileId,
  });

  revalidatePath("/audiences");
  revalidatePath("/lists");
}
