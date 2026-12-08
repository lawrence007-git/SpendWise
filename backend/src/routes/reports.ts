import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { and, desc, eq, gte, lte, sql, type SQL } from "drizzle-orm";
import { db } from "../db/index.js";
import { transactions } from "../db/schema.js";
import { requireUser } from "../auth/requireUser.js";
import { fromMinor, toMinor } from "../lib/money.js";

// Filters live in a plain object so later schemas can extend them.
const filterFields = {
  from: z.iso.date(),
  to: z.iso.date(),
  accountId: z.uuid().optional(),
};
const reportFilterSchema = z
  .object(filterFields)
  .refine((f) => f.from <= f.to, {
    message: "from must not be after to",
    path: ["from"],
  });
const monthsBetween = (from: string, to: string) =>
  (Number(to.slice(0, 4)) - Number(from.slice(0, 4))) * 12 +
  (Number(to.slice(5, 7)) - Number(from.slice(5, 7))) +
  1;

const trendQuerySchema = z
  .object(filterFields)
  .refine((f) => f.from <= f.to, {
    message: "from must not be after to",
    path: ["from"],
  })
  .refine((f) => monthsBetween(f.from, f.to) <= 24, {
    message: "Range can't be longer than 24 months",
    path: ["to"],
  });

type ReportFilter = z.infer<typeof reportFilterSchema>;

function buildConditions(
  user: { id: string; defaultCurrency: string },
  f: ReportFilter,
): SQL[] {
  const conditions: SQL[] = [
    eq(transactions.ownerId, user.id),
    eq(transactions.currency, user.defaultCurrency),
    gte(transactions.transactionDate, f.from),
    lte(transactions.transactionDate, f.to),
  ];
  if (f.accountId) conditions.push(eq(transactions.accountId, f.accountId));
  return conditions;
}

export async function reportRoutes(app: FastifyInstance) {
  app.get(
    "/reports/summary",
    { preHandler: requireUser },
    async (req, reply) => {
      const user = req.currentUser;

      const q = reportFilterSchema.safeParse(req.query);
      if (!q.success) {
        return reply
          .status(400)
          .send({ error: "Invalid query", details: z.flattenError(q.error) });
      }

      const [row] = await db
        .select({
          income: sql<string>`coalesce(sum(${transactions.amount}) filter (where ${transactions.transactionType} = 'income'), 0)`,
          expense: sql<string>`coalesce(sum(${transactions.amount}) filter (where ${transactions.transactionType} = 'expense'), 0)`,
        })
        .from(transactions)
        .where(and(...buildConditions(user, q.data)));

      const incomeMinor = toMinor(row?.income ?? "0");
      const expenseMinor = toMinor(row?.expense ?? "0");

      return reply.send({
        currency: user.defaultCurrency,
        from: q.data.from,
        to: q.data.to,
        income: fromMinor(incomeMinor),
        expense: fromMinor(expenseMinor),
        net: fromMinor(incomeMinor - expenseMinor),
      });
    },
  );
  app.get(
    "/reports/category",
    { preHandler: requireUser },
    async (req, reply) => {
      const user = req.currentUser;

      const q = reportFilterSchema.safeParse(req.query);
      if (!q.success) {
        return reply
          .status(400)
          .send({ error: "Invalid query", details: z.flattenError(q.error) });
      }

      const rows = await db
        .select({
          categoryId: transactions.categoryId,
          spent: sql<string>`sum(${transactions.amount})`,
        })
        .from(transactions)
        .where(
          and(
            ...buildConditions(user, q.data),
            eq(transactions.transactionType, "expense"),
          ),
        )
        .groupBy(transactions.categoryId);

      return reply.send(
        rows.map((r) => ({
          categoryId: r.categoryId,
          spent: fromMinor(toMinor(r.spent ?? "0")),
        })),
      );
    },
  );
  app.get("/reports/trend", { preHandler: requireUser }, async (req, reply) => {
    const user = req.currentUser;

    const q = trendQuerySchema.safeParse(req.query);
    if (!q.success) {
      return reply
        .status(400)
        .send({ error: "Invalid query", details: z.flattenError(q.error) });
    }
    const yearExpr = sql<number>`extract(year from ${transactions.transactionDate})::int`;
    const monthExpr = sql<number>`extract(month from ${transactions.transactionDate})::int`;

    const rows = await db
      .select({
        year: yearExpr,
        month: monthExpr,
        income: sql<string>`coalesce(sum(${transactions.amount}) filter (where ${transactions.transactionType} = 'income'), 0)`,
        expense: sql<string>`coalesce(sum(${transactions.amount}) filter (where ${transactions.transactionType} = 'expense'), 0)`,
      })
      .from(transactions)
      .where(and(...buildConditions(user, q.data)))
      .groupBy(yearExpr, monthExpr);

    const byMonth = new Map(rows.map((r) => [`${r.year}-${r.month}`, r]));

    let y = Number(q.data.from.slice(0, 4));
    let m = Number(q.data.from.slice(5, 7));
    const endY = Number(q.data.to.slice(0, 4));
    const endM = Number(q.data.to.slice(5, 7));

    const points = [];
    while (y < endY || (y === endY && m <= endM)) {
      const r = byMonth.get(`${y}-${m}`);
      points.push({
        periodMonth: m,
        periodYear: y,
        income: fromMinor(toMinor(r?.income ?? "0")),
        expense: fromMinor(toMinor(r?.expense ?? "0")),
      });
      m++;
      if (m > 12) {
        m = 1;
        y++;
      }
    }

    return reply.send(points);
  });
  app.get(
    "/reports/transactions",
    { preHandler: requireUser },
    async (req, reply) => {
      const user = req.currentUser;

      const q = reportFilterSchema.safeParse(req.query);
      if (!q.success) {
        return reply
          .status(400)
          .send({ error: "Invalid query", details: z.flattenError(q.error) });
      }

      const rows = await db
        .select()
        .from(transactions)
        .where(and(...buildConditions(user, q.data)))
        .orderBy(
          desc(transactions.transactionDate),
          desc(transactions.createdAt),
        )
        .limit(5000);

      return reply.send(rows);
    },
  );
}
