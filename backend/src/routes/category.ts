import { FastifyInstance } from "fastify";
import { z } from "zod";
import { db } from "../db/index.js";
import {
  categories,
  transactionTypeEnum,
  categoryColorEnum,
  categoryIconEnum,
} from "../db/schema.js";
import {
  eq,
  and,
  getTableColumns,
  asc,
  isNull,
  isNotNull,
  sql,
} from "drizzle-orm";
import { transactions, users } from "../db/schema.js";
import { requireUser } from "../auth/requireUser.js";
import { toMinor } from "../lib/money.js";

const typeEnum = z.enum(["income", "expense"], {
  message: "Type must be income or expense",
});

const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is Required")
    .max(100, "Name is too Long"),
  transactionType: typeEnum,
  color: z
    .enum(categoryColorEnum.enumValues, {
      message: "Invalid Category Color",
    })
    .optional(),
  icon: z
    .enum(categoryIconEnum.enumValues, {
      message: "Invlaid Category Icon",
    })
    .optional(),
});

const updateCategorySchema = createCategorySchema
  .omit({ transactionType: true })
  .partial()
  .refine((o) => Object.keys(o).length > 0, "Nothing to update");

const idParamSchema = z.object({ id: z.uuid("Invalid category id") });

const listQuerySchema = z.object({
  type: typeEnum.optional(),
  includeArchived: z.enum(["true", "false"]).optional(),
});

const isDuplicate = (e: unknown) => {
  const err = e as { code?: string; cause?: { code?: string } };
  return err?.code === "23505" || err?.cause?.code === "23505";
};
export async function categoryRoutes(app: FastifyInstance) {
  app.get("/categories", { preHandler: requireUser }, async (req, reply) => {
    const userId = req.currentUser.id;

    const q = listQuerySchema.safeParse(req.query);
    if (!q.success) {
      return reply.status(400).send({
        error: "Invalid query",
        details: z.flattenError(q.error),
      });
    }

    const conditions = [eq(categories.ownerId, userId)];
    if (q.data.includeArchived !== "true") {
      conditions.push(isNull(categories.archiveAt));
    }
    if (q.data.type) {
      conditions.push(eq(categories.transactionType, q.data.type));
    }
    const [user] = await db
      .select({ currency: users.defaultCurrency })
      .from(users)
      .where(eq(users.id, userId));
    const currency = user?.currency ?? "PHP";

    const rows = await db
      .select({
        ...getTableColumns(categories),
        transactionCount: sql<number>`count(${transactions.id})::int`,
        total: sql<string>`coalesce(sum(${transactions.amount}), 0)`,
      })
      .from(categories)
      .leftJoin(
        transactions,
        and(
          eq(transactions.categoryId, categories.id),
          eq(transactions.ownerId, userId),
          eq(transactions.currency, currency),
        ),
      )
      .where(
        q.data.includeArchived
          ? eq(categories.ownerId, userId)
          : and(eq(categories.ownerId, userId), isNull(categories.archiveAt)),
      )
      .groupBy(categories.id)
      .orderBy(asc(categories.name));

    return reply.send(
      rows.map(({ total, ...c }) => ({ ...c, totalMinor: toMinor(total) })),
    );
  });
  app.post("/categories", { preHandler: requireUser }, async (req, reply) => {
    const userId = req.currentUser.id;

    const v = createCategorySchema.safeParse(req.body);
    if (!v.success) {
      return reply.status(400).send({
        error: "Validation Failed",
        details: z.flattenError(v.error),
      });
    }

    try {
      const [created] = await db
        .insert(categories)
        .values({ ownerId: userId, ...v.data })
        .returning();
      return reply.status(201).send(created);
    } catch (e) {
      if (isDuplicate(e)) {
        return reply
          .status(409)
          .send({ error: "You already have a category with that name" });
      }
      throw e;
    }
  });

  app.patch(
    "/categories/:id",
    { preHandler: requireUser },
    async (req, reply) => {
      const userId = req.currentUser.id;

      const p = idParamSchema.safeParse(req.params);
      if (!p.success) {
        return reply.status(400).send({
          error: "Invalid request parameters",
          details: z.flattenError(p.error),
        });
      }
      const v = updateCategorySchema.safeParse(req.body);
      if (!v.success) {
        return reply.status(400).send({
          error: "Validation Failed",
          details: z.flattenError(v.error),
        });
      }

      try {
        const [updated] = await db
          .update(categories)
          .set(v.data)
          .where(
            and(
              eq(categories.id, p.data.id),
              eq(categories.ownerId, userId),
              isNull(categories.archiveAt),
            ),
          )
          .returning();

        if (!updated) {
          return reply.status(404).send({ error: "Category not found" });
        }
        return reply.send(updated);
      } catch (e) {
        if (isDuplicate(e)) {
          return reply
            .status(409)
            .send({ error: "You already have a category with that name" });
        }
        throw e;
      }
    },
  );
  app.patch(
    "/categories/:id/archive",
    { preHandler: requireUser },
    async (req, reply) => {
      const userId = req.currentUser.id;

      const p = idParamSchema.safeParse(req.params);
      if (!p.success) {
        return reply.status(400).send({
          error: "Invalid request parameters",
          details: z.flattenError(p.error),
        });
      }

      const [archive] = await db
        .update(categories)
        .set({ archiveAt: new Date() })
        .where(
          and(
            eq(categories.id, p.data.id),
            eq(categories.ownerId, userId),
            isNull(categories.archiveAt),
          ),
        )
        .returning();

      if (!archive) {
        return reply.status(404).send({ error: "Category not found" });
      }
      return reply.send(archive);
    },
  );

  app.patch(
    "/categories/:id/restore",
    { preHandler: requireUser },
    async (req, reply) => {
      const userId = req.currentUser.id;

      const p = idParamSchema.safeParse(req.params);
      if (!p.success) {
        return reply.status(400).send({
          error: "Invalid request parameters",
          details: z.flattenError(p.error),
        });
      }

      const [restored] = await db
        .update(categories)
        .set({ archiveAt: null })
        .where(
          and(
            eq(categories.id, p.data.id),
            eq(categories.ownerId, userId),
            isNotNull(categories.archiveAt),
          ),
        )
        .returning();

      if (!restored)
        return reply.status(404).send({ error: "Category not found" });
      return reply.send(restored);
    },
  );
  app.delete(
    "/categories/:id",
    { preHandler: requireUser },
    async (req, reply) => {
      const userId = req.currentUser.id;

      const p = idParamSchema.safeParse(req.params);
      if (!p.success) {
        return reply.status(400).send({
          error: "Invalid request parameters",
          details: z.flattenError(p.error),
        });
      }

      const [deleted] = await db
        .delete(categories)
        .where(
          and(eq(categories.id, p.data.id), eq(categories.ownerId, userId)),
        )
        .returning();

      if (!deleted)
        return reply.status(404).send({ error: "Category not found" });
      return reply.status(204).send();
    },
  );
}
