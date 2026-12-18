# backend (Alp + Deniz)

Node.js + TypeScript + Fastify + SQLite. **Lokal çalışır**, `0.0.0.0:3000`.

Bölüşüm (ayrı modüller, çakışma az olsun):
- `src/modules/auth`, `users`, `points` → Alp
- `src/modules/activities`, `rewards`, `vouchers`, `seed` → Deniz

Ortak: `src/db` (şema). Şema değişikliğini diğerine haber ver.
