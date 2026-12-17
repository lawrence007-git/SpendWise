import "dotenv/config"; // FIRST line: loads .env so the settings exist
import cors from "@fastify/cors";
import { clerkPlugin } from "@clerk/fastify";

import { requireUser } from "./auth/requireUser.js";
import { accountRoutes } from "./routes/account.js";
import { transactionRoutes } from "./routes/transaction.js";
import { categoryRoutes } from "./routes/category.js";
import { budgetRoutes } from "./routes/budget.js";
import { reportRoutes } from "./routes/reports.js";
import Fastify, { type FastifyError } from "fastify";

const app = Fastify({ logger: true });

app.setErrorHandler((err: FastifyError, req, reply) => {
  req.log.error(err);
  const status = err.statusCode && err.statusCode < 500 ? err.statusCode : 500;
  reply.status(status).send({
    error: status === 500 ? "Internal server error" : err.message,
  });
});

await app.register(cors, {
  origin: process.env.APP_ORIGIN ?? "http://localhost:3000",
  allowedHeaders: ["Content-Type", "Authorization"],
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
});
await app.register(clerkPlugin);

await app.register(
  async (api) => {
    api.get("/health", async () => ({ ok: true }));
    api.get("/me", { preHandler: requireUser }, async (req) => req.currentUser);
    await api.register(accountRoutes);
    await api.register(transactionRoutes);
    await api.register(categoryRoutes);
    await api.register(budgetRoutes);
    await api.register(reportRoutes);
  },
  { prefix: "/api" },
);

await app.ready();

app.listen(
  { port: Number(process.env.PORT ?? 4000), host: "0.0.0.0" },
  (err) => {
    if (err) {
      app.log.error(err);
      process.exit(1);
    }
  },
);
