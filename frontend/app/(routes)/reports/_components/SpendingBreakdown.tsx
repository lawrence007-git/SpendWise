import { PieChart } from "lucide-react";
import { formatMoney } from "@/lib/budget";
import { CATEGORY_ICONS } from "@/lib/category";
import type { BreakdownItem } from "@/lib/types";
import { ReportPanel } from "./ReportPanel";

type Props = { items: BreakdownItem[]; totalMinor: number; currency: string };

const R = 44;
const C = 2 * Math.PI * R;
const GAP = 1.5; // visual gap between segments

export function SpendingBreakdown({ items, totalMinor, currency }: Props) {
  if (totalMinor === 0) {
    return (
      <ReportPanel title="Spending Breakdown" icon={PieChart}>
        <p className="py-16 text-center text-sm text-muted-foreground">
          No spending recorded in this period.
        </p>
      </ReportPanel>
    );
  }

  // Each segment starts where the previous ones end (pure: no reassignment during render)
  const segments = items.map((item, i) => ({
    item,
    len: (item.spentMinor / totalMinor) * C,
    offset:
      (items.slice(0, i).reduce((s, p) => s + p.spentMinor, 0) / totalMinor) *
      C,
  }));

  return (
    <ReportPanel title="Spending Breakdown" icon={PieChart}>
      <div className="flex flex-col items-center gap-6 sm:flex-row">
        <div className="relative h-44 w-44 shrink-0">
          <svg
            viewBox="0 0 120 120"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label="Spending by category"
          >
            <circle
              cx="60"
              cy="60"
              r={R}
              fill="none"
              stroke="currentColor"
              strokeOpacity=".08"
              strokeWidth="18"
            />
            {segments.map(({ item, len, offset }) => (
              <circle
                key={item.id}
                className={item.tone}
                cx="60"
                cy="60"
                r={R}
                fill="none"
                stroke="var(--tone)"
                strokeWidth="18"
                strokeDasharray={`${Math.max(len - GAP, 0)} ${C}`}
                strokeDashoffset={-offset}
              />
            ))}
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center">
            <div>
              <p className="text-lg font-extrabold tabular-nums">
                {formatMoney(totalMinor, currency)}
              </p>
              <p className="text-xs text-muted-foreground">Total Spent</p>
            </div>
          </div>
        </div>

        <ul className="w-full min-w-0 flex-1 space-y-3 sm:max-w-md">
          {items.map((item) => {
            const Icon = CATEGORY_ICONS[item.icon];
            return (
              <li
                key={item.id}
                className={`${item.tone} flex items-center gap-3 text-sm`}
              >
                <span className="tone-icon grid h-7 w-7 shrink-0 place-items-center rounded-lg">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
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
    </ReportPanel>
  );
}
