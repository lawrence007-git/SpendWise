import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export function CallToAction() {
  return (
    <section
      id="get-started"
      className="scroll-mt-20 px-4 pb-20 pt-4 sm:px-6 sm:pb-28"
    >
      <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border bg-card landing-sky px-6 py-20 text-center sm:px-12">
        <div className="relative">
          <div data-shape="peso" aria-hidden className="mb-6 h-52" />
          <h2 className="text-balance text-3xl font-extrabold sm:text-5xl">
            Take control of your money today
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">
            Set up your first account in under a minute. No bank login, no
            credit card.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button size="xl" className="press rounded-full" asChild>
              <Link href="/signup">
                Create free account <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
