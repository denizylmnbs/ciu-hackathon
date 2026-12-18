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
  },
  { prefix: "/api" },
);

await app.listen({ host: config.host, port: config.port });
