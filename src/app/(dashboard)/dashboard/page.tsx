import { and, desc, eq } from "drizzle-orm";
import {
  Activity,
  AlertTriangle,
  Gauge,
  type LucideIcon,
  MailCheck,
  PlugZap,
} from "lucide-react";
import Link from "next/link";
import { type ChartDatum, MiniBarChart } from "@/components/ui/chart";
import { EmptyState } from "@/components/ui/empty-state";
import {
  PremiumShell,
  SectionHeader,
  StatCard,
  StatusPill,
  Surface,
} from "@/components/ui/surface";
import { getDb } from "@/db";
import { automationFlows, campaigns, contacts, sendLogs } from "@/db/schema";
import { getWorkspaceContext } from "@/lib/workspace-context";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  const params = await searchParams;
  const context = await getWorkspaceContext();
  const hasWorkspace = context.hasWorkspace;
  const workspaceName = context.activeWorkspace?.name ?? "No workspace";
  const db = getDb();

  const metrics = {
    contacts: 0,
    totalCampaigns: 0,
    manualCampaigns: 0,
    activeAutomations: 0,
    failedCampaigns: 0,
    sent: 0,
    delivered: 0,
    failed: 0,
    chart: buildEmptyWeekChart(),
    availableWeeks: 1,
    selectedWeek: 1,
    errors: [] as (typeof sendLogs.$inferSelect)[],
  };

  if (context.activeWorkspace) {
    const [
      workspaceContacts,
      workspaceCampaigns,
      workspaceAutomations,
      workspaceSendLogs,
      recentErrors,
    ] = await Promise.all([
      db
        .select()
        .from(contacts)
        .where(eq(contacts.workspaceId, context.activeWorkspace.id)),
      db
        .select()
        .from(campaigns)
        .where(eq(campaigns.workspaceId, context.activeWorkspace.id)),
      db
        .select()
        .from(automationFlows)
        .where(eq(automationFlows.workspaceId, context.activeWorkspace.id)),
      db
        .select()
        .from(sendLogs)
        .where(eq(sendLogs.workspaceId, context.activeWorkspace.id)),
      db
        .select()
        .from(sendLogs)
        .where(
          and(
            eq(sendLogs.workspaceId, context.activeWorkspace.id),
            eq(sendLogs.status, "failed"),
          ),
        )
        .orderBy(desc(sendLogs.createdAt))
        .limit(5),
    ]);

    metrics.contacts = workspaceContacts.length;
    metrics.totalCampaigns = workspaceCampaigns.length;
    metrics.manualCampaigns = workspaceCampaigns.filter(
      (campaign) => campaign.sendMode === "manual",
    ).length;
    metrics.activeAutomations = workspaceAutomations.filter(
      (automation) => automation.enabled,
    ).length;
    metrics.failedCampaigns = workspaceCampaigns.filter(
      (campaign) => campaign.status === "failed",
    ).length;
    metrics.sent = workspaceSendLogs.filter(
      (log) => log.status === "sent",
    ).length;
    metrics.delivered = workspaceSendLogs.filter(
      (log) => log.status === "delivered",
    ).length;
    metrics.failed = workspaceSendLogs.filter(
      (log) => log.status === "failed",
    ).length;
    const weekState = buildSendChart(
      workspaceSendLogs,
      context.activeWorkspace.createdAt,
      params.week,
    );
    metrics.chart = weekState.data;
    metrics.availableWeeks = weekState.availableWeeks;
    metrics.selectedWeek = weekState.selectedWeek;
    metrics.errors = recentErrors;
  }

  const totalResolvedSends = metrics.delivered + metrics.failed;
  const successRate = totalResolvedSends
    ? Math.round((metrics.delivered / totalResolvedSends) * 100)
    : 0;
  const failRate = totalResolvedSends ? 100 - successRate : 0;

  return (
    <PremiumShell>
      <SectionHeader
        eyebrow="Dashboard"
        title={
          hasWorkspace
            ? `${workspaceName} command center.`
            : "Workspace not created yet."
        }
        description={
          hasWorkspace
            ? "Live workspace health, sending readiness, campaign activity, and recent delivery problems."
            : context.session.mode === "whop"
              ? "Whop workspace resolution is still being hardened. Standalone rebuild work is the active track right now."
              : "You can browse this dashboard, but creating contacts, campaigns, templates, automations, and audiences requires a workspace."
        }
        actions={
          !hasWorkspace && context.session.mode === "standalone" ? (
            <>
              <Link
                href="/workspaces/new"
                className="inline-flex items-center justify-center border border-[rgba(14,165,233,0.65)] bg-[linear-gradient(135deg,#38bdf8,#0ea5e9)] px-4 py-3 text-sm font-semibold text-[#02131f] shadow-[0_16px_50px_rgba(14,165,233,0.22)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_70px_rgba(14,165,233,0.34)] active:translate-y-0"
              >
                Create workspace
              </Link>
              <Link
                href="/settings"
                className="inline-flex items-center justify-center border border-white/15 bg-white/[0.025] px-4 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:border-[rgba(14,165,233,0.45)] hover:bg-[rgba(14,165,233,0.06)] active:translate-y-0"
              >
                Check invites
              </Link>
            </>
          ) : null
        }
      />

      {!hasWorkspace ? (
        <Surface className="p-6" tone="strong">
          <EmptyState
            icon={Gauge}
            title="Browse-only mode is active"
            description="The side navigation will now explain locked areas with a toast. Create a workspace when you want to unlock real records and sending workflows."
            action={
              context.session.mode === "standalone" ? (
                <div className="flex flex-wrap justify-center gap-2">
                  <Link
                    href="/workspaces/new"
                    className="inline-flex items-center justify-center border border-[rgba(14,165,233,0.65)] bg-[linear-gradient(135deg,#38bdf8,#0ea5e9)] px-4 py-3 text-sm font-semibold text-[#02131f] shadow-[0_16px_50px_rgba(14,165,233,0.22)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_70px_rgba(14,165,233,0.34)] active:translate-y-0"
                  >
                    Create workspace
                  </Link>
                  <Link
                    href="/settings"
                    className="inline-flex items-center justify-center border border-white/15 bg-white/[0.025] px-4 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:border-[rgba(14,165,233,0.45)] hover:bg-[rgba(14,165,233,0.06)] active:translate-y-0"
                  >
                    Check invites
                  </Link>
                </div>
              ) : undefined
            }
          />
        </Surface>
      ) : (
        <>
          <Surface className="p-6" tone="strong">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold tracking-[-0.04em] text-white">
                  Workspace health
                </h2>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Provider status is still mocked until the Resend connection
                  run.
                </p>
              </div>
              <StatusPill tone={metrics.failed ? "danger" : "warning"}>
                {metrics.failed ? "Needs attention" : "Setup required"}
              </StatusPill>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <HealthItem
                icon={PlugZap}
                label="Resend"
                value="Not connected"
                tone="warning"
                detail="Live sending is intentionally disabled in this run."
              />
              <HealthItem
                icon={MailCheck}
                label="Sender"
                value={context.activeWorkspace?.fromEmail || "Missing"}
                tone={context.activeWorkspace?.fromEmail ? "success" : "danger"}
                detail="Workspace sender identity."
              />
              <HealthItem
                icon={Activity}
                label="Reply-to"
                value={
                  context.activeWorkspace?.replyToEmails?.length
                    ? "Configured"
                    : "Missing"
                }
                tone={
                  context.activeWorkspace?.replyToEmails?.length
                    ? "success"
                    : "warning"
                }
                detail={
                  context.activeWorkspace?.replyToEmails?.join(", ") ||
                  context.activeWorkspace?.creatorEmail ||
                  "No reply mailbox found"
                }
              />
              <HealthItem
                icon={AlertTriangle}
                label="Sending health"
                value={metrics.failed ? "Failing logs" : "Mock-safe"}
                tone={metrics.failed ? "danger" : "success"}
                detail="No real email credits are used in Phase 1."
              />
            </div>
          </Surface>

          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Active automations"
              value={metrics.activeAutomations}
              detail="Enabled flows only"
              tone="accent"
            />
            <StatCard
              label="Manual campaigns"
              value={metrics.manualCampaigns}
              detail={`${metrics.totalCampaigns} total campaigns`}
            />
            <StatCard
              label="Campaign issues"
              value={metrics.failedCampaigns + metrics.failed}
              detail="Failed campaigns plus failed send logs"
              tone={
                metrics.failedCampaigns + metrics.failed ? "danger" : "success"
              }
            />
            <StatCard
              label="Contacts"
              value={metrics.contacts}
              detail="Available recipients in this workspace"
            />
          </section>

          <section className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
            <Surface className="p-6">
              <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  <h2 className="text-xl font-semibold tracking-[-0.04em] text-white">
                    Sent messages by day
                  </h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Last 28 days.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <WeekSelector
                    availableWeeks={metrics.availableWeeks}
                    selectedWeek={metrics.selectedWeek}
                  />
                  <StatusPill tone="success">{successRate}% success</StatusPill>
                  <StatusPill tone={failRate ? "danger" : "neutral"}>
                    {failRate}% failed
                  </StatusPill>
                </div>
              </div>
              <MiniBarChart data={metrics.chart} />
            </Surface>

            <Surface className="p-6">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-semibold tracking-[-0.04em] text-white">
                  Recent send problems
                </h2>
                <StatusPill tone={metrics.errors.length ? "danger" : "success"}>
                  {metrics.errors.length ? "Open" : "Clear"}
                </StatusPill>
              </div>
              {metrics.errors.length ? (
                <div className="space-y-3">
                  {metrics.errors.map((error) => (
                    <article
                      key={error.id}
                      className="border border-red-500/20 bg-red-500/10 p-4"
                    >
                      <p className="text-sm font-semibold text-white">
                        {error.recipientEmail}
                      </p>
                      <p className="mt-1 text-xs text-red-100/75">
                        {readableDate(error.createdAt)}
                      </p>
                    </article>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={MailCheck}
                  title="No delivery problems yet"
                  description="Failed sends, provider errors, missing setup, and automation issues will land here when they exist."
                />
              )}
            </Surface>
          </section>
        </>
      )}
    </PremiumShell>
  );
}

function WeekSelector({
  availableWeeks,
  selectedWeek,
}: {
  availableWeeks: number;
  selectedWeek: number;
}) {
  return (
    <div className="flex border border-white/10 bg-black/20 p-1">
      {[1, 2, 3, 4].map((week) => {
        const isAvailable = week <= availableWeeks;
        const isActive = week === selectedWeek;
        const className = `px-2.5 py-1 text-xs font-semibold transition ${
          isActive
            ? "bg-[rgba(14,165,233,0.16)] text-sky-100"
            : isAvailable
              ? "text-[var(--muted)] hover:bg-white/[0.04] hover:text-white"
              : "cursor-not-allowed text-white/20"
        }`;

        if (!isAvailable) {
          return (
            <span key={week} className={className}>
              W{week}
            </span>
          );
        }

        return (
          <Link
            key={week}
            href={`/dashboard?week=${week}`}
            className={className}
          >
            W{week}
          </Link>
        );
      })}
    </div>
  );
}

function HealthItem({
  icon: Icon,
  label,
  value,
  detail,
  tone,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  detail: string;
  tone: "success" | "warning" | "danger";
}) {
  return (
    <article className="border border-white/10 bg-white/[0.025] p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex h-10 w-10 items-center justify-center border border-white/10 bg-black/20 text-[var(--accent)]">
          <Icon className="h-5 w-5" />
        </div>
        <StatusPill tone={tone}>{value}</StatusPill>
      </div>
      <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
        {label}
      </p>
      <p className="mt-2 text-sm leading-6 text-[var(--muted-strong)]">
        {detail}
      </p>
    </article>
  );
}

function buildEmptyWeekChart(): ChartDatum[] {
  return Array.from({ length: 7 }, () => ({
    label: "",
    value: 0,
    isPlaceholder: true,
  }));
}

function buildSendChart(
  logs: (typeof sendLogs.$inferSelect)[],
  createdAt: Date,
  requestedWeek?: string,
): {
  data: ChartDatum[];
  availableWeeks: number;
  selectedWeek: number;
} {
  const today = startOfDay(new Date());
  const workspaceStart = startOfDay(createdAt);
  const firstWeekStart = startOfWeek(workspaceStart);
  const availableWeeks = Math.min(
    4,
    Math.max(1, Math.floor(dayDifference(firstWeekStart, today) / 7) + 1),
  );
  const requested = Number(requestedWeek);
  const selectedWeek =
    Number.isInteger(requested) && requested >= 1 && requested <= availableWeeks
      ? requested
      : availableWeeks;
  const weekStart = addDays(firstWeekStart, (selectedWeek - 1) * 7);
  const counts = new Map<string, number>();

  for (const log of logs) {
    if (["sent", "delivered", "clicked"].includes(log.status)) {
      const key = startOfDay(log.createdAt).toDateString();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }

  const visibleDays = Array.from({ length: 7 }, (_, index) =>
    addDays(weekStart, index),
  )
    .filter((date) => date <= today)
    .map((date) => ({
      label: weekdayLabel(date),
      tooltipLabel: relativeDayLabel(date, today),
      value: counts.get(date.toDateString()) ?? 0,
    }));
  const data: ChartDatum[] = [
    ...Array.from({ length: 7 - visibleDays.length }, () => ({
      label: "",
      value: 0,
      isPlaceholder: true,
    })),
    ...visibleDays,
  ];

  return { data, availableWeeks, selectedWeek };
}

function startOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function startOfWeek(date: Date) {
  const next = startOfDay(date);
  const day = next.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  next.setDate(next.getDate() + mondayOffset);
  return next;
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function dayDifference(start: Date, end: Date) {
  return Math.floor((end.getTime() - start.getTime()) / 86_400_000);
}

function weekdayLabel(date: Date) {
  return date.toLocaleDateString("en-US", { weekday: "short" });
}

function relativeDayLabel(date: Date, today: Date) {
  const diff = dayDifference(date, today);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";

  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function readableDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
