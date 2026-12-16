import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { formatMoney } from "@/lib/budget";
import { CATEGORY_COLORS, CATEGORY_ICONS } from "@/lib/category";
import type { BreakdownItem, Category } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ReportPanel } from "./ReportPanel";
import { clampPct } from "@/lib/dashboard-helpers";

type Props = {
  items: BreakdownItem[]; // selected range, from buildBreakdown
  categories: Category[];
  /** Spent (minor units) per category id in the comparison range. Omit when there's no previous data. */
  previousMinor?: Record<string, number>;
  currency: string;
};

type Row = {
  id: string;
  name: string;
  icon: BreakdownItem["icon"];
  tone: string;
  currentMinor: number;
  previousMinor?: number;
  pct: number;
};

function buildRows(
  items: BreakdownItem[],
  categories: Category[],
  previousMinor?: Record<string, number>,
): Row[] {
  const rows: Row[] = items.map((i) => ({
    id: i.id,
    name: i.name,
    icon: i.icon,
    tone: i.tone,
    currentMinor: i.spentMinor,
    previousMinor: previousMinor ? (previousMinor[i.id] ?? 0) : undefined,
    pct: i.pct,
  }));

  // Categories you spent on before but not in this range: keep them so the drop is visible.
  if (previousMinor) {
    const seen = new Set(items.map((i) => i.id));
    for (const c of categories) {
      const prev = previousMinor[c.id] ?? 0;
      if (prev > 0 && !seen.has(c.id)) {
        rows.push({
          id: c.id,
          name: c.name,
          icon: c.icon,
          tone: CATEGORY_COLORS[c.color].tone,
          currentMinor: 0,
          previousMinor: prev,
          pct: 0,
        });
      }
    }
  }

  return rows.sort((a, b) => b.currentMinor - a.currentMinor);
}

function Change({
  current,
  previous,
  currency,
}: {
  current: number;
  previous?: number;
  currency: string;
}) {
  if (previous === undefined) {
    return <span className="text-muted-foreground">-</span>;
  }
  const delta = current - previous;
  if (delta === 0) {
    return <span className="text-muted-foreground">No change</span>;
  }
  const up = delta > 0; // more spending is bad
  const Arrow = up ? ArrowUp : ArrowDown;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-semibold",
        up ? "text-destructive" : "text-success",
      )}
    >
      <Arrow className="h-3.5 w-3.5" aria-hidden="true" />
      <span className="sr-only">{up ? "Up" : "Down"}</span>
      {up ? "+" : "-"}
      {formatMoney(Math.abs(delta), currency)}
    </span>
  );
}

/** Where your spending moved, category by category, vs the comparison range. */
export function CategoryChange({
  items,
  categories,
  previousMinor,
  currency,
}: Props) {
  const rows = buildRows(items, categories, previousMinor);

  return (
    <ReportPanel title="Category Change" icon={ArrowUpDown}>
      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No spending recorded in this period.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr className="border-b">
                <th className="pb-2 font-semibold">Category</th>
                <th className="pb-2 text-right font-semibold">Previous</th>
                <th className="pb-2 text-right font-semibold">Current</th>
                <th className="pb-2 text-right font-semibold">Change</th>
                <th className="w-1/4 pb-2 pl-6 font-semibold">Share</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const Icon = CATEGORY_ICONS[r.icon];
                return (
                  <tr key={r.id} className={`${r.tone} border-b last:border-0`}>
                    <td className="py-2.5 pr-3">
                      <span className="flex items-center gap-3">
                        <span className="tone-icon grid h-7 w-7 shrink-0 place-items-center rounded-lg">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="truncate">{r.name}</span>
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-right whitespace-nowrap text-muted-foreground tabular-nums">
                      {r.previousMinor === undefined
                        ? "-"
                        : formatMoney(r.previousMinor, currency)}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-semibold whitespace-nowrap tabular-nums">
                      {formatMoney(r.currentMinor, currency)}
                    </td>
                    <td className="py-2.5 text-right whitespace-nowrap tabular-nums">
                      <Change
                        current={r.currentMinor}
                        previous={r.previousMinor}
                        currency={currency}
                      />
                    </td>
                    <td className="py-2.5 pl-6">
                      <div className="flex items-center gap-2">
                        <div
                          className="h-2 flex-1 overflow-hidden rounded-full bg-muted"
                          role="progressbar"
                          aria-label={`${r.name} share of spending`}
                          aria-valuenow={clampPct(r.pct)}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <div
                            className="tone-dot h-full rounded-full"
                            style={{ width: `${clampPct(r.pct)}%` }}
                          />
                        </div>
                        <span className="w-10 text-right text-xs text-muted-foreground tabular-nums">
                          {r.pct}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </ReportPanel>
  );
}
