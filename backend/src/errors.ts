import type { FastifyReply } from "fastify";

/** docs/API.md hata formati: { error, message } */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

// Postgres fonksiyonlari `raise exception '<kod>'` ile bu kodlari firlatir (bkz. supabase/migrations).
const DB_ERRORS: Record<string, ApiError> = {
  invalid_qr: new ApiError(404, "invalid_qr", "Geçersiz veya pasif QR kod."),
  cooldown: new ApiError(409, "cooldown", "Bu QR'ı kısa süre önce okuttun, biraz bekle."),
  daily_limit: new ApiError(409, "daily_limit", "Bu aktivite için günlük limite ulaştın."),
  insufficient: new ApiError(402, "insufficient", "EcoPoint bakiyen yetersiz."),
  out_of_stock: new ApiError(409, "out_of_stock", "Bu fişin stoğu tükendi."),
  not_found: new ApiError(404, "not_found", "Kayıt bulunamadı."),
};

/** supabase-js `{ error }` -> ApiError. Bilinmeyen hata 500. */
export function fromDb(error: { message: string }): ApiError {
  return DB_ERRORS[error.message] ?? new ApiError(500, "db_error", error.message);
}

export function sendError(reply: FastifyReply, e: unknown) {
  if (e instanceof ApiError) {
    return reply.status(e.status).send({ error: e.code, message: e.message });
  }
  return reply.status(500).send({ error: "internal", message: "Beklenmeyen bir hata oluştu." });
}

export const notImplemented = (reply: FastifyReply, what: string) =>
  reply.status(501).send({ error: "not_implemented", message: `TODO: ${what}` });
