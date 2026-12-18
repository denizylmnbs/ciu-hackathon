import type { FastifyInstance } from "fastify";
import { requireAuth } from "../../auth.js";
import { admin } from "../../supabase.js";
import { fromDb, notImplemented } from "../../errors.js";

// Sozlesme: docs/API.md "EcoPoint"
export async function pointsRoutes(app: FastifyInstance) {
  app.addHook("preHandler", requireAuth);

  // GET /points/balance -> {balance}   (REFERANS ORNEK: calisiyor, digerleri bunu taklit etsin)
  app.get("/points/balance", async (req) => {
    const { data, error } = await admin.rpc("get_balance", { p_user: req.userId });
    if (error) throw fromDb(error);
    return { balance: data as number };
  });

  // GET /points/history?limit=20 -> [{id, delta, reason, createdAt}]
  // TODO: point_ledger order by created_at desc limit; alanlari camelCase'e cevir
  app.get("/points/history", async (_req, reply) => notImplemented(reply, "history"));

  // GET /leaderboard?scope=faculty -> [{rank, name, points}]
  // TODO: scope=faculty ise kullanicinin profiles.faculty'si ile admin.rpc("leaderboard",{p_faculty}); aksi halde null
  app.get("/leaderboard", async (_req, reply) => notImplemented(reply, "leaderboard"));
}
