"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login } from "./actions";

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(login, null);

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold tracking-[-0.04em] text-white">
          Sign in
        </h1>
        <p className="mt-3 text-sm text-[var(--muted)]">
          Access your workspace, draft better campaigns, and manage email
          operations from one calm control surface.
        </p>
      </div>

      <form action={formAction} className="space-y-6">
        <div>
          <label
            htmlFor="email"
            className="block text-xs font-medium uppercase tracking-[0.22em] text-[var(--muted)]"
          >
            Email
          </label>
          <div className="mt-1">
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="block w-full border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/28 focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-xs font-medium uppercase tracking-[0.22em] text-[var(--muted)]"
          >
            Password
          </label>
          <div className="mt-1">
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="block w-full border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/28 focus:border-[var(--accent)]"
            />
          </div>
        </div>

        {state?.error && (
          <div className="border border-red-500/30 bg-red-500/8 p-3 text-sm font-medium text-red-400">
            {state.error}
          </div>
        )}

        <div>
          <button
            type="submit"
            disabled={isPending}
            className="flex w-full justify-center border border-[var(--accent)] bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[#04121d] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? "Signing in..." : "Sign in"}
          </button>
        </div>
      </form>

      <p className="text-center text-sm text-[var(--muted)]">
        New to Skalvo Mail?{" "}
        <Link
          href="/signup"
          className="text-white transition hover:text-[var(--accent)]"
        >
          Create an account
        </Link>
      </p>

      <p className="text-center text-xs leading-6 text-[var(--muted)]">
        Whop team members sign in through the Whop dashboard experience instead
        of this standalone form.
      </p>
    </div>
  );
}
