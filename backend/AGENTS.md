# backend/ — Node.js + TypeScript + Fastify + SQLite

Kök `AGENTS.md` geçerlidir. Sahip: **Deniz** (tamamı). Tüketici: `mobile/` (Alp) — sözleşme `docs/API.md`.

## Modüller
`src/modules/`: `auth`, `users`, `points`, `activities`, `rewards`, `vouchers`, `seed`. Şema: `src/db`.
Mobil ekip mock'la ilerliyor: **önce `auth`, `points`, `activities/scan`, `rewards`/`redeem`** ve `seed`'i çıkar ki Alp erken bağlansın.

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
