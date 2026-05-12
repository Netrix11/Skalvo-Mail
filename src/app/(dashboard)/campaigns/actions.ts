"use server";

import { revalidatePath } from "next/cache";
import {
  type CampaignCategory,
  createCampaign,
  deleteCampaign,
  sendCampaign,
} from "@/lib/campaigns";
import { draftWithMockAi as generateMockDraft } from "@/lib/mock-ai";
import { requireWorkspaceContext } from "@/lib/workspace-context";

export async function createCampaignAction(formData: FormData) {
  const context = await requireWorkspaceContext();
  const aiGoal = String(formData.get("aiGoal") || "");
  let subject = String(formData.get("subject") || "");
  let htmlBody = String(formData.get("htmlBody") || "");

  if (aiGoal.trim()) {
    const draft = await generateMockDraft({
      workspaceId: context.activeWorkspace.id,
      goal: aiGoal,
      tone: String(formData.get("tone") || "premium and direct"),
      audience: String(formData.get("audience") || "subscribers"),
    });
    subject ||= draft.subject;
    htmlBody ||= draft.htmlBody;
  }

  await createCampaign({
    workspaceId: context.activeWorkspace.id,
    actorProfileId: context.session.profileId,
    role: context.role,
    name: String(formData.get("name") || "Untitled campaign"),
    category: String(formData.get("category") || "custom") as CampaignCategory,
    subject,
    htmlBody,
    replyTo: String(formData.get("replyTo") || ""),
  });

  revalidatePath("/campaigns");
}

export async function sendCampaignAction(formData: FormData) {
  const context = await requireWorkspaceContext();
  await sendCampaign({
    campaignId: String(formData.get("campaignId")),
    workspaceId: context.activeWorkspace.id,
    actorProfileId: context.session.profileId,
    role: context.role,
  });
  revalidatePath("/campaigns");
  revalidatePath("/analytics");
}

export async function deleteCampaignAction(formData: FormData) {
  const context = await requireWorkspaceContext();
  await deleteCampaign({
    campaignId: String(formData.get("campaignId")),
    workspaceId: context.activeWorkspace.id,
    actorProfileId: context.session.profileId,
    role: context.role,
  });
  revalidatePath("/campaigns");
}
