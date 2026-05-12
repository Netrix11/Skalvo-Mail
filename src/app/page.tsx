import Link from "next/link";
import { BrandWordmark } from "@/components/brand-wordmark";
import { ScrambleText } from "@/components/scramble-text";
import { SnapRevealGroup, SnapRevealItem } from "@/components/snap-reveal";

const featureRows = [
  [
    "Campaign drafting",
    "Draft and refine email campaigns with AI assistance, controlled tone, and reusable content structure.",
  ],
  [
    "Audience structure",
    "Organize contacts, lists, segments, and connected audience sources without operational sprawl.",
  ],
  [
    "Automation logic",
    "Build lifecycle messaging, follow-up sequences, and event-based flows from one controlled surface.",
  ],
  [
    "Performance tracking",
    "Follow clicks, unsubscribes, and message outcomes through reporting tied to the campaign itself.",
  ],
];

const workflow = [
  "Bring contacts in through forms, imports, or connected sources.",
  "Organize audiences into lists, segments, and targeting rules.",
  "Generate or refine a campaign draft with AI assistance.",
  "Send, schedule, and automate communication from one system.",
];

export default function MarketingHomePage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#040506] text-white">
      <div className="relative z-10">
        <header className="border-b border-white/10 bg-[rgba(5,7,10,0.84)] backdrop-blur-xl">
          <div className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-8 px-8 py-5">
            <div className="justify-self-start">
              <Link href="/" className="inline-flex items-center">
                <BrandWordmark size="md" animate />
              </Link>
            </div>

            <nav className="hidden justify-self-center md:flex md:items-center md:gap-8">
              <a
                href="#product"
                className="text-sm text-[var(--muted)] transition hover:text-white"
              >
                Product
              </a>
              <a
                href="#workflow"
                className="text-sm text-[var(--muted)] transition hover:text-white"
              >
                Workflow
              </a>
              <a
                href="#ai"
                className="text-sm text-[var(--muted)] transition hover:text-white"
              >
                AI drafting
              </a>
            </nav>

            <div className="flex items-center gap-4 justify-self-end">
              <Link
                href="/login"
                className="text-sm font-medium text-[var(--muted)] transition hover:text-white"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="border border-white/10 px-4 py-2 text-sm font-medium transition hover:border-white/20 hover:text-white"
              >
                Get started
              </Link>
            </div>
          </div>
        </header>

        <section className="relative isolate mx-auto grid min-h-[calc(100vh-5.5rem)] w-full max-w-[1600px] items-center gap-16 px-8 py-18 before:absolute before:inset-y-0 before:left-1/2 before:-z-10 before:w-screen before:-translate-x-1/2 before:bg-[rgba(6,8,11,0.76)] before:content-[''] lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div className="max-w-4xl">
            <p className="text-xs font-medium uppercase tracking-[0.34em] text-[var(--muted)]">
              Premium email operations
            </p>
            <h1 className="mt-8 text-5xl font-semibold leading-[0.95] tracking-[-0.08em] text-white sm:text-6xl lg:text-[5.6rem]">
              <ScrambleText text="A premium operating system for modern email marketing." />
            </h1>
            <p className="mt-8 max-w-2xl text-lg leading-8 text-[var(--muted-strong)]">
              Skalvo Mail is for businesses that need serious campaign control,
              AI-assisted drafting, reliable automation, and a cleaner way to
              operate email at scale.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href="/signup"
                className="border border-[#0ea5e9] bg-[#0ea5e9] px-6 py-3 text-sm font-semibold text-[#03111d] transition hover:brightness-110"
              >
                Create campaign
              </Link>
              <a
                href="#product"
                className="border border-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:border-white/20"
              >
                Explore structure
              </a>
            </div>
          </div>

          <div className="border border-white/10 bg-[rgba(9,11,14,0.88)] p-5 shadow-[0_28px_90px_rgba(0,0,0,0.32)]">
            <div className="grid gap-4 border border-white/10 p-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">
                    Product surface
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-[-0.05em] text-white">
                    Controlled structure
                  </h2>
                </div>
              </div>

              <SnapRevealGroup trigger="load" className="grid gap-3">
                <SnapRevealItem direction="left" delayMs={180}>
                  <div className="grid gap-2 border border-white/10 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                      Audience layer
                    </p>
                    <div className="h-3 w-28 bg-white/10" />
                    <div className="h-3 w-40 bg-white/10" />
                    <div className="h-3 w-32 bg-white/10" />
                  </div>
                </SnapRevealItem>

                <SnapRevealItem direction="right" delayMs={280}>
                  <div className="grid gap-2 border border-white/10 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                      Drafting layer
                    </p>
                    <div className="h-3 w-20 bg-white/10" />
                    <div className="h-3 w-full bg-white/10" />
                    <div className="h-3 w-[84%] bg-white/10" />
                  </div>
                </SnapRevealItem>

                <SnapRevealItem direction="left" delayMs={380}>
                  <div className="grid gap-2 border border-white/10 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                      Automation layer
                    </p>
                    <div className="flex items-center gap-2">
                      <div className="h-10 w-24 border border-white/10" />
                      <div className="h-px flex-1 bg-white/10" />
                      <div className="h-10 w-24 border border-white/10" />
                      <div className="h-px flex-1 bg-white/10" />
                      <div className="h-10 w-24 border border-white/10" />
                    </div>
                  </div>
                </SnapRevealItem>
              </SnapRevealGroup>
            </div>
          </div>
        </section>

        <section
          id="product"
          className="relative isolate mx-auto grid w-full max-w-[1600px] gap-12 border-t border-white/10 px-8 py-20 before:absolute before:inset-y-0 before:left-1/2 before:-z-10 before:w-screen before:-translate-x-1/2 before:bg-[rgba(8,10,13,0.8)] before:content-[''] lg:grid-cols-[0.7fr_1.3fr]"
        >
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.34em] text-[var(--muted)]">
              Product
            </p>
            <h2 className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-white">
              <ScrambleText text="Core surfaces, stripped back to what matters." />
            </h2>
          </div>

          <SnapRevealGroup
            threshold={0.72}
            className="divide-y divide-white/10 border border-white/10"
          >
            {featureRows.map(([title, description], index) => (
              <SnapRevealItem
                key={title}
                direction={index % 2 === 0 ? "left" : "right"}
                delayMs={index * 80}
                className="grid gap-4 px-6 py-6 md:grid-cols-[0.42fr_0.58fr]"
              >
                <h3 className="text-lg font-semibold tracking-[-0.04em] text-white">
                  <ScrambleText text={title} />
                </h3>
                <p className="text-base leading-7 text-[var(--muted-strong)]">
                  {description}
                </p>
              </SnapRevealItem>
            ))}
          </SnapRevealGroup>
        </section>

        <section
          id="ai"
          className="relative isolate mx-auto grid w-full max-w-[1600px] gap-10 border-t border-white/10 px-8 py-20 before:absolute before:inset-y-0 before:left-1/2 before:-z-10 before:w-screen before:-translate-x-1/2 before:bg-[rgba(7,9,12,0.78)] before:content-[''] lg:grid-cols-[0.8fr_1.2fr]"
        >
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.34em] text-[var(--muted)]">
              AI drafting
            </p>
            <h2 className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-white">
              <ScrambleText text="AI that accelerates the draft, not the decision." />
            </h2>
          </div>

          <SnapRevealGroup
            threshold={0.7}
            className="grid gap-5 md:grid-cols-3"
          >
            <SnapRevealItem direction="up">
              <div className="border border-white/10 p-5">
                <h3 className="text-sm font-semibold text-white">
                  <ScrambleText text="First drafts" />
                </h3>
                <p className="mt-3 text-sm leading-7 text-[var(--muted-strong)]">
                  Generate a structured starting point for campaigns, welcome
                  flows, and lifecycle messaging.
                </p>
              </div>
            </SnapRevealItem>

            <SnapRevealItem direction="down" delayMs={80}>
              <div className="border border-white/10 p-5">
                <h3 className="text-sm font-semibold text-white">
                  <ScrambleText text="Refinement" />
                </h3>
                <p className="mt-3 text-sm leading-7 text-[var(--muted-strong)]">
                  Rewrite for tone, improve subject lines, shorten copy, or
                  sharpen a CTA without leaving the editor.
                </p>
              </div>
            </SnapRevealItem>

            <SnapRevealItem direction="up" delayMs={160}>
              <div className="border border-white/10 p-5">
                <h3 className="text-sm font-semibold text-white">
                  <ScrambleText text="Control" />
                </h3>
                <p className="mt-3 text-sm leading-7 text-[var(--muted-strong)]">
                  Nothing is sent automatically. Every AI output stays editable
                  and reviewable before execution.
                </p>
              </div>
            </SnapRevealItem>
          </SnapRevealGroup>
        </section>

        <section
          id="workflow"
          className="relative isolate mx-auto grid w-full max-w-[1600px] gap-12 border-t border-white/10 px-8 py-20 before:absolute before:inset-y-0 before:left-1/2 before:-z-10 before:w-screen before:-translate-x-1/2 before:bg-[rgba(6,8,11,0.82)] before:content-[''] lg:grid-cols-[0.74fr_1.26fr]"
        >
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.34em] text-[var(--muted)]">
              Workflow
            </p>
            <h2 className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-white">
              <ScrambleText text="From first contact to sent campaign, without visual noise." />
            </h2>
          </div>

          <SnapRevealGroup
            threshold={0.72}
            className="space-y-0 border border-white/10"
          >
            {workflow.map((step, index) => (
              <SnapRevealItem
                key={step}
                direction={index % 2 === 0 ? "left" : "right"}
                delayMs={index * 80}
                className="grid gap-4 border-b border-white/10 px-6 py-5 last:border-b-0 md:grid-cols-[84px_1fr]"
              >
                <p className="text-sm font-medium uppercase tracking-[0.22em] text-[var(--muted)]">
                  0{index + 1}
                </p>
                <p className="text-base leading-7 text-[var(--muted-strong)]">
                  {step}
                </p>
              </SnapRevealItem>
            ))}
          </SnapRevealGroup>
        </section>

        <footer className="relative z-10 border-t border-white/5 bg-black py-12">
          <div className="flex w-full flex-col items-center justify-between gap-6 px-6 md:flex-row md:px-12">
            <div className="inline-block">
              <span className="font-display text-xl font-bold tracking-tight opacity-60 grayscale transition-all duration-300 hover:opacity-100 hover:grayscale-0">
                Skalvo<span className="text-[#0ea5e9] text-[1.1em]">.</span>
              </span>
            </div>
            <span className="text-center text-sm leading-relaxed text-gray-500">
              Skalvo, An Influencer Growth Marketing Agency.
              <br />
              {"© 2026 Skalvo. All rights reserved."}
            </span>
            <div className="flex gap-8 text-sm text-gray-500">
              <a
                href="mailto:team@skalvo.com"
                className="transition hover:text-white"
              >
                Contact
              </a>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
