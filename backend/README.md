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

## Altı haftalık öğrenci geçmişi

Yalnızca demo projesinde kullan. Bu işlem yurt sıralamasını, ödül stoklarını ve sponsor hedeflerini değiştirir.

1. Migration dosyaları ve `npm run seed` ile temel katalog kurulduktan sonra `npm run seed:demo` çalıştır.
2. Aynı projenin Supabase SQL Editor ekranında [demo.sql](supabase/demo.sql) dosyasını çalıştır. Bu adım yönetici erişimi gerektirir. Uygulama API'sine geçmiş tarihli puan yazma yetkisi eklenmez.
3. Mobil uygulama backend'e bağlıyken yerel `.env.demo` dosyasındaki Ece Aydın hesabıyla giriş yap. Dosyayı paylaşma veya Git'e ekleme.

36 hesabın Auth kayıt zamanı gerçek oluşturulma anıdır. Uygulamadaki profil ve işlem tarihleri Kıbrıs saatine göre geçmişe yayılır. Bugün QR demosuna ayrılır. Geçmiş rastgele üretildiği için farklı kurulumların sonuçları değişebilir. SQL yalnızca yönetici tarafından işaretlenmiş demo hesaplarını işler ve bunlardan birinin puan geçmişi varsa tekrar yükleme yapmaz.
