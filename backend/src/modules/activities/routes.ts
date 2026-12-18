import type { FastifyInstance } from "fastify";
import { requireAuth } from "../../auth.js";
import { notImplemented } from "../../errors.js";

// Sozlesme: docs/API.md "Aktivite / QR"
export async function activitiesRoutes(app: FastifyInstance) {
  app.addHook("preHandler", requireAuth);

  // GET /activities -> [{code, title, points}]
  // TODO: activity_types where is_active
  app.get("/activities", async (_req, reply) => notImplemented(reply, "activities"));

  // POST /activities/scan {qr} -> {awarded, newBalance, activity}
  // TODO: admin.rpc("scan_qr", {p_user: req.userId, p_qr: body.qr}); hata -> fromDb(error)
  //       (cooldown 409, invalid_qr 404, daily_limit 409). Mantik SQL fonksiyonunda, burada yazma.
  app.post("/activities/scan", async (_req, reply) => notImplemented(reply, "scan"));
}
