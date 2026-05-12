import { redirect } from "next/navigation";
import { requireAppSession } from "@/lib/app-auth";
import { WorkspaceForm } from "./workspace-form";

export default async function NewWorkspacePage() {
  const session = await requireAppSession();

  if (session.mode === "whop") {
    redirect("/dashboard");
  }

  return <WorkspaceForm allowSkip />;
}
