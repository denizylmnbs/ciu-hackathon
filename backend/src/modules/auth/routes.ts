import type { FastifyInstance } from "fastify";
import { requireAuth } from "../../auth.js";
import { notImplemented } from "../../errors.js";

// Sozlesme: docs/API.md "Auth"
export async function authRoutes(app: FastifyInstance) {
  // POST /auth/register {email,password,name} -> {token,user}
  // TODO: admin.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{name}})
  //       sonra anon.auth.signInWithPassword -> token = session.access_token
  //       user = {id,email,name}. Mevcut email -> 409 "email_taken".
  app.post("/auth/register", async (_req, reply) => notImplemented(reply, "register"));

  // POST /auth/login {email,password} -> {token,user}
  // TODO: anon.auth.signInWithPassword; hata -> 401 "invalid_credentials"
  app.post("/auth/login", async (_req, reply) => notImplemented(reply, "login"));

  // GET /me -> {user, balance}
  // TODO: profiles'tan user + admin.rpc("get_balance", {p_user})
  app.get("/me", { preHandler: requireAuth }, async (_req, reply) => notImplemented(reply, "me"));
}
