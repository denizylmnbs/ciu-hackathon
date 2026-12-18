# backend

Node.js + TypeScript + Fastify (`0.0.0.0:3000`) + **Supabase** (Postgres + Auth). Sahip: Deniz.
Sözleşme: `../docs/API.md`. Plan, kurulum ve sıra: [`PLAN.md`](PLAN.md).

```bash
cp .env.example .env   # Supabase URL/key'lerini doldur
npm install
# Supabase SQL Editor'da supabase/migrations/ altındaki migration dosyalarını sırayla çalıştır
npm run seed && npm run dev
```
