import Fastify from "fastify";
import cors from "@fastify/cors";
import { config } from "./config.js";
import { sendError } from "./errors.js";
import { authRoutes } from "./modules/auth/routes.js";
import { pointsRoutes } from "./modules/points/routes.js";
import { activitiesRoutes } from "./modules/activities/routes.js";
import { rewardsRoutes } from "./modules/rewards/routes.js";
import { vouchersRoutes } from "./modules/vouchers/routes.js";
import { gameRoutes } from "./modules/game.js";
import { v1Routes } from "./modules/v1.js";
import { admin } from "./supabase.js";

const app = Fastify({ logger: true });

await app.register(cors, { origin: true });
app.setErrorHandler((e, _req, reply) => sendError(reply, e));

app.get("/health", async () => ({ ok: true }));

await app.register(
  async (api) => {
    // The Expo client also sends a JSON header for empty redeem, use and enter requests.
    api.addHook("onRequest", async req => {
      if (req.method === "POST" && req.headers["content-length"] === "0") {
        delete req.headers["content-type"];
      }
    });
    await api.register(authRoutes);
    await api.register(pointsRoutes);
    await api.register(activitiesRoutes);
    await api.register(rewardsRoutes);
    await api.register(vouchersRoutes);
    await api.register(gameRoutes);
    await api.register(v1Routes);
  },
  { prefix: "/api" },
);

await app.listen({ host: config.host, port: config.port });

// Startup check: warn loudly when the database misses the newest migrations.
const { error: schemaError } = await admin.rpc("weekly_board", { p_faculty: null, p_start: null });
if (schemaError) {
  app.log.error(
    `Veritabanı şeması eksik ya da erişilemiyor (${schemaError.message}). ` +
      "backend/ içinde `npm run migrate` çalıştır (ya da SQL Editor'da 0006 ve 0007 dosyalarını uygula).",
  );
}
