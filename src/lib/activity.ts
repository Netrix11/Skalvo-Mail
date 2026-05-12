import { getDb } from "@/db";
import { activityLogs } from "@/db/schema";

export async function logActivity({
  workspaceId,
  actorProfileId,
  action,
  entityType,
  entityId,
  metadata,
}: {
  workspaceId: string;
  actorProfileId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  const db = getDb();

  await db.insert(activityLogs).values({
    workspaceId,
    actorProfileId: actorProfileId ?? null,
    action,
    entityType,
    entityId: entityId ?? null,
    metadata: metadata ?? null,
  });
}
