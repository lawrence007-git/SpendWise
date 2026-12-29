import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { ThemeToggle } from "@/components/custom/ThemeToggle";
import { Logo } from "@/components/landing/Logo";

export function SignInShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid h-dvh overflow-hidden bg-background lg:grid-cols-[1.1fr_1fr]">
      {/* Brand panel: deep emerald in both themes */}
      <aside className="relative hidden min-h-0 flex-col justify-between overflow-hidden bg-brand-ink p-12 text-brand-ivory lg:flex xl:p-16">
        <Logo />

        {/* The logo's budget ring, large, as the one centerpiece */}
        <svg
          viewBox="0 0 400 400"
          fill="none"
          aria-hidden
          className="pointer-events-none absolute -right-32 top-1/2 size-[34rem] -translate-y-1/2"
        >
          <circle
            cx="200"
            cy="200"
            r="180"
            stroke="currentColor"
            opacity="0.1"
          />
          <circle
            cx="200"
            cy="200"
            r="140"
            stroke="currentColor"
            opacity="0.07"
          />
          <circle
            cx="200"
            cy="200"
            r="180"
            className="stroke-gold motion-safe:animate-ring-draw"
            strokeWidth="3"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray="74 100"
          />
        </svg>

        <div className="relative max-w-md">
          <h2 className="font-serif text-balance text-5xl leading-[1.08] xl:text-6xl">
            Know where every peso goes.
          </h2>
          <div className="mt-8 h-px w-16 bg-gold" />
          <p className="mt-6 text-base leading-relaxed text-brand-ivory/70">
            Your income, expenses and budgets, together in one quiet place.
          </p>
        </div>

        <p className="relative text-xs text-brand-ivory/50">
          Manual entry. No bank linking.
        </p>
      </aside>

      <div className="flex min-h-0 flex-col overflow-y-auto px-6 sm:px-10">
        <header className="flex h-16 shrink-0 items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back to home
          </Link>
          <ThemeToggle />
        </header>
        <main className="m-auto w-full max-w-sm py-8 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 duration-500 ease-out">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
