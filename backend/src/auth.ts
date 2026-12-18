import type { FastifyReply, FastifyRequest } from "fastify";
import { admin } from "./supabase.js";
import { ApiError, sendError } from "./errors.js";

declare module "fastify" {
  interface FastifyRequest {
    userId: string;
  }
}

/** preHandler: `Authorization: Bearer <supabase access_token>` dogrular, request.userId'yi doldurur. */
export async function requireAuth(req: FastifyRequest, reply: FastifyReply) {
  try {
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
    if (!token) throw new ApiError(401, "unauthorized", "Giriş yapmalısın.");
    const { data, error } = await admin.auth.getUser(token);
    if (error || !data.user) throw new ApiError(401, "unauthorized", "Oturum geçersiz, tekrar giriş yap.");
    req.userId = data.user.id;
  } catch (e) {
    return sendError(reply, e);
  }
}
