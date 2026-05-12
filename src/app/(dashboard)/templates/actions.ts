"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { emailTemplates } from "@/db/schema";
import { requireWorkspaceContext } from "@/lib/workspace-context";

export async function createTemplateAction(formData: FormData) {
  const context = await requireWorkspaceContext();
  const db = getDb();

  await db.insert(emailTemplates).values({
    workspaceId: context.activeWorkspace.id,
    name: String(formData.get("name") || "Untitled template"),
    subject: String(formData.get("subject") || "Untitled subject"),
    htmlBody: String(formData.get("htmlBody") || "<p>Start writing...</p>"),
    editorJson: { source: "phase_one_template" },
    category: String(formData.get("category") || "custom") as
      | "welcome"
      | "newsletter"
      | "re-engagement"
      | "custom",
  });

  revalidatePath("/templates");
}
