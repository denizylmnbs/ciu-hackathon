# Backend planı (Deniz) — Supabase

Sözleşme **değişmedi**: mobil (Alp) hâlâ `docs/API.md`'ye konuşur. İçeride SQLite yerine **Supabase (Postgres + Auth)** var.

## Mimari
```
Mobil ──HTTP──> Fastify (0.0.0.0:3000, /api)  ──service_role──>  Supabase
                 • JWT doğrulama (supabase auth.getUser)           • Auth (kullanıcılar, şifre hash, JWT)
                 • ince route katmanı                              • Postgres (tablolar + RPC fonksiyonları)
```
- **Neden Fastify kaldı?** Mobil `/api/...` REST sözleşmesine göre yazıldı; hata formatı ve yollar aynı kalsın, Alp'in kodu değişmesin.
- **Auth:** Supabase Auth. `token` = Supabase `access_token` (JWT). bcrypt/JWT secret yönetimi yok.
- **Puan mantığı sunucuda:** `scan_qr` ve `redeem_reward` Postgres fonksiyonları, tek transaction + kullanıcı bazlı advisory lock (çift tarama / çift harcama olmaz). Route'lar sadece `admin.rpc(...)` çağırır.
- **Güvenlik:** tablolarda RLS açık, policy yok → `anon key` ile hiçbir şey okunamaz. `SERVICE_ROLE_KEY` yalnızca backend `.env`'inde, mobile'a verilmez.

## Dosya yapısı
```
backend/
  supabase/migrations/0001_init.sql   şema + RLS + get_balance/scan_qr/redeem_reward/leaderboard
  src/server.ts                       Fastify, /health, /api prefix
  src/config.ts · supabase.ts         env, admin & anon client
  src/auth.ts                         requireAuth preHandler (request.userId)
  src/errors.ts                       ApiError, DB hata kodu -> HTTP eşlemesi, 501 helper
  src/seed.ts                         npm run seed (idempotent)
  src/modules/{auth,points,activities,rewards,vouchers}/routes.ts   ← STUB'lar (TODO yorumları içinde)
```
Hazır olan: sunucu, auth middleware, hata eşlemesi, şema, seed, **`GET /points/balance` (referans örnek)**. Geri kalan her route 501 döner.

## Kurulum (ilk 15 dk)
1. supabase.com → New project (bölge: Frankfurt). DB parolasını not et.
2. Authentication → Providers → Email: **"Confirm email" KAPALI** (yoksa kayıt sonrası giriş yapılamaz).
   Authentication → Settings → **JWT expiry**'yi uzat (örn. 86400); mobilde refresh yazmıyoruz.
3. SQL Editor → `supabase/migrations/0001_init.sql` içeriğini yapıştır → Run.
4. Project Settings → API: `URL`, `anon`, `service_role` → `backend/.env` (`cp .env.example .env`).
5. `npm install && npm run seed && npm run dev` → `curl localhost:3000/health`.
6. IP'ni bul (`ipconfig` / `ifconfig`), Alp'e `http://<IP>:3000/api` ver. Windows'ta güvenlik duvarında 3000'e izin ver.

## Sıra (MVP dilimi — mobil bu sırayla bağlanır)
| # | Endpoint | Not | Durum |
|---|----------|-----|-------|
| 0 | `GET /health`, `GET /points/balance` | iskelette hazır | ✅ |
| 1 | `POST /auth/register`, `/auth/login`, `GET /me` | `admin.auth.admin.createUser` (email_confirm:true) + `anon.auth.signInWithPassword` | ✅ yazıldı, DB ile test edilmedi |
| 2 | `GET /activities`, `POST /activities/scan` | `rpc("scan_qr")`, body `{qr}` = `qr_codes.secret` | ✅ yazıldı, DB ile test edilmedi |
| 3 | `GET /rewards`, `POST /rewards/:id/redeem` | `rpc("redeem_reward")` | ✅ yazıldı, DB ile test edilmedi |
| 4 | `GET /vouchers`, `POST /vouchers/:id/use` | join `rewards`, `status='used'` | ✅ yazıldı, DB ile test edilmedi |
| 5 | `GET /points/history` | `point_ledger` → camelCase (`createdAt`) | ✅ yazıldı, DB ile test edilmedi |
| 6 | `GET /leaderboard` | `rpc("leaderboard")` (zaman kalırsa) | ✅ yazıldı, DB ile test edilmedi |

Her adımdan sonra `curl` ile doğrula, sonra Alp'e haber ver. Alan adlarını `docs/API.md` ile birebir tut (özellikle `camelCase`).

## Hata kodu eşlemesi (`src/errors.ts`)
| SQL `raise exception` | HTTP | `error` |
|---|---|---|
| `invalid_qr` | 404 | invalid_qr |
| `cooldown` | 409 | cooldown *(API.md'de var)* |
| `daily_limit` | 409 | daily_limit |
| `insufficient` | 402 | insufficient *(API.md'de var)* |
| `out_of_stock` | 409 | out_of_stock |
| `not_found` | 404 | not_found |

`invalid_qr`, `daily_limit`, `out_of_stock` API.md'de yazılı değil → mobil bilsin diye API.md'ye ekle (aynı commit).

## Hızlı test
```bash
B=http://localhost:3000/api
TOKEN=$(curl -s -X POST $B/auth/register -H 'content-type: application/json' \
  -d '{"email":"a@b.com","password":"123456","name":"Test"}' | jq -r .token)
curl -s -H "authorization: Bearer $TOKEN" $B/points/balance
curl -s -X POST -H "authorization: Bearer $TOKEN" -H 'content-type: application/json' \
  -d '{"qr":"ECO-RECYCLE-001"}' $B/activities/scan
```

## Riskler / notlar
- Supabase **internet gerektirir** (lokal hosting kuralı sadece Fastify için geçerli). Demo Wi-Fi'ı internetli olmalı; yedek: telefon hotspot'u.
- `supabase.co`'ya erişim yoksa yedek plan: Supabase CLI ile lokal (`supabase start`, Docker gerekir) — URL/key'ler değişir, kod aynı kalır.
- Aktivite listesi TBD: değişirse `src/seed.ts` içindeki `activities` dizisini düzenle, `npm run seed` tekrar çalıştır.
- QR üretimi: seed çıktısındaki `ECO-...-001` metinlerini bir QR üretici ile PNG yap (sunum/demo için bastır/ekrana koy).
- Feature freeze 14:00. Zaman kalırsa: rotating QR token, rozet/seviye.
