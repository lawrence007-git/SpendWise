"use client";

import { PieChart } from "lucide-react";
import { useState } from "react";
import { formatMoney } from "@/lib/budget";
import { CATEGORY_ICONS } from "@/lib/category";
import { circumference, donutLayout } from "@/lib/dashboard-helpers";
import type { BreakdownItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ReportPanel } from "./ReportPanel";

type Props = { items: BreakdownItem[]; totalMinor: number; currency: string };

export function SpendingBreakdown({ items, totalMinor, currency }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = items.find((i) => i.id === activeId);
  // each arc starts where the previous ones end
  const C = circumference(44);
  const arcs = donutLayout(
    items.map((i) => i.spentMinor),
    C,
  );

  return (
    <ReportPanel
      title="Spending Breakdown"
      icon={PieChart}
      className="[&_h2]:text-base"
    >
      {totalMinor === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">
          No spending recorded in this period.
        </p>
      ) : (
        <div
          className="flex flex-col items-center gap-6 sm:flex-row"
          onMouseLeave={() => setActiveId(null)}
        >
          <div className="relative h-44 w-44 shrink-0">
            <svg
              viewBox="0 0 120 120"
              className="h-full w-full -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="60"
                cy="60"
                r="44"
                fill="none"
                stroke="currentColor"
                strokeOpacity=".08"
                strokeWidth="18"
              />
              {items.map((item, i) => (
                <circle
                  key={item.id}
                  className={item.tone}
                  cx="60"
                  cy="60"
                  r="44"
                  fill="none"
                  stroke="var(--tone)"
                  strokeWidth={activeId === item.id ? 21 : 18}
                  strokeOpacity={active && active.id !== item.id ? 0.35 : 1}
                  strokeDasharray={`${Math.max(arcs[i].len - 1.5, 0)} ${C}`}
                  strokeDashoffset={-arcs[i].offset}
                  style={{ transition: "stroke-width .2s, stroke-opacity .2s" }}
                  onPointerEnter={() => setActiveId(item.id)}
                />
              ))}
            </svg>
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div className="px-2">
                <p className="text-lg font-extrabold tabular-nums">
                  {formatMoney(active?.spentMinor ?? totalMinor, currency)}
                </p>
                <p className="mx-auto max-w-24 truncate text-xs text-muted-foreground">
                  {active ? active.name : "Total Expenses"}
                </p>
              </div>
            </div>
          </div>

          <ul className="w-full min-w-0 flex-1 space-y-1">
            {items.map((item) => {
              const Icon = CATEGORY_ICONS[item.icon];
              return (
                <li key={item.id} className={item.tone}>
                  <button
                    type="button"
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-primary",
                      activeId === item.id && "bg-muted",
                    )}
                    onMouseEnter={() => setActiveId(item.id)}
                    onFocus={() => setActiveId(item.id)}
                    onBlur={() => setActiveId(null)}
                    onClick={() => setActiveId(item.id)}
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
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </ReportPanel>
  );
}
