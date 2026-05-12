import { redirect } from "next/navigation";
import { Sidebar } from "@/components/sidebar";
import { ToastProvider } from "@/components/ui/toast";
import { getWorkspaceContext } from "@/lib/workspace-context";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const context = await getWorkspaceContext();

  if (
    !context.hasWorkspace &&
    context.session.mode === "standalone" &&
    !context.skippedWorkspaceOnboarding
  ) {
    redirect("/workspaces/new");
  }

  return (
    <ToastProvider>
      <div className="premium-grid flex min-h-screen bg-transparent font-sans text-neutral-300">
        <Sidebar
          workspaces={context.workspaces}
          selectedWorkspaceId={context.activeWorkspace?.id ?? ""}
          viewer={context.session}
          isLimited={context.isLimited}
          pendingInviteCount={context.pendingInviteCount}
        />
        <main className="premium-scrollbar flex-1 overflow-y-auto px-6 py-6 lg:px-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </ToastProvider>
  );
}
