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

  // POST /vouchers/:id/use -> 403. v1: fisi ogrenci tuketemez, gorevli /vouchers/confirm ile onaylar.
  app.post("/vouchers/:id/use", async () => {
    throw new ApiError(403, "forbidden", "Fişi yalnız görevli onaylayabilir.");
  });

  // POST /vouchers/preview {code} -> {reward:{title,type}, status}   (sadece gorevli; fisi tuketmez)
  app.post("/vouchers/preview", async (req) =>
    rpc("voucher_preview", { p_user: req.userId, p_code: code(req.body) }));

  // POST /vouchers/confirm {code} -> {status:"used"}   (sadece gorevli; 409 already_used)
  app.post("/vouchers/confirm", async (req) =>
    rpc("voucher_confirm", { p_user: req.userId, p_code: code(req.body) }));
}

function code(body: unknown) {
  const value = (body as { code?: unknown } | null)?.code;
  if (typeof value !== "string" || !value.trim() || value.length > 64) {
    throw new ApiError(400, "invalid_input", "Fiş kodu boş veya geçersiz.");
  }
  return value.trim();
}

async function rpc(name: string, params: Record<string, unknown>) {
  const { data, error } = await admin.rpc(name, params);
  if (error) throw fromDb(error);
  return data;
}
