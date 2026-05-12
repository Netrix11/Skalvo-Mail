"use client";

import {
  BarChart,
  CircleUserRound,
  FileText,
  LayoutDashboard,
  LogOut,
  Mail,
  Settings,
  Users,
  UsersRound,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useToast } from "@/components/ui/toast";
import type { AppSession } from "@/lib/app-auth";
import { cn } from "@/lib/cn";
import { createClient } from "@/lib/supabase/client";
import { BrandWordmark } from "./brand-wordmark";
import { ProfileAvatar } from "./profile-avatar";
import { WorkspaceSwitcher } from "./workspace-switcher";

export type Workspace = {
  id: string;
  name: string;
  slug: string;
};

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Contacts", href: "/contacts", icon: Users },
  { name: "Audiences", href: "/audiences", icon: UsersRound },
  { name: "Campaigns", href: "/campaigns", icon: Mail },
  { name: "Templates", href: "/templates", icon: FileText },
  { name: "Automations", href: "/automations", icon: Zap },
  { name: "Analytics", href: "/analytics", icon: BarChart },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar({
  workspaces,
  selectedWorkspaceId,
  viewer,
  isLimited,
  pendingInviteCount = 0,
}: {
  workspaces: Workspace[];
  selectedWorkspaceId: string;
  viewer: AppSession;
  isLimited?: boolean;
  pendingInviteCount?: number;
}) {
  const pathname = usePathname();
  const { push } = useToast();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  return (
    <div className="flex min-h-screen w-72 flex-col border-r border-white/10 bg-[rgba(6,8,10,0.96)] shadow-[20px_0_80px_rgba(0,0,0,0.2)]">
      <div className="border-b border-white/10 px-5 py-5">
        <Link href="/" className="mb-5 inline-flex items-center">
          <BrandWordmark size="sm" />
        </Link>
        {workspaces.length > 0 ? (
          <WorkspaceSwitcher
            workspaces={workspaces}
            selectedId={selectedWorkspaceId}
          />
        ) : (
          <Link
            href="/workspaces/new"
            className="block border border-dashed border-[rgba(14,165,233,0.32)] bg-[rgba(14,165,233,0.08)] px-3 py-3 text-sm font-medium text-white transition hover:border-[rgba(14,165,233,0.55)] hover:bg-[rgba(14,165,233,0.12)]"
          >
            Create a workspace
            <span className="mt-1 block text-xs font-normal text-[var(--muted)]">
              Required before sending campaigns.
            </span>
          </Link>
        )}
      </div>

      <nav className="flex-1 space-y-1 px-4 py-5">
        {navigation.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));
          const isBlocked = Boolean(
            isLimited && !["Dashboard", "Settings"].includes(item.name),
          );
          const navClass = cn(
            "flex w-full items-center gap-3 border px-3 py-3 text-left text-sm font-medium transition-all duration-200",
            "relative",
            "hover:-translate-y-0.5 active:translate-y-0",
            isActive
              ? "border-[rgba(14,165,233,0.28)] bg-[rgba(14,165,233,0.08)] text-white shadow-[0_12px_35px_rgba(14,165,233,0.08)]"
              : "border-transparent text-[var(--muted)] hover:border-white/10 hover:bg-white/[0.025] hover:text-white",
            isBlocked && "opacity-70",
          );

          if (isBlocked) {
            return (
              <button
                key={item.name}
                type="button"
                onClick={() =>
                  push({
                    title: "Workspace required",
                    body: `${item.name} unlocks after you create a workspace. For now, this account is in browse-only mode.`,
                    tone: "warning",
                  })
                }
                className={navClass}
              >
                <item.icon className="h-5 w-5 text-white/38" />
                {item.name}
                {item.name === "Settings" && pendingInviteCount > 0 ? (
                  <span className="absolute right-2 top-2 flex h-5 min-w-5 items-center justify-center rounded-full border border-[rgba(14,165,233,0.55)] bg-[rgba(14,165,233,0.22)] px-1 text-[10px] font-bold text-sky-100 shadow-[0_0_20px_rgba(14,165,233,0.22)]">
                    {pendingInviteCount}
                  </span>
                ) : null}
              </button>
            );
          }

          return (
            <Link key={item.name} href={item.href} className={navClass}>
              <item.icon
                className={cn(
                  "h-5 w-5",
                  isActive ? "text-[var(--accent)]" : "text-white/38",
                )}
              />
              {item.name}
              {item.name === "Settings" && pendingInviteCount > 0 ? (
                <span className="absolute right-2 top-2 flex h-5 min-w-5 items-center justify-center rounded-full border border-[rgba(14,165,233,0.55)] bg-[rgba(14,165,233,0.22)] px-1 text-[10px] font-bold text-sky-100 shadow-[0_0_20px_rgba(14,165,233,0.22)]">
                  {pendingInviteCount}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-white/10 px-4 py-5">
        <Link
          href="/account"
          className={cn(
            "flex items-center gap-3 border px-3 py-3 text-sm font-medium transition-all hover:-translate-y-0.5 active:translate-y-0",
            pathname.startsWith("/account")
              ? "border-[rgba(14,165,233,0.28)] bg-[rgba(14,165,233,0.08)] text-white"
              : "border-transparent text-[var(--muted)] hover:border-white/10 hover:bg-white/[0.025] hover:text-white",
          )}
        >
          <ProfileAvatar
            name={viewer.displayName}
            fallback={viewer.avatarFallback}
            imageUrl={viewer.avatarUrl}
            size="sm"
          />
          <div className="min-w-0 text-left">
            <p className="truncate text-sm font-medium text-white">
              {viewer.displayName}
            </p>
            <p className="truncate text-xs text-[var(--muted)]">
              {viewer.mode === "whop"
                ? "Whop account"
                : viewer.email || "Account"}
            </p>
          </div>
          <CircleUserRound
            className={`ml-auto h-5 w-5 ${pathname.startsWith("/account") ? "text-[var(--accent)]" : "text-white/38"}`}
          />
        </Link>
        {viewer.mode === "standalone" ? (
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 border border-transparent px-3 py-3 text-sm font-medium text-[var(--muted)] transition-all hover:-translate-y-0.5 hover:border-white/10 hover:bg-white/[0.025] hover:text-white active:translate-y-0"
          >
            <LogOut className="h-5 w-5 text-white/38" />
            Sign out
          </button>
        ) : (
          <div className="border border-transparent px-3 py-3 text-sm text-[var(--muted)]">
            Authenticated through Whop
          </div>
        )}
      </div>
    </div>
  );
}
