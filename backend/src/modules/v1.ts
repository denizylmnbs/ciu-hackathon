import type { FastifyInstance } from "fastify";
import { requireAuth } from "../auth.js";
import { ApiError, fromDb } from "../errors.js";
import { admin } from "../supabase.js";

// Sozlesme: docs/API.md "v1". Is mantigi ve yetki kontrolleri supabase/migrations/0006_v1.sql icinde.
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

/** Gecersiz bicimdeki kimlik = kayit yok (404), 500 degil. */
function id(value: unknown, message: string) {
  if (typeof value !== "string" || !UUID.test(value)) throw new ApiError(404, "not_found", message);
  return value;
}

function time(value: unknown) {
  const ms = typeof value === "string" ? Date.parse(value) : NaN;
  if (!Number.isFinite(ms)) {
    throw new ApiError(400, "invalid_input", "Geçerli bir başlangıç ve daha ileri bir bitiş gir.");
  }
  return new Date(ms).toISOString();
}

async function rpc(name: string, params: Record<string, unknown>) {
  const { data, error } = await admin.rpc(name, params);
  if (error) throw fromDb(error);
  return data;
}

type Body = Record<string, unknown> | undefined;
type Params = { id: string };

export async function v1Routes(app: FastifyInstance) {
  app.addHook("preHandler", requireAuth);

  app.get("/me/energy", (req) => rpc("room_energy", { p_user: req.userId }));

  // GET /competition?scope=global|faculty -> {weekEndsAt, top, me, dorm, contribution, previousWinners}
  app.get("/competition", (req) =>
    rpc("competition", { p_user: req.userId, p_faculty_scope: (req.query as { scope?: string }).scope === "faculty" }));

  // GET /profiles/:publicId -> {name, points, activities:[{title, createdAt}]}
  app.get<{ Params: Params }>("/profiles/:id", (req) =>
    rpc("public_profile", { p_public: id(req.params.id, "Profil bulunamadı.") }));

  // Organizator etkinlikleri
  app.get("/events", (req) => rpc("list_events", { p_user: req.userId }));
  app.get<{ Params: Params }>("/events/:id", (req) =>
    rpc("get_event", { p_user: req.userId, p_event: id(req.params.id, "Etkinlik bulunamadı.") }));
  app.post<{ Body: Body }>("/events", (req) => {
    const code = req.body?.activityCode;
    if (typeof code !== "string" || !code.trim()) throw new ApiError(400, "invalid_input", "Aktivite seç.");
    return rpc("create_event", {
      p_user: req.userId,
      p_code: code.trim(),
      p_start: time(req.body?.startsAt),
      p_end: time(req.body?.endsAt),
    });
  });

  // Ogrenci: katildigi etkinlikler ve etkinlik bildirimleri
  app.get("/me/events", (req) => rpc("my_events", { p_user: req.userId }));
  app.get("/me/notifications", (req) => rpc("inbox", { p_user: req.userId }));
  app.put<{ Params: Params; Body: Body }>("/me/notifications/:id/read", (req) => {
    const phase = req.body?.phase;
    if (phase !== "upcoming" && phase !== "started") {
      throw new ApiError(400, "invalid_input", "Bildirim aşaması geçersiz.");
    }
    return rpc("read_notification", {
      p_user: req.userId,
      p_event: id(req.params.id, "Etkinlik artık görünmüyor."),
      p_phase: phase,
    });
  });
}
