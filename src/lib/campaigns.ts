import { and, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { campaignEvents, campaigns, contacts } from "@/db/schema";
import { logActivity } from "@/lib/activity";
import { sendMockCampaign } from "@/lib/mock-email";
import {
  canCreateCampaign,
  canDeleteCampaign,
  canEditCampaign,
} from "@/lib/permissions";

export type CampaignCategory =
  | "intro"
  | "follow_up"
  | "outro"
  | "promotion"
  | "announcement"
  | "welcome"
  | "newsletter"
  | "custom";

export async function listCampaigns(workspaceId: string) {
  const db = getDb();
  return db
    .select()
    .from(campaigns)
    .where(
      and(eq(campaigns.workspaceId, workspaceId), isNull(campaigns.deletedAt)),
    )
    .orderBy(desc(campaigns.createdAt));
}

export async function createCampaign({
  workspaceId,
  actorProfileId,
  role,
  name,
  category,
  subject,
  htmlBody,
  replyTo,
}: {
  workspaceId: string;
  actorProfileId: string;
  role: string | null | undefined;
  name: string;
  category: CampaignCategory;
  subject: string;
  htmlBody: string;
  replyTo?: string | null;
}) {
  if (!canCreateCampaign(role)) {
    return { error: "Only workspace owners can create campaigns." };
  }

  const db = getDb();
  const [campaign] = await db
    .insert(campaigns)
    .values({
      workspaceId,
      createdByProfileId: actorProfileId,
      updatedByProfileId: actorProfileId,
      name,
      category,
      subject,
      replyTo: replyTo || null,
      htmlBody,
      status: "draft",
    })
    .returning();

  await db.insert(campaignEvents).values({
    campaignId: campaign.id,
    workspaceId,
    actorProfileId,
    eventType: "campaign.created",
  });

  await logActivity({
    workspaceId,
    actorProfileId,
    action: "campaign.created",
    entityType: "campaign",
    entityId: campaign.id,
    metadata: { category },
  });

  return { campaign };
}

export async function updateCampaignContent({
  campaignId,
  workspaceId,
  actorProfileId,
  role,
  subject,
  htmlBody,
}: {
  campaignId: string;
  workspaceId: string;
  actorProfileId: string;
  role: string | null | undefined;
  subject: string;
  htmlBody: string;
}) {
  if (!canEditCampaign(role)) {
    return { error: "You do not have permission to edit this campaign." };
  }

  const db = getDb();
  await db
    .update(campaigns)
    .set({
      subject,
      htmlBody,
      updatedByProfileId: actorProfileId,
      updatedAt: new Date(),
    })
    .where(
      and(eq(campaigns.id, campaignId), eq(campaigns.workspaceId, workspaceId)),
    );

  await db.insert(campaignEvents).values({
    campaignId,
    workspaceId,
    actorProfileId,
    eventType: "campaign.updated",
  });

  return { ok: true };
}

export async function deleteCampaign({
  campaignId,
  workspaceId,
  actorProfileId,
  role,
}: {
  campaignId: string;
  workspaceId: string;
  actorProfileId: string;
  role: string | null | undefined;
}) {
  const db = getDb();
  const [campaign] = await db
    .select()
    .from(campaigns)
    .where(
      and(eq(campaigns.id, campaignId), eq(campaigns.workspaceId, workspaceId)),
    )
    .limit(1);

  if (!campaign) {
    return { error: "Campaign not found." };
  }

  if (
    !canDeleteCampaign({
      role,
      actorProfileId,
      campaignCreatorProfileId: campaign.createdByProfileId,
    })
  ) {
    return { error: "You do not have permission to delete this campaign." };
  }

  await db
    .update(campaigns)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(eq(campaigns.id, campaignId));

  await logActivity({
    workspaceId,
    actorProfileId,
    action: "campaign.deleted",
    entityType: "campaign",
    entityId: campaignId,
  });

  return { ok: true };
}

export async function sendCampaign({
  campaignId,
  workspaceId,
  actorProfileId,
  role,
}: {
  campaignId: string;
  workspaceId: string;
  actorProfileId: string;
  role: string | null | undefined;
}) {
  if (!canEditCampaign(role)) {
    return { error: "You do not have permission to send campaigns." };
  }

  const db = getDb();
  const [campaign] = await db
    .select()
    .from(campaigns)
    .where(
      and(
        eq(campaigns.id, campaignId),
        eq(campaigns.workspaceId, workspaceId),
        isNull(campaigns.deletedAt),
      ),
    )
    .limit(1);

  if (!campaign) {
    return { error: "Campaign not found." };
  }

  const recipients = await db
    .select()
    .from(contacts)
    .where(
      and(
        eq(contacts.workspaceId, workspaceId),
        eq(contacts.status, "subscribed"),
      ),
    );

  return sendMockCampaign({ campaign, recipients, actorProfileId });
}
