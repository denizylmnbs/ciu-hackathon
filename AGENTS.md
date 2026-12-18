# AGENTS.md — EcoCampus ortak plan

Bu dosya, repoda çalışan tüm AI ajanlarının (Claude Code, Codex, Cursor vb.) uyması gereken **tek ortak plandır**.
Kaynak gerçekler: `README.md`, `docs/PRODUCT.md`, `docs/ARCHITECTURE.md`, `docs/API.md`, `docs/TASKS.md`. Çelişki olursa bunlar kazanır.

## Proje
Kampüs için gamify mobil uygulama. Kullanıcı sürdürülebilir aktivite yapar (QR okutur) → **EcoPoint** kazanır →
puanla **yemek fişi / çamaşırhane fişi** alır. İşletme entegrasyonu, ödeme, push bildirim **yok**.
Platform: Android + iOS. **Teslim 15:15, sunum dahil.** Hackathon: hız > mükemmellik.

## Sabit kararlar (değiştirme, önce takıma sor)
- Mobil: **Expo + React Native + TypeScript** (tek kod tabanı). Native ve Flutter yok.
- Backend: **Node.js + TypeScript + Fastify + Supabase (Postgres + Auth)**. Fastify **lokal**, `0.0.0.0:3000`, aynı Wi-Fi; DB/Auth Supabase bulutunda.
- İletişim sözleşmesi: **`docs/API.md`**. Endpoint/alan değişecekse **önce API.md'yi güncelle**, sonra kodla.
- Puan işlemleri sadece sunucuda yapılır. Bakiye = `point_ledger` toplamı. İstemciye güvenme.
- EcoPoint aktivite listesi henüz belli değil: aktiviteleri **koda gömme**, `activity_types` tablosundan oku.

## Ekip ve sahiplik
| Kişi | Alan | Branch |
|------|------|--------|
| Alp | `mobile/` — Expo uygulaması (iskelet hazır, bkz. `mobile/PLAN.md`). Codex kullanıyor | `mobile` |
| Deniz | `backend/` — tamamı: auth, points, activities/QR, rewards, vouchers, seed | `backend` |
| Ali | UI/UX (`design/`); kodlamayı bilmiyor: tasarım çıktıları `theme.ts`/`ui.tsx`'e Alp tarafından işlenir | `design` |
| Hepsi | `docs/` — sunum, içerik | `docs` |

Kendi alanın dışındaki dosyaları değiştirme. Gerekirse sahibine bırakılacak not/issue yaz.
`docs/API.md` backend (Deniz) ile mobil (Alp) arasındaki **tek sözleşmedir**: değiştirirsen aynı commit'te `mobile/src/api/types.ts` / backend'i de uyumla ve commit mesajına yaz.

## Git kuralları
- Branch'ler: `main` (çalışan), `mobile`, `backend`, `design`, `docs`. Kendi alan branch'inde çalış.
- `main`'e **doğrudan push yok**; alan branch'inden PR ile. Force-push yok, başkasının commit'ini ezme.
- Commit'ten önce `git pull --rebase` (özellikle `mobile`/`backend`).
- Küçük, sık commit. Mesaj: `alan: ne yapıldı` (örn. `backend: add /points/balance`).
- Secret/`.env`, `*.sqlite` commit'leme. `.env.example` güncel tut.

## Çalışma ilkeleri
- Önce çalışan en küçük dilim (MVP): giriş → bakiye → QR okut → fiş al → fişi göster.
- Yeni bağımlılık eklemeden önce gerçekten gerekli mi düşün; hackathonda kurulum riski yüksek.
- Hata mesajları ve UI metinleri **Türkçe**; kod, değişken ve commit'ler İngilizce olabilir.
- 14:00 sonrası **yeni özellik yok**; sadece hata düzeltme ve sunum.
- Emin olmadığın bir ürün kararı varsa tahmin etme, `docs/PRODUCT.md`'ye bak ya da kullanıcıya sor.
