import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { websiteApiKeys, websiteForms } from "@/db/schema";
import { enrollContactInMatchingAutomations } from "@/lib/automations";
import { upsertContact } from "@/lib/contacts";
import {
  createPublicKey,
  createSecretToken,
  getTokenPrefix,
  hashToken,
} from "@/lib/keys";

export async function createWebsiteForm({
  workspaceId,
  actorProfileId,
  name,
}: {
  workspaceId: string;
  actorProfileId: string;
  name: string;
}) {
  const db = getDb();
  const [form] = await db
    .insert(websiteForms)
    .values({
      workspaceId,
      name,
      publicKey: createPublicKey("skform"),
      defaultTags: ["website"],
      createdByProfileId: actorProfileId,
    })
    .returning();

  return form;
}

export async function createWebsiteApiKey({
  workspaceId,
  actorProfileId,
  name,
}: {
  workspaceId: string;
  actorProfileId: string;
  name: string;
}) {
  const db = getDb();
  const token = createSecretToken("sk_live");
  const [key] = await db
    .insert(websiteApiKeys)
    .values({
      workspaceId,
      name,
      keyPrefix: getTokenPrefix(token),
      tokenHash: hashToken(token),
      createdByProfileId: actorProfileId,
    })
    .returning();

  return { key, token };
}

export async function submitWebsiteForm({
  publicKey,
  email,
  name,
  fields,
}: {
  publicKey: string;
  email: string;
  name?: string | null;
  fields?: Record<string, unknown>;
}) {
  const db = getDb();
  const [form] = await db
    .select()
    .from(websiteForms)
    .where(
      and(
        eq(websiteForms.publicKey, publicKey),
        eq(websiteForms.status, "active"),
      ),
    )
    .limit(1);

  if (!form) {
    return { error: "Form is not active or does not exist.", status: 404 };
  }

  const contact = await upsertContact({
    workspaceId: form.workspaceId,
    email,
    name,
    source: "form",
    tags: form.defaultTags ?? ["website"],
    customFields: fields ?? null,
  });

  await enrollContactInMatchingAutomations({
    workspaceId: form.workspaceId,
    contactId: contact.id,
    triggerType: "welcome",
  });

  return { contact, message: form.successMessage };
}

export async function submitWebsiteApiLead({
  token,
  email,
  name,
  tags,
  fields,
}: {
  token: string;
  email: string;
  name?: string | null;
  tags?: string[];
  fields?: Record<string, unknown>;
}) {
  const db = getDb();
  const [apiKey] = await db
    .select()
    .from(websiteApiKeys)
    .where(
      and(
        eq(websiteApiKeys.tokenHash, hashToken(token)),
        eq(websiteApiKeys.status, "active"),
      ),
    )
    .limit(1);

  if (!apiKey) {
    return { error: "Invalid website API key.", status: 401 };
  }

  await db
    .update(websiteApiKeys)
    .set({ lastUsedAt: new Date() })
    .where(eq(websiteApiKeys.id, apiKey.id));

  const contact = await upsertContact({
    workspaceId: apiKey.workspaceId,
    email,
    name,
    source: "form",
    tags: tags ?? ["website-api"],
    customFields: fields ?? null,
  });

  await enrollContactInMatchingAutomations({
    workspaceId: apiKey.workspaceId,
    contactId: contact.id,
    triggerType: "webhook",
  });

  return { contact };
}
