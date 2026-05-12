import { listCampaigns } from "@/lib/campaigns";
import { canCreateCampaign, canEditCampaign } from "@/lib/permissions";
import { requireWorkspaceContext } from "@/lib/workspace-context";
import {
  createCampaignAction,
  deleteCampaignAction,
  sendCampaignAction,
} from "./actions";

const categories = [
  "intro",
  "follow_up",
  "outro",
  "promotion",
  "announcement",
  "welcome",
  "newsletter",
  "custom",
];

export default async function CampaignsPage() {
  const context = await requireWorkspaceContext();
  const campaigns = await listCampaigns(context.activeWorkspace.id);

  return (
    <div className="space-y-8">
      <section className="border border-white/10 bg-[var(--panel)] p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[var(--muted)]">
          Campaigns
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-white">
          Draft, schedule, and mock-send campaigns.
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--muted-strong)]">
          Phase 1 stores real campaign records and uses safe mock delivery. No
          Resend credits are used.
        </p>
      </section>

      {canCreateCampaign(context.role) ? (
        <form
          action={createCampaignAction}
          className="grid gap-4 border border-white/10 p-5"
        >
          <div className="grid gap-3 md:grid-cols-3">
            <input
              name="name"
              required
              placeholder="Campaign name"
              className="border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
            />
            <select
              name="category"
              className="border border-white/10 bg-black px-4 py-3 text-sm text-white outline-none"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category.replace("_", " ")}
                </option>
              ))}
            </select>
            <input
              name="replyTo"
              placeholder="Optional reply-to"
              className="border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
            />
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <input
              name="subject"
              placeholder="Subject, or leave blank for mock AI"
              className="border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
            />
            <input
              name="aiGoal"
              placeholder="AI drafting goal"
              className="border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
            />
            <input
              name="audience"
              placeholder="Audience"
              className="border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
            />
          </div>
          <textarea
            name="htmlBody"
            rows={6}
            placeholder="<p>Email body, or leave blank with AI goal.</p>"
            className="border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
          />
          <button
            type="submit"
            className="w-fit border border-[var(--accent)] bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[#04121d]"
          >
            Create campaign
          </button>
        </form>
      ) : (
        <div className="border border-white/10 p-5 text-sm text-[var(--muted)]">
          Admins can edit, schedule, and send owner-created campaigns, but they
          cannot create new campaigns.
        </div>
      )}

      <section className="grid gap-4">
        {campaigns.length === 0 ? (
          <div className="border border-dashed border-white/10 p-6 text-sm text-[var(--muted)]">
            No campaigns yet.
          </div>
        ) : (
          campaigns.map((campaign) => (
            <article key={campaign.id} className="border border-white/10 p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                    {campaign.category} · {campaign.status}
                  </p>
                  <h2 className="mt-2 text-xl font-semibold text-white">
                    {campaign.name}
                  </h2>
                  <p className="mt-2 text-sm text-[var(--muted-strong)]">
                    {campaign.subject}
                  </p>
                  <p className="mt-3 text-xs text-[var(--muted)]">
                    Recipients: {campaign.totalRecipients} · Delivered:{" "}
                    {campaign.totalDelivered}
                  </p>
                </div>
                <div className="flex gap-2">
                  {canEditCampaign(context.role) && (
                    <form action={sendCampaignAction}>
                      <input
                        type="hidden"
                        name="campaignId"
                        value={campaign.id}
                      />
                      <button
                        type="submit"
                        className="border border-[var(--accent)] px-3 py-2 text-sm text-white"
                      >
                        Mock send
                      </button>
                    </form>
                  )}
                  <form action={deleteCampaignAction}>
                    <input
                      type="hidden"
                      name="campaignId"
                      value={campaign.id}
                    />
                    <button
                      type="submit"
                      className="border border-red-500/30 px-3 py-2 text-sm text-red-300"
                    >
                      Delete
                    </button>
                  </form>
                </div>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
