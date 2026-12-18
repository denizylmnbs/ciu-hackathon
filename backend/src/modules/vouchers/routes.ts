import type { FastifyInstance } from "fastify";
import { requireAuth } from "../../auth.js";
import { notImplemented } from "../../errors.js";

// Sozlesme: docs/API.md "Fisler"
export async function vouchersRoutes(app: FastifyInstance) {
  app.addHook("preHandler", requireAuth);

  // GET /vouchers -> [{id, reward:{id,title,type,cost,stock}, code, status}]
  // TODO: vouchers + rewards join (.select("id, code, status, reward:rewards(*)")), sadece req.userId'nin
  app.get("/vouchers", async (_req, reply) => notImplemented(reply, "vouchers"));

  // POST /vouchers/:id/use -> {status:"used"}
  // TODO: update status='used', used_at=now() where id & user_id & status='active'; satir yoksa 404/409
  app.post("/vouchers/:id/use", async (_req, reply) => notImplemented(reply, "voucher use"));
}
