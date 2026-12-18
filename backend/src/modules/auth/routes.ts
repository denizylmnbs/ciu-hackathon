import type { FastifyInstance } from "fastify";
import { requireAuth } from "../../auth.js";
import { admin, anon } from "../../supabase.js";
import { ApiError, fromDb } from "../../errors.js";

type Body = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

async function getProfile(id: string) {
  const { data, error } = await admin.from("profiles").select("id, email, name, faculty, role, public_id").eq("id", id).single();
  if (error || !data) throw new ApiError(404, "not_found", "Kullanıcı bulunamadı.");
  return data;
}

async function signIn(email: string, password: string) {
  const { data, error } = await anon.auth.signInWithPassword({ email, password });
  if (error || !data.session) throw new ApiError(401, "invalid_credentials", "E-posta veya şifre hatalı.");
  const p = await getProfile(data.user.id);
  return { token: data.session.access_token, user: { id: p.id, email: p.email, name: p.name } };
}

// Sozlesme: docs/API.md "Auth"
export async function authRoutes(app: FastifyInstance) {
  // POST /auth/register {email,password,name} -> {token,user}
  app.post("/auth/register", async (req) => {
    const b = (req.body ?? {}) as Body;
    const email = str(b.email).toLowerCase();
    const password = str(b.password);
    const name = str(b.name);
    if (!email.includes("@") || !name) throw new ApiError(400, "invalid_input", "E-posta ve isim zorunlu.");
    if (password.length < 6) throw new ApiError(400, "weak_password", "Şifre en az 6 karakter olmalı.");

    const { error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name },
    });
    if (error) {
      if (/already|registered|exists/i.test(error.message)) {
        throw new ApiError(409, "email_taken", "Bu e-posta ile zaten kayıt var.");
      }
      throw new ApiError(400, "register_failed", error.message);
    }
    return signIn(email, password);
  });

  // POST /auth/login {email,password} -> {token,user}
  app.post("/auth/login", async (req) => {
    const b = (req.body ?? {}) as Body;
    return signIn(str(b.email).toLowerCase(), str(b.password));
  });

  // GET /me -> {user:{id,email,name,role,publicId}, balance}
  app.get("/me", { preHandler: requireAuth }, async (req) => {
    const p = await getProfile(req.userId);
    const { data, error } = await admin.rpc("get_balance", { p_user: req.userId });
    if (error) throw fromDb(error);
    return {
      user: { id: p.id, email: p.email, name: p.name, role: p.role, publicId: p.public_id },
      balance: data as number,
    };
  });
}
