"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { profiles, workspaceMemberships, workspaces } from "@/db/schema";
import { requireAppSession } from "@/lib/app-auth";

export async function createWorkspace(formData: FormData) {
  const session = await requireAppSession();

  if (session.mode === "whop") {
    redirect("/dashboard");
  }

  const name = formData.get("name") as string;
  const slug = formData.get("slug") as string;
  const creatorName = formData.get("creatorName") as string;
  const creatorEmail = formData.get("creatorEmail") as string;
  const fromName = formData.get("fromName") as string;
  const fromEmail = formData.get("fromEmail") as string;

  try {
    const db = getDb();
    await db
      .insert(profiles)
      .values({
        id: session.profileId,
        authProvider: "standalone",
        supabaseAuthUserId: session.profileId,
        email: session.email ?? creatorEmail,
        fullName: creatorName || session.displayName,
        avatarUrl: session.avatarUrl,
      })
      .onConflictDoUpdate({
        target: profiles.id,
        set: {
          authProvider: "standalone",
          supabaseAuthUserId: session.profileId,
          email: session.email ?? creatorEmail,
          fullName: creatorName || session.displayName,
          avatarUrl: session.avatarUrl,
          updatedAt: new Date(),
        },
      });

    const result = await db
      .insert(workspaces)
      .values({
        name,
        slug,
        type: "standalone",
        creatorName,
        creatorEmail,
        fromName,
        fromEmail,
        operatorProfileId: session.profileId,
        replyToEmails: [creatorEmail],
      })
      .returning();

    await db.insert(workspaceMemberships).values({
      workspaceId: result[0].id,
      userId: session.profileId,
      role: "owner_creator",
    });

    // Redirect to the new workspace settings
    const cookieStore = await cookies();
    cookieStore.set("workspaceId", result[0].id);
    cookieStore.set("workspaceOnboardingSkipped", "0");
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Failed to create workspace.",
    };
  }

  redirect("/dashboard");
}
