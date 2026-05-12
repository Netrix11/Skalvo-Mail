import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { contacts } from "@/db/schema";
import { logActivity } from "@/lib/activity";

export type ContactInput = {
  workspaceId: string;
  email: string;
  name?: string | null;
  source?: "whop_sync" | "csv_import" | "form" | "gumroad" | "manual";
  tags?: string[] | null;
  customFields?: Record<string, unknown> | null;
  actorProfileId?: string | null;
};

export async function upsertContact(input: ContactInput) {
  const db = getDb();
  const normalizedEmail = input.email.trim().toLowerCase();

  const [contact] = await db
    .insert(contacts)
    .values({
      workspaceId: input.workspaceId,
      email: normalizedEmail,
      name: input.name || null,
      source: input.source ?? "manual",
      tags: input.tags ?? [],
      customFields: input.customFields ?? null,
      lastActivityAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [contacts.workspaceId, contacts.email],
      set: {
        name: input.name || null,
        source: input.source ?? "manual",
        tags: input.tags ?? [],
        customFields: input.customFields ?? null,
        lastActivityAt: new Date(),
      },
    })
    .returning();

  await logActivity({
    workspaceId: input.workspaceId,
    actorProfileId: input.actorProfileId,
    action: "contact.upserted",
    entityType: "contact",
    entityId: contact.id,
    metadata: { source: input.source ?? "manual" },
  });

  return contact;
}

export async function listWorkspaceContacts(workspaceId: string) {
  const db = getDb();
  return db
    .select()
    .from(contacts)
    .where(eq(contacts.workspaceId, workspaceId))
    .orderBy(desc(contacts.createdAt));
}

export async function findContactByEmail(workspaceId: string, email: string) {
  const db = getDb();
  const [contact] = await db
    .select()
    .from(contacts)
    .where(
      and(
        eq(contacts.workspaceId, workspaceId),
        eq(contacts.email, email.trim().toLowerCase()),
      ),
    )
    .limit(1);

  return contact ?? null;
}
