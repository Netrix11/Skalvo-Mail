"use server";

import { revalidatePath } from "next/cache";
import { createAutomationFlow, processDueAutomations } from "@/lib/automations";
import { canCreateCampaign } from "@/lib/permissions";
import { requireWorkspaceContext } from "@/lib/workspace-context";

export async function createAutomationAction(formData: FormData) {
  const context = await requireWorkspaceContext();

  if (!canCreateCampaign(context.role)) {
    return;
  }

  await createAutomationFlow({
    workspaceId: context.activeWorkspace.id,
    actorProfileId: context.session.profileId,
    name: String(formData.get("name") || "Welcome flow"),
    triggerType: String(formData.get("triggerType") || "welcome") as
      | "welcome"
      | "inactivity"
      | "tag_added"
      | "webhook",
  });

  revalidatePath("/automations");
}

export async function runAutomationBatchAction() {
  await processDueAutomations(25);
  revalidatePath("/automations");
}
