import type { FastifyInstance } from "fastify";
import { requireAuth } from "../auth.js";
import { fromDb } from "../errors.js";
import { admin } from "../supabase.js";

function uuid(value: unknown): string {
  if (typeof value !== "string" || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value)) {
    throw fromDb({ message: "invalid_input" });
  }
  return value;
}

function reportText(value: unknown, max: number) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > max) {
    throw fromDb({ message: "invalid_input" });
  }
  return value.trim();
}

async function rpc(name: string, params: Record<string, unknown>) {
  const { data, error } = await admin.rpc(name, params);
  if (error) throw fromDb(error);
  return data;
}

type Body = Record<string, unknown>;
type Params = { id: string };
const fields = "id,location,description,status,createdAt:created_at";

export async function gameRoutes(app: FastifyInstance) {
  app.addHook("preHandler", requireAuth);
  app.get("/progress", req => rpc("eco_progress", { p_user: req.userId }));
  app.get("/dorms", () => rpc("dorm_wars", {}));
  app.put<{ Body: Body }>("/me/dorm", req =>
    rpc("choose_dorm", { p_user: req.userId, p_dorm: uuid(req.body?.dormId) }));

  app.get("/reports", async req => {
    const { data, error } = await admin.from("reports").select(fields)
      .eq("user_id", req.userId).order("created_at", { ascending: false }).limit(50);
    if (error) throw fromDb(error);
    return data;
  });

  app.post<{ Body: Body }>("/reports", async req => {
    const { data, error } = await admin.from("reports").insert({
      user_id: req.userId,
      location: reportText(req.body?.location, 120),
      description: reportText(req.body?.description, 500),
    }).select(fields).single();
    if (error?.code === "23505") throw fromDb({ message: "duplicate_report" });
    if (error) throw fromDb(error);
    return data;
  });

  app.get("/sponsors", async () => {
    const { data, error } = await admin.from("sponsor_goals").select("id,title,target,raised").order("target");
    if (error) throw fromDb(error);
    return data;
  });

  app.post<{ Params: Params; Body: Body }>("/sponsors/:id/contribute", req => {
    const points = req.body?.points;
    if (typeof points !== "number" || !Number.isInteger(points) || points < 1 || points > 2147483647) {
      throw fromDb({ message: "invalid_input" });
    }
    return rpc("contribute", {
      p_user: req.userId, p_goal: uuid(req.params.id), p_points: points, p_request: uuid(req.body.requestId),
    });
  });

  app.get("/lotteries", req => rpc("list_lotteries", { p_user: req.userId }));
  app.post<{ Params: Params }>("/lotteries/:id/enter", req =>
    rpc("enter_lottery", { p_user: req.userId, p_lottery: uuid(req.params.id) }));
}
