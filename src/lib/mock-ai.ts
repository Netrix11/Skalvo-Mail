import { getDb } from "@/db";
import { mockProviderEvents } from "@/db/schema";

export async function draftWithMockAi({
  workspaceId,
  goal,
  tone,
  audience,
}: {
  workspaceId: string;
  goal: string;
  tone: string;
  audience: string;
}) {
  const subject = `${goal.trim() || "A useful update"} for ${audience.trim() || "your audience"}`;
  const body = [
    `<p>Hi {{first_name}},</p>`,
    `<p>${goal.trim() || "I wanted to share a focused update with you."}</p>`,
    `<p>This draft is written in a ${tone || "clear"} tone and is safe mock AI output for Phase 1.</p>`,
    `<p>Reply if this is useful, and we will send the next step.</p>`,
  ].join("");
  const db = getDb();

  await db.insert(mockProviderEvents).values({
    workspaceId,
    provider: "ai",
    eventType: "mock_draft.generated",
    payload: { goal, tone, audience, subject },
  });

  return {
    subject,
    htmlBody: body,
    notes:
      "Mock Gemini mode: Phase 1 does not use your free Gemini quota. Phase 2 will swap this provider for Google AI Studio.",
  };
}
