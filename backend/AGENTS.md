# backend/ — Node.js + TypeScript + Fastify + Supabase (Postgres + Auth)

Kök `AGENTS.md` geçerlidir. Sahip: **Deniz** (tamamı). Tüketici: `mobile/` (Alp) — sözleşme `docs/API.md`. Plan: `PLAN.md`.

## Modüller
`src/modules/`: `auth`, `points`, `activities`, `rewards`, `vouchers` (route'lar). Şema/iş mantığı: `supabase/migrations/`. `src/seed.ts`.
Mobil ekip mock'la ilerliyor: **önce `auth`, `points`, `activities/scan`, `rewards`/`redeem`** ve `seed`'i çıkar ki Alp erken bağlansın.

## Kurallar
- Endpoint'ler **`docs/API.md`** ile birebir aynı olmalı (yol, alan adı, hata kodu). Değiştireceksen önce API.md.
- Sunucu `0.0.0.0:3000`'de dinler (telefon erişsin). CORS açık. Port env'den.
- DB'ye sadece backend erişir (`service_role`). RLS açık, policy yok. **`SUPABASE_SERVICE_ROLE_KEY` mobile'a/commit'e girmez.**
- Auth Supabase Auth'tur; `token` = Supabase `access_token`. Şifre/JWT'yi kendin yönetme.
- Puan yazma işlemleri sadece `scan_qr` / `redeem_reward` SQL fonksiyonlarında (tek transaction); bakiye = `SUM(delta)` (`get_balance`). Route'lara iş mantığı yazma, `admin.rpc(...)` çağır.
- Aktivite listesi henüz kesin değil → `seed` ile örnek veri bas, koda sabit gömme.
- Hata formatı: `{ "error": "kod", "message": "Türkçe okunur mesaj" }` (`src/errors.ts`).
- `.env` commit'lenmez; `.env.example` güncel.
- Demo için: `npm run seed` ile tek komutta temiz veri kurulabilmeli.

## Çalıştırma
`cp .env.example .env && npm install && npm run seed && npm run dev`
