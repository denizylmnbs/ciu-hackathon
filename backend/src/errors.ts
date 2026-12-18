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
  invalid_input: new ApiError(400, "invalid_input", "Gönderilen bilgileri kontrol et."),
  dorm_locked: new ApiError(409, "dorm_locked", "Yurt seçimini zaten yaptın."),
  goal_limit: new ApiError(409, "goal_limit", "Katkın hedefte kalan puanı aşıyor."),
  request_conflict: new ApiError(409, "request_conflict", "Bu işlem kimliği başka bir katkıda kullanıldı."),
  already_entered: new ApiError(409, "already_entered", "Bu çekilişe zaten katıldın."),
  lottery_closed: new ApiError(409, "lottery_closed", "Çekilişin katılım süresi doldu."),
  duplicate_report: new ApiError(409, "duplicate_report", "Aynı bildirimin inceleme bekliyor."),
  invalid_qr: new ApiError(404, "invalid_qr", "Geçersiz veya pasif QR kod."),
  cooldown: new ApiError(409, "cooldown", "Bu QR'ı kısa süre önce okuttun, biraz bekle."),
  daily_limit: new ApiError(409, "daily_limit", "Bu aktivite için günlük limite ulaştın."),
  insufficient: new ApiError(402, "insufficient", "EcoPoint bakiyen yetersiz."),
  out_of_stock: new ApiError(409, "out_of_stock", "Bu fişin stoğu tükendi."),
  not_found: new ApiError(404, "not_found", "Kayıt bulunamadı."),
  forbidden: new ApiError(403, "forbidden", "Bu işlem için yetkin yok."),
  event_not_started: new ApiError(409, "event_not_started", "Etkinlik henüz başlamadı."),
  event_expired: new ApiError(409, "event_expired", "Etkinliğin süresi doldu."),
  already_scanned: new ApiError(409, "already_scanned", "Bu etkinlikten zaten puan aldın."),
  phase_changed: new ApiError(409, "phase_changed", "Etkinlik durumu değişti. Listeyi yenile."),
  already_used: new ApiError(409, "already_used", "Bu fiş zaten kullanılmış. Ödülü verme."),
};

/** supabase-js `{ error }` -> ApiError. Bilinmeyen hata 500. */
export function fromDb(error: { message: string }): ApiError {
  return DB_ERRORS[error.message] ?? new ApiError(500, "db_error", "Veritabanı işlemi tamamlanamadı.");
}

export function sendError(reply: FastifyReply, e: unknown) {
  if (e instanceof ApiError) {
    return reply.status(e.status).send({ error: e.code, message: e.message });
  }
  if (e instanceof Error && "statusCode" in e && e.statusCode === 400) {
    return reply.status(400).send({ error: "invalid_input", message: "İstek biçimini kontrol et." });
  }
  return reply.status(500).send({ error: "internal", message: "Beklenmeyen bir hata oluştu." });
}
