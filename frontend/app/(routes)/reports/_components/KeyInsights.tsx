import { CircleCheck, Lightbulb, PiggyBank, TrendingUp } from "lucide-react";
import type { InsightIcon, ReportInsight } from "@/lib/types";
import { ReportPanel } from "./ReportPanel";

const ICONS = {
  trend: TrendingUp,
  savings: PiggyBank,
  budget: CircleCheck,
} satisfies Record<InsightIcon, typeof TrendingUp>;

export function KeyInsights({ insights }: { insights: ReportInsight[] }) {
  return (
    <ReportPanel
      title="Key Insights"
      icon={Lightbulb}
      className="bg-gradient-to-br from-accent/50 to-card"
    >
      {insights.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Add a few transactions to see insights here.
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 sm:space-y-4 md:space-y-4">
          {insights.map((i) => {
            const Icon = ICONS[i.icon];
            return (
              <li key={i.id} className={`${i.tone} flex items-start gap-3`}>
                <span className="tone-icon grid h-9 w-9 shrink-0 place-items-center rounded-full">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{i.title}</p>
                  <p className="text-xs text-muted-foreground">{i.note}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </ReportPanel>
  );
}
