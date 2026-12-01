import { transactions, accounts } from "../db/schema.js";
import { eq, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import { toMinor, fromMinor } from "./money.js";
export async function balanceDeltas(userId: string) {
  const rows = await db
    .select({
      accountId: transactions.accountId,
      delta: sql<string>`coalesce(sum(case when ${transactions.transactionType} = 'income'
        then ${transactions.amount} else -${transactions.amount} end), 0)`,
    })
    .from(transactions)
    .where(eq(transactions.ownerId, userId))
    .groupBy(transactions.accountId);

  return new Map(rows.map((r) => [r.accountId, toMinor(r.delta)]));
}

export const withBalance = (
  a: typeof accounts.$inferSelect,
  deltas: Map<string, number>,
) => ({
  ...a,
  balance: fromMinor(toMinor(a.openingBalance) + (deltas.get(a.id) ?? 0)),
});

export const signedMinor = (type: "income" | "expense", amount: string) =>
  type === "income" ? toMinor(amount) : -toMinor(amount);

export async function accountBalanceMinor(account: {
  id: string;
  openingBalance: string;
}) {
  const [row] = await db
    .select({
      delta: sql<string>`coalesce(sum(case when ${transactions.transactionType} = 'income'
        then ${transactions.amount} else -${transactions.amount} end), 0)`,
    })
    .from(transactions)
    .where(eq(transactions.accountId, account.id));

  return toMinor(account.openingBalance) + toMinor(row?.delta ?? "0");
}
