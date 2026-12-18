# backend/ — Node.js + TypeScript + Fastify + SQLite

Kök `AGENTS.md` geçerlidir. İki sahip: **Alp** ve **Deniz**, aynı `backend` branch'i. Çakışmayı azaltmak için modül bazlı böl.

## Bölüşüm
- Alp: `src/modules/auth`, `users`, `points` (ledger, bakiye, geçmiş, liderlik)
- Deniz: `src/modules/activities` (QR tarama), `rewards`, `vouchers`, `seed`
- Ortak: `src/db` (şema/migration), `src/app.ts`, `docs/API.md`. Şema değişikliğini diğerine haber ver.

## Kurallar
- Endpoint'ler **`docs/API.md`** ile birebir aynı olmalı (yol, alan adı, hata kodu). Değiştireceksen önce API.md.
- Sunucu `0.0.0.0:3000`'de dinler (telefon erişsin). CORS açık. Port/DB yolu env'den.
- Puan yazma işlemleri tek yerden: `points` servisi `point_ledger`'a satır ekler; bakiye = `SUM(delta)`.
  Fiş alma işlemi (bakiye kontrol + düşme + stok + voucher) **tek transaction** olmalı.
- QR tarama: `activity_types`'tan puan/cooldown/günlük limit oku; aynı kullanıcı + aynı QR için cooldown uygula (`409`).
- Aktivite listesi henüz kesin değil → `seed` ile örnek veri bas, koda sabit gömme.
- Hata formatı: `{ "error": "kod", "message": "Türkçe okunur mesaj" }`.
- Şifreler hash'li (bcrypt/argon2). JWT secret `.env`'de. `.env`, `*.sqlite` commit'lenmez; `.env.example` güncel.
- Demo için: `npm run seed` ile tek komutta temiz veri kurulabilmeli.

## Çalıştırma
`npm install && npm run seed && npm run dev`
