import Link from "next/link";
import { ArrowRight, Lightbulb } from "lucide-react";
import { Panel } from "./Panel";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { DashboardInsight } from "@/lib/types";

type Props = { insight: DashboardInsight | null; bars: number[] };

export function InsightsCard({ insight, bars }: Props) {
  const max = Math.max(...bars, 1);

  return (
    <Panel
      title="Insights"
      icon={Lightbulb}
      delay={480}
      className="bg-gradient-to-br from-primary/10 via-card to-card"
    >
      {!insight ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Add a few transactions to see insights here.
        </p>
      ) : (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className={cn(insight.tone, "min-w-0 flex-1")}>
            <p className="tone-icon mb-3 inline-grid h-9 w-9 place-items-center rounded-lg">
              <Lightbulb className="h-4 w-4" aria-hidden="true" />
            </p>
            <p className="text-sm font-medium leading-relaxed">
              {insight.message}
            </p>
            <Button asChild variant="outline" size="sm" className="mt-4">
              <Link href="/reports">
                View Report <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <div
            className="flex h-24 w-full items-end gap-1.5 sm:w-auto"
            aria-hidden="true"
          >
            {bars.map((b, i) => (
              <span
                key={i}
                className={cn(
                  "max-w-6 flex-1 rounded-t-md sm:w-3 sm:flex-none",
                  i === bars.length - 1 ? "bg-primary" : "bg-primary/30",
                )}
                style={{ height: `${Math.max((b / max) * 100, 6)}%` }}
              />
            ))}
          </div>
        </div>
      )}
    </Panel>
  );
}
