import type { FastifyInstance } from "fastify";
import { requireAuth } from "../../auth.js";
import { admin } from "../../supabase.js";
import { fromDb } from "../../errors.js";

// Sozlesme: docs/API.md "Fisler"
export async function rewardsRoutes(app: FastifyInstance) {
  app.addHook("preHandler", requireAuth);

  // GET /rewards -> [{id, title, type, cost, stock}]
  app.get("/rewards", async () => {
    const { data, error } = await admin
      .from("rewards")
      .select("id, title, type, cost, stock")
      .eq("is_active", true)
      .order("cost", { ascending: true });
    if (error) throw fromDb(error);
    return data;
  });

  // POST /rewards/:id/redeem -> {voucher:{id,code}, newBalance}
  app.post("/rewards/:id/redeem", async (req) => {
    const { id } = req.params as { id: string };
    const { data, error } = await admin.rpc("redeem_reward", { p_user: req.userId, p_reward: id });
    if (error) throw fromDb(error.code === "22P02" ? { message: "not_found" } : error); // gecersiz uuid
    return data;
  });
}
