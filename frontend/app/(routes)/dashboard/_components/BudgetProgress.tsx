import { Target } from "lucide-react";
import { Panel } from "./Panel";
import { formatMoney } from "@/lib/budget";
import { CATEGORY_COLORS, CATEGORY_ICONS } from "@/lib/category";
import { budgetStatusInfo, clampPct } from "@/lib/dashboard-helpers";
import { cn } from "@/lib/utils";
import type { BudgetLine } from "@/lib/types";

type Props = {
  lines: BudgetLine[];
  currency: string;
  remainingMinor: number;
  limit?: number;
};

export function BudgetProgress({
  lines,
  currency,
  remainingMinor,
  limit = 3,
}: Props) {
  return (
    <Panel title="Budget Progress" icon={Target} href="/budgets" delay={360}>
      {lines.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No budgets set for this month yet.
        </p>
      ) : (
        <>
          <p className="-mt-2 mb-4 text-xs text-muted-foreground">
            {remainingMinor >= 0
              ? `${formatMoney(remainingMinor, currency)} left across all budgets`
              : `${formatMoney(-remainingMinor, currency)} over across all budgets`}
          </p>
          <ul className="space-y-4">
            {lines.slice(0, limit).map((l) => {
              const Icon = CATEGORY_ICONS[l.category.icon];
              const status = budgetStatusInfo(l.status);
              const tone =
                status?.tone ?? CATEGORY_COLORS[l.category.color].tone;
              return (
                <li
                  key={l.budget.id}
                  className={cn(tone, "flex items-start gap-3")}
                >
                  <span className="tone-icon grid h-8 w-8 shrink-0 place-items-center rounded-lg">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="truncate font-medium">
                        {l.category.name}
                      </span>
                      <span className="font-bold tabular-nums">{l.pct}%</span>
                    </div>
                    <div
                      className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted"
                      role="progressbar"
                      aria-label={`${l.category.name} budget used`}
                      aria-valuenow={clampPct(l.pct)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="tone-dot h-full rounded-full transition-[width] duration-700"
                        style={{ width: `${clampPct(l.pct)}%` }}
                      />
                    </div>
                    <p className="mt-1 flex flex-wrap justify-between gap-x-2 text-xs text-muted-foreground tabular-nums">
                      <span className="tone-text font-semibold">
                        {status?.label}
                      </span>
                      <span>
                        {formatMoney(l.spentMinor, currency)} /{" "}
                        {formatMoney(l.limitMinor, currency)}
                      </span>
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Panel>
  );
}
