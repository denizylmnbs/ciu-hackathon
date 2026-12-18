import type { FastifyInstance } from "fastify";
import { requireAuth } from "../../auth.js";
import { admin } from "../../supabase.js";
import { fromDb } from "../../errors.js";

// Sozlesme: docs/API.md "EcoPoint"
export async function pointsRoutes(app: FastifyInstance) {
  app.addHook("preHandler", requireAuth);

  // GET /points/balance -> {balance}
  app.get("/points/balance", async (req) => {
    const { data, error } = await admin.rpc("get_balance", { p_user: req.userId });
    if (error) throw fromDb(error);
    return { balance: data as number };
  });

  // GET /points/history?limit=20 -> [{id, delta, reason, createdAt}]
  app.get("/points/history", async (req) => {
    const q = req.query as { limit?: string };
    const limit = Math.min(Math.max(Number(q.limit) || 20, 1), 100);
    const { data, error } = await admin
      .from("point_ledger")
      .select("id, delta, reason, created_at")
      .eq("user_id", req.userId)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw fromDb(error);
    return data.map((r) => ({ id: String(r.id), delta: r.delta, reason: r.reason, createdAt: r.created_at }));
  });

  // GET /leaderboard?scope=global|faculty -> haftalik siralama [{publicId, name, points, rank, gap}]
  // scope=faculty: kendi fakultesi; fakultesi yoksa tum kampus. Sadece ogrenciler, sadece kazanilan puan.
  app.get("/leaderboard", async (req) => {
    const q = req.query as { scope?: string };
    let faculty: string | null = null;
    if (q.scope === "faculty") {
      const { data } = await admin.from("profiles").select("faculty").eq("id", req.userId).single();
      faculty = data?.faculty ?? null;
    }
    const { data, error } = await admin.rpc("weekly_board", { p_faculty: faculty });
    if (error) throw fromDb(error);
    return (data as { publicId: string; name: string; points: number; rank: number; gap: number | null }[]).map(
      (r) => ({
        publicId: r.publicId,
        name: r.name,
        points: Number(r.points),
        rank: Number(r.rank),
        gap: r.gap === null ? null : Number(r.gap),
      }),
    );
  });
}
