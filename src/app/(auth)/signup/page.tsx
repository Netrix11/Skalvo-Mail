"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signup } from "./actions";

export default function SignupPage() {
  const [state, formAction, isPending] = useActionState(signup, null);

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold tracking-[-0.04em] text-white">
          Create account
        </h1>
        <p className="mt-3 text-sm text-[var(--muted)]">
          Set up your login first, then create the first workspace after you
          enter the app.
        </p>
      </div>

      <form action={formAction} className="space-y-6">
        <div>
          <label
            htmlFor="fullName"
            className="block text-xs font-medium uppercase tracking-[0.22em] text-[var(--muted)]"
          >
            Full name
          </label>
          <div className="mt-1">
            <input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              className="block w-full border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/28 focus:border-[var(--accent)]"
            />
          </div>
        </div>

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
              autoComplete="new-password"
              minLength={8}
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

        {state?.success && (
          <div className="border border-emerald-500/30 bg-emerald-500/8 p-3 text-sm font-medium text-emerald-300">
            {state.success}
          </div>
        )}

        <div>
          <button
            type="submit"
            disabled={isPending}
            className="flex w-full justify-center border border-[var(--accent)] bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[#04121d] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? "Creating account..." : "Create account"}
          </button>
        </div>
      </form>

      <p className="text-center text-sm text-[var(--muted)]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="text-white transition hover:text-[var(--accent)]"
        >
          Sign in
        </Link>
      </p>

      <p className="text-center text-xs leading-6 text-[var(--muted)]">
        Whop team members access the app through Whop rather than creating a
        standalone account here.
      </p>
    </div>
  );
}
