import { CalendarDays } from "lucide-react";
import { Panel } from "./Panel";
import { formatDate } from "@/lib/budget";
import { WEEKDAYS } from "@/lib/dashboard";
import {
  amountColor,
  categoryLookup,
  categoryVisual,
  longDay,
  signedAmount,
} from "@/lib/dashboard-helpers";
import { cn } from "@/lib/utils";
import type { CalendarCell, Category, Transaction } from "@/lib/types";

type Props = {
  cells: CalendarCell[];
  transactions: Transaction[];
  categories: Category[];
  currency: string;
  today: string;
  selected: string;
  onSelect: (iso: string) => void;
};

export function CalendarCard({
  cells,
  transactions,
  categories,
  currency,
  today,
  selected,
  onSelect,
}: Props) {
  const counts = new Map<string, number>();
  for (const t of transactions) {
    counts.set(t.transactionDate, (counts.get(t.transactionDate) ?? 0) + 1);
  }
  const cat = categoryLookup(categories);
  const dayTx = transactions.filter((t) => t.transactionDate === selected);

  return (
    <Panel title="Calendar" icon={CalendarDays} delay={200}>
      <div className="grid grid-cols-7 gap-y-1 text-center">
        {WEEKDAYS.map((d) => (
          <span
            key={d}
            className="pb-1 text-[11px] font-medium text-muted-foreground"
          >
            {d}
          </span>
        ))}
        {cells.map((c) => {
          const isToday = c.iso === today;
          const isSelected = c.iso === selected;
          const n = counts.get(c.iso) ?? 0;
          return (
            <button
              key={c.iso}
              type="button"
              disabled={!c.inMonth}
              aria-pressed={isSelected}
              aria-label={`${formatDate(c.iso)}${n ? `, ${n} transaction${n > 1 ? "s" : ""}` : ""}`}
              onClick={() => onSelect(c.iso)}
              className={cn(
                "relative mx-auto grid h-8 w-8 place-items-center rounded-full text-xs tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-primary",
                !c.inMonth && "text-muted-foreground/40",
                c.inMonth && "hover:bg-muted",
                isToday &&
                  "bg-primary font-bold text-primary-foreground hover:bg-primary",
                isSelected &&
                  "ring-2 ring-primary ring-offset-2 ring-offset-card",
              )}
            >
              {c.day}
              {(c.hasIncome || c.hasExpense) && (
                <span
                  className="absolute -bottom-0.5 flex gap-0.5"
                  aria-hidden="true"
                >
                  {c.hasIncome && (
                    <i className="h-1 w-1 rounded-full bg-success" />
                  )}
                  {c.hasExpense && (
                    <i className="h-1 w-1 rounded-full bg-destructive" />
                  )}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-2 flex items-center justify-end gap-3 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1">
          <i className="h-1.5 w-1.5 rounded-full bg-success" /> Income
        </span>
        <span className="flex items-center gap-1">
          <i className="h-1.5 w-1.5 rounded-full bg-destructive" /> Expense
        </span>
      </div>

      <div className="mt-3 border-t pt-3" aria-live="polite">
        <p className="mb-2 text-sm font-semibold">
          {selected === today ? "Today, " : ""}
          {longDay(selected)}
        </p>
        {dayTx.length === 0 ? (
          <p className="py-3 text-center text-xs text-muted-foreground">
            No transactions on this day.
          </p>
        ) : (
          <ul className="divide-y">
            {dayTx.map((t) => {
              const category = t.categoryId ? cat.get(t.categoryId) : undefined;
              const { Icon, tone } = categoryVisual(category);
              return (
                <li
                  key={t.id}
                  className={cn(tone, "flex items-center gap-3 py-2 text-sm")}
                >
                  <span className="tone-icon grid h-7 w-7 shrink-0 place-items-center rounded-lg">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 truncate">
                    {t.description}
                  </span>
                  <span
                    className={cn("font-semibold tabular-nums", amountColor(t))}
                  >
                    {signedAmount(t, currency)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Panel>
  );
}
