# backend (Alp + Deniz)

Node.js + TypeScript. Önerilen: Fastify + Prisma + SQLite (demo) / PostgreSQL.

Bölüşüm (çakışmayı önlemek için ayrı modüller):
- `src/modules/auth`, `users`, `points`  → **Alp**
- `src/modules/activities`, `rewards`, `partner`, `seed` → **Deniz**

Ortak: `src/db` (şema) — şema değişikliğini diğerine haber ver.
Env: `.env.example` dosyasını kopyala.
