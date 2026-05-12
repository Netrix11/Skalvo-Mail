import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  campaignEvents,
  campaignRecipients,
  campaigns,
  type contacts,
  mockProviderEvents,
  sendLogs,
} from "@/db/schema";

type Campaign = typeof campaigns.$inferSelect;
type Contact = typeof contacts.$inferSelect;

export async function sendMockCampaign({
  campaign,
  recipients,
  actorProfileId,
}: {
  campaign: Campaign;
  recipients: Contact[];
  actorProfileId: string;
}) {
  const db = getDb();
  const now = new Date();

  for (const contact of recipients) {
    const providerMessageId = `mock_${campaign.id}_${contact.id}`;

    await db.insert(campaignRecipients).values({
      campaignId: campaign.id,
      contactId: contact.id,
      email: contact.email,
      status: "delivered",
      resendEmailId: providerMessageId,
      sentAt: now,
      deliveredAt: now,
    });

    await db.insert(sendLogs).values({
      workspaceId: campaign.workspaceId,
      campaignId: campaign.id,
      provider: "mock",
      status: "delivered",
      recipientEmail: contact.email,
      providerMessageId,
      metadata: { contactId: contact.id },
    });
  }

  await db
    .update(campaigns)
    .set({
      status: "sent",
      totalRecipients: recipients.length,
      totalSent: recipients.length,
      totalDelivered: recipients.length,
      sentAt: now,
      updatedAt: now,
    })
    .where(eq(campaigns.id, campaign.id));

  await db.insert(campaignEvents).values({
    campaignId: campaign.id,
    workspaceId: campaign.workspaceId,
    actorProfileId,
    eventType: "campaign.mock_sent",
    metadata: { recipientCount: recipients.length },
  });

  await db.insert(mockProviderEvents).values({
    workspaceId: campaign.workspaceId,
    provider: "email",
    eventType: "mock_campaign.sent",
    payload: { campaignId: campaign.id, recipientCount: recipients.length },
  });

  return { sent: recipients.length };
}
