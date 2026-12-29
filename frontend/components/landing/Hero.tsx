import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section
      id="top"
      className="relative -mt-[4.25rem] overflow-hidden pt-[4.25rem]"
    >
      <div
        className="landing-sky pointer-events-none absolute inset-0"
        aria-hidden
      />
      <div className="relative mx-auto grid min-h-[calc(100svh-4.25rem)] max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2">
        <div>
          <h1 className="text-balance text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            Know where every peso goes.
          </h1>
          <p className="mt-6 max-w-md text-lg text-muted-foreground">
            Record income and expenses, set monthly budgets and see clear
            reports. No bank linking.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="press rounded-full">
              <Link href="/signup">Create free account</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="ghost"
              className="press rounded-full border"
            >
              <a href="#how-it-works">See how it works</a>
            </Button>
          </div>
        </div>
        <div data-shape="peso" aria-hidden className="h-72 lg:h-[28rem]" />
      </div>
    </section>
  );
}
