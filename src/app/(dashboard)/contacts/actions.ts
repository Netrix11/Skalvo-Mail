"use server";

import { revalidatePath } from "next/cache";
import { upsertContact } from "@/lib/contacts";
import { requireWorkspaceContext } from "@/lib/workspace-context";

export async function addContact(formData: FormData) {
  const context = await requireWorkspaceContext();
  const email = String(formData.get("email") || "");
  const name = String(formData.get("name") || "");
  const tags = String(formData.get("tags") || "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

  if (!email.trim()) {
    return;
  }

  await upsertContact({
    workspaceId: context.activeWorkspace.id,
    actorProfileId: context.session.profileId,
    email,
    name,
    source: "manual",
    tags,
  });

  revalidatePath("/contacts");
}
