import { Receipt } from "lucide-react";
import { Panel } from "./Panel";
import { formatDate } from "@/lib/budget";
import {
  amountColor,
  categoryLookup,
  categoryVisual,
  signedAmount,
} from "@/lib/dashboard-helpers";
import { cn } from "@/lib/utils";
import type { Category, Transaction } from "@/lib/types";

type Props = {
  transactions: Transaction[]; // newest first
  categories: Category[];
  currency: string;
  limit?: number;
};

export function RecentActivity({
  transactions,
  categories,
  currency,
  limit = 4,
}: Props) {
  const cat = categoryLookup(categories);
  const rows = transactions.slice(0, limit);

  return (
    <Panel
      title="Recent Activities"
      icon={Receipt}
      href="/transactions"
      delay={400}
    >
      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No transactions this month.
        </p>
      ) : (
        <ul className="divide-y">
          {rows.map((t) => {
            const category = t.categoryId ? cat.get(t.categoryId) : undefined;
            const { Icon, tone, name } = categoryVisual(category);
            return (
              <li
                key={t.id}
                className={cn(tone, "flex items-center gap-3 py-2.5")}
              >
                <span className="tone-icon grid h-9 w-9 shrink-0 place-items-center rounded-lg">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {t.description}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {formatDate(t.transactionDate)} · {name}
                  </p>
                </div>
                <span
                  className={cn(
                    "text-sm font-bold tabular-nums",
                    amountColor(t),
                  )}
                >
                  {signedAmount(t, currency)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
