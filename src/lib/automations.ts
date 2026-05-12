import { and, desc, eq, isNull, lte, or } from "drizzle-orm";
import { getDb } from "@/db";
import {
  automationEnrollments,
  automationFlows,
  automationRunLogs,
  automationSteps,
  contacts,
} from "@/db/schema";
import { logActivity } from "@/lib/activity";

export async function listAutomationFlows(workspaceId: string) {
  const db = getDb();
  return db
    .select()
    .from(automationFlows)
    .where(eq(automationFlows.workspaceId, workspaceId))
    .orderBy(desc(automationFlows.createdAt));
}

export async function createAutomationFlow({
  workspaceId,
  actorProfileId,
  name,
  triggerType,
}: {
  workspaceId: string;
  actorProfileId: string;
  name: string;
  triggerType: "welcome" | "inactivity" | "tag_added" | "webhook";
}) {
  const db = getDb();
  const [flow] = await db
    .insert(automationFlows)
    .values({
      workspaceId,
      name,
      triggerType,
      triggerConfig: { phase: "one" },
      enabled: true,
    })
    .returning();

  await db.insert(automationSteps).values([
    {
      flowId: flow.id,
      stepOrder: 1,
      actionType: "send_email",
      actionConfig: {
        subject: "Welcome from {{workspace_name}}",
        htmlBody:
          "<p>Hi {{first_name}}, thanks for joining. This is a safe mock automation email.</p>",
      },
    },
    {
      flowId: flow.id,
      stepOrder: 2,
      actionType: "add_tag",
      actionConfig: { tag: "automation-welcomed" },
    },
  ]);

  await logActivity({
    workspaceId,
    actorProfileId,
    action: "automation.created",
    entityType: "automation",
    entityId: flow.id,
  });

  return flow;
}

export async function enrollContactInMatchingAutomations({
  workspaceId,
  contactId,
  triggerType,
}: {
  workspaceId: string;
  contactId: string;
  triggerType: "welcome" | "webhook";
}) {
  const db = getDb();
  const flows = await db
    .select()
    .from(automationFlows)
    .where(
      and(
        eq(automationFlows.workspaceId, workspaceId),
        eq(automationFlows.triggerType, triggerType),
        eq(automationFlows.enabled, true),
      ),
    );

  for (const flow of flows) {
    await db.insert(automationEnrollments).values({
      flowId: flow.id,
      contactId,
      currentStep: 0,
      status: "active",
      nextActionAt: new Date(),
    });
  }
}

export async function processDueAutomations(batchSize = 25) {
  const db = getDb();
  const now = new Date();
  const enrollments = await db
    .select()
    .from(automationEnrollments)
    .where(
      and(
        eq(automationEnrollments.status, "active"),
        or(
          lte(automationEnrollments.nextActionAt, now),
          isNull(automationEnrollments.nextActionAt),
        ),
      ),
    )
    .limit(batchSize);

  let processed = 0;

  for (const enrollment of enrollments) {
    const [step] = await db
      .select()
      .from(automationSteps)
      .where(
        and(
          eq(automationSteps.flowId, enrollment.flowId),
          eq(automationSteps.stepOrder, enrollment.currentStep + 1),
        ),
      )
      .limit(1);

    if (!step) {
      await db
        .update(automationEnrollments)
        .set({ status: "completed", completedAt: now })
        .where(eq(automationEnrollments.id, enrollment.id));
      continue;
    }

    if (step.actionType === "add_tag") {
      const [contact] = await db
        .select()
        .from(contacts)
        .where(eq(contacts.id, enrollment.contactId))
        .limit(1);
      const tag = String((step.actionConfig as { tag?: string }).tag || "");

      if (contact && tag) {
        await db
          .update(contacts)
          .set({ tags: Array.from(new Set([...(contact.tags || []), tag])) })
          .where(eq(contacts.id, contact.id));
      }
    }

    await db.insert(automationRunLogs).values({
      flowId: enrollment.flowId,
      enrollmentId: enrollment.id,
      stepId: step.id,
      status: "processed",
      message: `Processed ${step.actionType} in safe mock mode.`,
    });

    await db
      .update(automationEnrollments)
      .set({
        currentStep: enrollment.currentStep + 1,
        nextActionAt: now,
      })
      .where(eq(automationEnrollments.id, enrollment.id));

    processed += 1;
  }

  return { processed };
}
