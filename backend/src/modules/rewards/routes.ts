import type { FastifyInstance } from "fastify";
import { requireAuth } from "../../auth.js";
import { notImplemented } from "../../errors.js";

// Sozlesme: docs/API.md "Fisler"
export async function rewardsRoutes(app: FastifyInstance) {
  app.addHook("preHandler", requireAuth);

  // GET /rewards -> [{id, title, type, cost, stock}]
  // TODO: rewards where is_active order by cost
  app.get("/rewards", async (_req, reply) => notImplemented(reply, "rewards"));

  // POST /rewards/:id/redeem -> {voucher:{id,code}, newBalance}
  // TODO: admin.rpc("redeem_reward", {p_user, p_reward: id}); insufficient -> 402
  app.post("/rewards/:id/redeem", async (_req, reply) => notImplemented(reply, "redeem"));
}
