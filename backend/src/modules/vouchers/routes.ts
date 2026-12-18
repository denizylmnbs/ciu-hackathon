import type { FastifyInstance } from "fastify";
import { requireAuth } from "../../auth.js";
import { admin } from "../../supabase.js";
import { ApiError, fromDb } from "../../errors.js";

// Sozlesme: docs/API.md "Fisler"
export async function vouchersRoutes(app: FastifyInstance) {
  app.addHook("preHandler", requireAuth);

  // GET /vouchers -> [{id, reward:{id,title,type,cost,stock}, code, status}]
  app.get("/vouchers", async (req) => {
    const { data, error } = await admin
      .from("vouchers")
      .select("id, code, status, reward:rewards(id, title, type, cost, stock)")
      .eq("user_id", req.userId)
      .order("created_at", { ascending: false });
    if (error) throw fromDb(error);
    return data;
  });

  // POST /vouchers/:id/use -> {status:"used"}
  app.post("/vouchers/:id/use", async (req) => {
    const { id } = req.params as { id: string };
    const { data, error } = await admin
      .from("vouchers")
      .update({ status: "used", used_at: new Date().toISOString() })
      .eq("id", id)
      .eq("user_id", req.userId)
      .eq("status", "active")
      .select("id");
    if (error) throw error.code === "22P02" ? new ApiError(404, "not_found", "Fiş bulunamadı.") : fromDb(error);
    if (data.length === 0) {
      const { data: v } = await admin.from("vouchers").select("status").eq("id", id).eq("user_id", req.userId).maybeSingle();
      if (!v) throw new ApiError(404, "not_found", "Fiş bulunamadı.");
      throw new ApiError(409, "already_used", "Bu fiş zaten kullanılmış.");
    }
    return { status: "used" };
  });
}
