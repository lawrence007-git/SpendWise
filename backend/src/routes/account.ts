import { FastifyInstance } from "fastify";
import { z } from "zod";
import { db } from "../db/index.js";
import { accounts } from "../db/schema.js";
import { eq, and, isNull, desc } from "drizzle-orm";
import { transactions, categories } from "../db/schema.js";
import { toMinor } from "../lib/money.js";
import { balanceDeltas, withBalance } from "../lib/balance.js";
import { requireUser } from "../auth/requireUser.js";

const createAccountSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Account name is required")
    .max(100, "Name is too long"),
  accountType: z.enum(["bank", "cash", "ewallet"], {
    message: "Account type must be bank, cash or ewallet",
  }),
  currency: z
    .string()
    .length(3, "Currency must be a 3-letter ISO code (e.g. PHP)")
    .transform((s) => s.toUpperCase()),
  openingBalance: z
    .string()
    .regex(
      /^\d+(\.\d{1,2})?$/,
      "Opening balance must be a valid positive number with up to 2 decimal places",
    )
    .default("0.00"),
  last4: z
    .string()
    .regex(/^\d{4}$/, "Last 4 digits must be exactly 4 numbers")
    .optional(),
});

const accountIdParamSchema = z.object({
  id: z.uuid("Invalid account id"),
});

export async function accountRoutes(app: FastifyInstance) {
  app.get("/accounts", { preHandler: requireUser }, async (req, reply) => {
    const userId = req.currentUser.id;

    const userAccounts = await db
      .select()
      .from(accounts)
      .where(and(eq(accounts.ownerId, userId), isNull(accounts.archiveAt)));
    const deltas = await balanceDeltas(userId);

    return reply.send(userAccounts.map((a) => withBalance(a, deltas)));
  });

  app.get("/accounts/:id", { preHandler: requireUser }, async (req, reply) => {
    const userId = req.currentUser.id;

    const paramValidation = accountIdParamSchema.safeParse(req.params);
    if (!paramValidation.success) {
      return reply.status(400).send({
        error: "Invalid request parameters",
        details: z.flattenError(paramValidation.error),
      });
    }
    const { id } = paramValidation.data;

    const [account] = await db
      .select()
      .from(accounts)
      .where(and(eq(accounts.id, id), eq(accounts.ownerId, userId)));

    if (!account) {
      return reply.status(404).send({ error: "Account not found" });
    }
    return reply.send(withBalance(account, await balanceDeltas(userId)));
  });

  app.post("/accounts", { preHandler: requireUser }, async (req, reply) => {
    const userId = req.currentUser.id;

    const validationResult = createAccountSchema.safeParse(req.body);
    if (!validationResult.success) {
      return reply.status(400).send({
        error: "Validation Failed",
        details: z.flattenError(validationResult.error),
      });
    }

    const { name, accountType, currency, openingBalance, last4 } =
      validationResult.data;

    const [newAccount] = await db
      .insert(accounts)
      .values({
        ownerId: userId,
        name,
        accountType,
        currency,
        openingBalance,
        last4,
      })
      .returning();

    return reply.status(201).send(withBalance(newAccount, new Map()));
  });

  app.patch(
    "/accounts/:id/archive",
    { preHandler: requireUser },
    async (req, reply) => {
      const userId = req.currentUser.id;

      const paramValidation = accountIdParamSchema.safeParse(req.params);
      if (!paramValidation.success) {
        return reply.status(400).send({
          error: "Invalid request parameters",
          details: z.flattenError(paramValidation.error),
        });
      }
      const { id } = paramValidation.data;

      const [updatedAccount] = await db
        .update(accounts)
        .set({ archiveAt: new Date() })
        .where(
          and(
            eq(accounts.id, id),
            eq(accounts.ownerId, userId),
            isNull(accounts.archiveAt),
          ),
        )
        .returning();

      if (!updatedAccount) {
        return reply
          .status(404)
          .send({ error: "Account not found or unauthorized" });
      }
      await db
        .delete(transactions)
        .where(
          and(eq(transactions.accountId, id), eq(transactions.ownerId, userId)),
        );

      return reply.send(updatedAccount);
    },
  );

  app.get(
    "/accounts/activity",
    { preHandler: requireUser },
    async (req, reply) => {
      const userId = req.currentUser.id;

      const rows = await db
        .select({
          id: transactions.id,
          date: transactions.transactionDate,
          description: transactions.description,
          accountId: transactions.accountId,
          type: transactions.transactionType,
          amount: transactions.amount,
          icon: categories.icon,
        })
        .from(transactions)
        .innerJoin(accounts, eq(accounts.id, transactions.accountId))
        .leftJoin(categories, eq(categories.id, transactions.categoryId))
        .where(
          and(eq(transactions.ownerId, userId), isNull(accounts.archiveAt)),
        )
        .orderBy(
          desc(transactions.transactionDate),
          desc(transactions.createdAt),
        )
        .limit(10);

      return reply.send(
        rows.map((r) => ({
          id: r.id,
          date: r.date,
          description: r.description,
          accountId: r.accountId,
          icon: r.icon ?? "receipt",
          amountMinor:
            r.type === "expense" ? -toMinor(r.amount) : toMinor(r.amount),
        })),
      );
    },
  );

  app.delete(
    "/accounts/:id",
    { preHandler: requireUser },
    async (req, reply) => {
      const userId = req.currentUser.id;

      const paramValidation = accountIdParamSchema.safeParse(req.params);
      if (!paramValidation.success) {
        return reply.status(400).send({
          error: "Invalid request parameters",
          details: z.flattenError(paramValidation.error),
        });
      }
      const { id } = paramValidation.data;

      // delete the account (its transactions are removed by the cascade)
      const [deleted] = await db
        .delete(accounts)
        .where(and(eq(accounts.id, id), eq(accounts.ownerId, userId)))
        .returning();

      if (!deleted) {
        return reply.status(404).send({ error: "Account not found" });
      }
      return reply.status(204).send();
    },
  );
}
