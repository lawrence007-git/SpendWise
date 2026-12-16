"use client";

import { PieChart } from "lucide-react";
import { useMemo, useState } from "react";
import { DonutChart } from "./DonutChart";
import { Panel } from "./Panel";
import { formatMoney } from "@/lib/budget";
import { CATEGORY_ICONS } from "@/lib/category";
import { buildBreakdown } from "@/lib/reports";
import { cn } from "@/lib/utils";
import type { Category, ReportCategorySpend } from "@/lib/types";

type Props = {
  spending: ReportCategorySpend[];
  categories: Category[];
  currency: string;
};

export function SpendingOverview({ spending, categories, currency }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null);

  const { items, totalMinor } = useMemo(
    () => buildBreakdown(spending, categories),
    [spending, categories],
  );
  const active = items.find((i) => i.id === activeId);

  return (
    <Panel
      title="Spending Overview"
      icon={PieChart}
      delay={280}
      href="/reports"
      hrefLabel="View All"
    >
      {totalMinor === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">
          No spending recorded in this period.
        </p>
      ) : (
        <div className="flex flex-col items-center gap-6 sm:flex-row">
          <DonutChart
            segments={items.map((i) => ({
              id: i.id,
              valueMinor: i.spentMinor,
              tone: i.tone,
            }))}
            activeId={activeId}
            onActiveChange={setActiveId}
            label="Spending by category"
          >
            <div className="px-2">
              <p className="text-lg font-extrabold tabular-nums">
                {formatMoney(active?.spentMinor ?? totalMinor, currency)}
              </p>
              <p className="max-w-24 truncate text-xs text-muted-foreground">
                {active ? active.name : "Total Expenses"}
              </p>
            </div>
          </DonutChart>

          <ul className="w-full min-w-0 flex-1 space-y-1">
            {items.map((item) => {
              const Icon = CATEGORY_ICONS[item.icon];
              return (
                <li
                  key={item.id}
                  tabIndex={0}
                  onMouseEnter={() => setActiveId(item.id)}
                  onMouseLeave={() => setActiveId(null)}
                  onFocus={() => setActiveId(item.id)}
                  onBlur={() => setActiveId(null)}
                  className={cn(
                    item.tone,
                    "flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary",
                    activeId === item.id && "bg-muted",
                  )}
                >
                  <span
                    className="tone-dot h-2.5 w-2.5 shrink-0 rounded-full"
                    aria-hidden="true"
                  />
                  <Icon
                    className="tone-text h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1 truncate">{item.name}</span>
                  <span className="font-semibold tabular-nums">
                    {formatMoney(item.spentMinor, currency)}
                  </span>
                  <span className="w-12 text-right text-muted-foreground tabular-nums">
                    {item.pct}%
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </Panel>
  );
}
