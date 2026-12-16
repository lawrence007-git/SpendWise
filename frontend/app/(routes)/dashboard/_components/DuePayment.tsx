import { CalendarClock } from "lucide-react";
import { Panel } from "./Panel";
import { formatDate, formatMoney } from "@/lib/budget";
import { toMinor } from "@/lib/account";
import {
  categoryLookup,
  categoryVisual,
  daysUntil,
} from "@/lib/dashboard-helpers";
import { cn } from "@/lib/utils";
import type { Category, DuePayment } from "@/lib/types";

type Props = {
  payments: DuePayment[];
  categories: Category[];
  currency: string;
  today: string; // YYYY-MM-DD
  limit?: number;
  className?: string;
};

/** "Today", "Tomorrow", "In 5 days", then the plain date once it is more than a week out. */
function dueLabel(days: number, iso: string) {
  if (days <= 0) return "Due today";
  if (days === 1) return "Tomorrow";
  if (days <= 7) return `In ${days} days`;
  return formatDate(iso);
}

/** Red when due today, amber within 3 days, otherwise quiet. */
const dueTone = (days: number) =>
  days <= 0
    ? "text-destructive"
    : days <= 3
      ? "text-amber-500"
      : "text-muted-foreground";

export function UpcomingPayments({
  payments,
  categories,
  currency,
  today,
  limit = 4,
  className,
}: Props) {
  const cat = categoryLookup(categories);
  const rows = payments
    .filter((p) => p.dueDate >= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, limit);

  return (
    <Panel
      title="Upcoming Payments"
      icon={CalendarClock}
      href="/recurring-transactions"
      delay={240}
      className={className}
    >
      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No payments due soon.
        </p>
      ) : (
        <ul className="divide-y">
          {rows.map((p) => {
            const category = p.categoryId ? cat.get(p.categoryId) : undefined;
            const { Icon, tone } = categoryVisual(category);
            const days = daysUntil(today, p.dueDate);
            return (
              <li
                key={p.id}
                className={cn(tone, "flex items-center gap-3 py-2.5")}
              >
                <span className="tone-icon grid h-9 w-9 shrink-0 place-items-center rounded-lg">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {p.description}
                  </p>
                  <p className={cn("truncate text-xs", dueTone(days))}>
                    {dueLabel(days, p.dueDate)}
                  </p>
                </div>
                <span className="text-sm font-bold tabular-nums">
                  {formatMoney(toMinor(p.amount), p.currency || currency)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
