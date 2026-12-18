import type { FastifyInstance } from "fastify";
import { requireAuth } from "../../auth.js";
import { admin } from "../../supabase.js";
import { ApiError, fromDb } from "../../errors.js";

// Sozlesme: docs/API.md "Aktivite / QR"
export async function activitiesRoutes(app: FastifyInstance) {
  app.addHook("preHandler", requireAuth);

  // GET /activities -> [{code, title, points}]
  app.get("/activities", async () => {
    const { data, error } = await admin
      .from("activity_types")
      .select("code, title, points, verification")
      .eq("is_active", true)
      .order("points", { ascending: false });
    if (error) throw fromDb(error);
    return data;
  });

  // POST /activities/scan {qr} -> {awarded, newBalance, activity}
  app.post("/activities/scan", async (req) => {
    const qr = typeof (req.body as { qr?: unknown } | null)?.qr === "string" ? (req.body as { qr: string }).qr.trim() : "";
    if (!qr) throw new ApiError(400, "invalid_input", "QR içeriği boş.");
    const { data, error } = await admin.rpc("scan_qr", { p_user: req.userId, p_qr: qr });
    if (error) throw fromDb(error);
    return data;
  });
}
