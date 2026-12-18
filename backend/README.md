# backend

Node.js + TypeScript + Fastify (`0.0.0.0:3000`) + **Supabase** (Postgres + Auth). Sahip: Deniz.
Sözleşme: `../docs/API.md`. Plan, kurulum ve sıra: [`PLAN.md`](PLAN.md).

```bash
cp .env.example .env   # SUPABASE_URL, anahtarlar ve SUPABASE_DB_URL'yi doldur
npm ci
npm run migrate        # eksik migration'ları (0001 → 0007) sırayla uygular; elle uygulananları atlar
npm run seed && npm run seed:demo && npm run dev
```

`SUPABASE_DB_URL` vermek istemezsen SQL Editor'da `supabase/migrations/` dosyalarını sırayla çalıştır (eksik olanlar: 0006, 0007).
Sunucu açılışta şemayı kontrol eder; eksikse logda ne yapılacağını yazar.

Kurulu projede `backend/` dizininden `npm start` yeterli. `SUPABASE_URL` proje kök adresidir. Anahtarlar yalnızca backend'in yerel `.env` dosyasında tutulur.

Telefon ve bilgisayarı aynı ağa bağla. Telefonda `http://<Wi-Fi-IP>:3000/health` açıldığında `{"ok":true}` dönmeli. Expo, API adresini `npx expo start` çalışan bilgisayarın IP'sinden otomatik bulur (`http://<IP>:3000/api`). Gerekirse `EXPO_PUBLIC_API_URL=http://<IP>:3000/api npx expo start` ile elle ver.

[Aktiviteler, QR değerleri ve puanlar](../docs/PRODUCT.md) · [Demo akışı ve arıza onayı](PLAN.md)

## Altı haftalık öğrenci geçmişi

Yalnızca demo projesinde kullan. Bu işlem yurt sıralamasını, ödül stoklarını ve sponsor hedeflerini değiştirir.

1. Migration dosyaları ve `npm run seed` ile temel katalog kurulduktan sonra `npm run seed:demo` çalıştır.
2. Aynı projenin Supabase SQL Editor ekranında [demo.sql](supabase/demo.sql) dosyasını çalıştır. Bu adım yönetici erişimi gerektirir. Uygulama API'sine geçmiş tarihli puan yazma yetkisi eklenmez.
3. Mobil uygulama backend'e bağlıyken yerel `.env.demo` dosyasındaki Ece Aydın hesabıyla giriş yap. Dosyayı paylaşma veya Git'e ekleme.

`seed:demo` ayrıca iki rol hesabı ve açık bir etkinlik kurar; şifreleri aynı `.env.demo` dosyasındadır:

| Hesap | Rol | Uygulamada açılan ekran |
|---|---|---|
| `ece.demo@example.com` (`DEMO_PASSWORD`) | öğrenci | Ana sayfa, QR tara, Ödüller |
| `organizer.demo@example.com` (`ORGANIZER_PASSWORD`) | organizer | Etkinlikler: oluştur, QR göster |
| `staff.demo@example.com` (`STAFF_PASSWORD`) | staff | Fiş tara: önizle, onayla |

Başka bir hesaba rol vermek için: `npm run op -- role <e-posta> <student|organizer|staff>`.

36 hesabın Auth kayıt zamanı gerçek oluşturulma anıdır. Uygulamadaki profil ve işlem tarihleri Kıbrıs saatine göre geçmişe yayılır. Bugün QR demosuna ayrılır. Geçmiş rastgele üretildiği için farklı kurulumların sonuçları değişebilir. SQL yalnızca yönetici tarafından işaretlenmiş demo hesaplarını işler ve bunlardan birinin puan geçmişi varsa tekrar yükleme yapmaz.
