"use client";

import Link from "next/link";
import { useActionState } from "react";
import { createWorkspace } from "./actions";

type CreateWorkspaceState = Awaited<ReturnType<typeof createWorkspace>> | null;

export function WorkspaceForm({ allowSkip }: { allowSkip: boolean }) {
  const [state, formAction, isPending] = useActionState(
    async (_prevState: CreateWorkspaceState, formData: FormData) => {
      return createWorkspace(formData);
    },
    null,
  );

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold leading-7 text-white sm:text-3xl sm:tracking-tight">
          Create New Workspace
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Set up a new space for a brand, business, or client. Each workspace
          keeps contacts, campaigns, and automations isolated.
        </p>
      </div>

      <form
        action={formAction}
        className="overflow-hidden border border-white/10 bg-[rgba(9,11,14,0.88)] shadow-[0_24px_80px_rgba(0,0,0,0.3)]"
      >
        <div className="space-y-6 p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-6">
            <div className="sm:col-span-3">
              <label
                htmlFor="name"
                className="block text-xs font-medium uppercase tracking-[0.22em] text-[var(--muted)]"
              >
                Workspace Name
              </label>
              <div className="mt-2">
                <input
                  type="text"
                  name="name"
                  id="name"
                  required
                  placeholder="e.g. Northstar Studio"
                  className="block w-full border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/28 focus:border-[var(--accent)]"
                />
              </div>
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="slug"
                className="block text-xs font-medium uppercase tracking-[0.22em] text-[var(--muted)]"
              >
                Workspace URL
              </label>
              <div className="mt-2 flex items-center gap-2 text-[var(--muted)]">
                <span className="text-sm">/</span>
                <input
                  type="text"
                  name="slug"
                  id="slug"
                  required
                  placeholder="northstar-studio"
                  className="block w-full border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/28 focus:border-[var(--accent)]"
                />
              </div>
            </div>

            <div className="mt-2 hidden border-b border-white/10 pb-6 sm:col-span-6 sm:block" />

            <div className="sm:col-span-3">
              <label
                htmlFor="creatorName"
                className="block text-xs font-medium uppercase tracking-[0.22em] text-[var(--muted)]"
              >
                Operator Name
              </label>
              <div className="mt-2">
                <input
                  type="text"
                  name="creatorName"
                  id="creatorName"
                  required
                  placeholder="Sarah Jane"
                  className="block w-full border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/28 focus:border-[var(--accent)]"
                />
              </div>
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="creatorEmail"
                className="block text-xs font-medium uppercase tracking-[0.22em] text-[var(--muted)]"
              >
                Replies go to
              </label>
              <div className="mt-2">
                <input
                  type="email"
                  name="creatorEmail"
                  id="creatorEmail"
                  required
                  placeholder="support@gmail.com"
                  className="block w-full border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/28 focus:border-[var(--accent)]"
                />
              </div>
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="fromName"
                className="block text-xs font-medium uppercase tracking-[0.22em] text-[var(--muted)]"
              >
                From Name (Brand)
              </label>
              <div className="mt-2">
                <input
                  type="text"
                  name="fromName"
                  id="fromName"
                  required
                  placeholder="Northstar Studio"
                  className="block w-full border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/28 focus:border-[var(--accent)]"
                />
              </div>
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="fromEmail"
                className="block text-xs font-medium uppercase tracking-[0.22em] text-[var(--muted)]"
              >
                From Email Address
              </label>
              <div className="mt-2">
                <input
                  type="email"
                  name="fromEmail"
                  id="fromEmail"
                  required
                  placeholder="hello@mail.skalvo.com"
                  className="block w-full border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/28 focus:border-[var(--accent)]"
                />
              </div>
            </div>
          </div>
        </div>

        {state?.error && (
          <div className="border-t border-red-500/20 bg-red-500/10 px-6 py-4 text-sm font-medium text-red-400">
            {state.error}
          </div>
        )}

        <div className="flex items-center justify-end gap-x-4 border-t border-white/10 bg-[rgba(255,255,255,0.02)] px-6 py-4">
          {allowSkip && (
            <Link
              href="/workspaces/skip"
              className="text-sm font-medium text-[var(--muted)] transition hover:text-white"
            >
              Skip for now
            </Link>
          )}
          <button
            type="submit"
            disabled={isPending}
            className="border border-[var(--accent)] bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[#04121d] transition hover:brightness-110 disabled:opacity-50"
          >
            {isPending ? "Creating..." : "Create workspace"}
          </button>
        </div>
      </form>
    </div>
  );
}
