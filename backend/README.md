# backend

Node.js + TypeScript + Fastify (`0.0.0.0:3000`) + **Supabase** (Postgres + Auth). Sahip: Deniz.
Sözleşme: `../docs/API.md`. Plan, kurulum ve sıra: [`PLAN.md`](PLAN.md).

```bash
cp .env.example .env   # Supabase URL/key'lerini doldur
npm ci
# Supabase SQL Editor'da supabase/migrations/ altındaki migration dosyalarını sırayla çalıştır
npm run seed && npm run dev
```

Kurulu projede `backend/` dizininden `npm start` yeterli. `SUPABASE_URL` proje kök adresidir. Anahtarlar yalnızca backend'in yerel `.env` dosyasında tutulur.

Telefon ve bilgisayarı aynı ağa bağla. Telefonda `http://<Wi-Fi-IP>:3000/health` açıldığında `{"ok":true}` dönmeli. Expo için `mobile/src/config.ts` içinde `USE_MOCKS = false` ve `API_URL = "http://<Wi-Fi-IP>:3000/api"` kullan.

[Aktiviteler, QR değerleri ve puanlar](../docs/PRODUCT.md) · [Demo akışı ve arıza onayı](PLAN.md)
