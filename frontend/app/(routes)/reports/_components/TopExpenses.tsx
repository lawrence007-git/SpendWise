import { ListOrdered } from "lucide-react";
import { amountMinor } from "@/lib/transaction";

import { formatDate, formatMoney } from "@/lib/budget";
import type { Category, Transaction } from "@/lib/types";
import { ReportPanel } from "./ReportPanel";

type Props = {
  transactions: Transaction[];
  categories: Category[];
  limit?: number;
};

/** The biggest expenses in the selected range (what drove your spending). */
export function TopExpenses({ transactions, categories, limit = 5 }: Props) {
  const names = new Map(categories.map((c) => [c.id, c.name]));
  const rows = transactions
    .filter((t) => t.transactionType === "expense")
    .map((t) => ({ t, minor: amountMinor(t) }))
    .sort((a, b) => b.minor - a.minor)
    .slice(0, limit);

  return (
    <ReportPanel
      title="Top Expenses"
      icon={ListOrdered}
      href="/transactions"
      hrefLabel="View All"
    >
      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No spending recorded in this period.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[28rem] text-left text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr className="border-b">
                <th className="pb-2 font-semibold">Date</th>
                <th className="pb-2 font-semibold">Description</th>
                <th className="pb-2 font-semibold">Category</th>
                <th className="pb-2 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ t, minor }) => (
                <tr key={t.id} className="border-b last:border-0">
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    {formatDate(t.transactionDate)}
                  </td>
                  <td className="py-2.5 pr-3">{t.description}</td>
                  <td className="py-2.5 pr-3 text-muted-foreground">
                    {t.categoryId
                      ? (names.get(t.categoryId) ?? "Uncategorized")
                      : "Uncategorized"}
                  </td>
                  <td className="py-2.5 text-right font-semibold whitespace-nowrap text-destructive tabular-nums">
                    -{formatMoney(minor, t.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ReportPanel>
  );
}
