"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { contactLists, contactSegments } from "@/db/schema";
import { requireWorkspaceContext } from "@/lib/workspace-context";

export async function createListAction(formData: FormData) {
  const context = await requireWorkspaceContext();
  const db = getDb();

  await db.insert(contactLists).values({
    workspaceId: context.activeWorkspace.id,
    name: String(formData.get("name") || "Untitled list"),
    description: String(formData.get("description") || ""),
    isDynamic: false,
  });

  revalidatePath("/lists");
}

export async function createSegmentAction(formData: FormData) {
  const context = await requireWorkspaceContext();
  const db = getDb();

  await db.insert(contactSegments).values({
    workspaceId: context.activeWorkspace.id,
    name: String(formData.get("name") || "Untitled segment"),
    description: String(formData.get("description") || ""),
    filterRules: {
      source: String(formData.get("source") || "any"),
      tag: String(formData.get("tag") || ""),
      status: "subscribed",
    },
    createdByProfileId: context.session.profileId,
  });

  revalidatePath("/lists");
}
