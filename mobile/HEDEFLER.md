# EcoCampus mobil sürüm hedefleri

Sahip Alp · Çalışma dalı `mobile` · Hedef dal `main`

Her sürümde bu dosyadan bir hedef seçilir. Uygulama ve test tamamlanınca sonuç burada yazılır. Gönderim onayı gelene kadar sürümler yerelde kalır. Onaydan sonra doğrulanan değişiklikler `origin/mobile` dalına gönderilir.

| Sürüm | Hedef | Kabul ölçütü | Durum |
| --- | --- | --- | --- |
| 0.1 | Geliştirme ortamı | Temiz npm kurulumu, TypeScript kontrolü ve Android/iOS JavaScript paketlemesi | Yerelde doğrulandı |
| 0.2 | QR ve EcoPoint | Şişe teslimi ve saatlik çöp toplama. Geçersiz ve tekrarlanan tarama puanı değiştirmez. Bakiye ve geçmiş güncellenir. | Yerelde doğrulandı |
| 0.3 | Fişler ve API bağlantısı | Puanla fiş al, QR göster, kullanıldı işaretle. Mevcut HTTP sözleşmesini doğrula. | Yerelde doğrulandı |
| 0.4 | Kampüs aktiviteleri | Kutu, kapak, pil ve ağaç dikme için ortak tarama. Oda, takas ve arıza için doğrulama akışının mobil demosu. | Demo doğrulandı |
| 0.5 | Kişisel ilerleme | Eco Jackpot, Eco Streak ve Eco Level aynı doğrulanmış aktivite akışından beslenir. | Demo doğrulandı |
| 0.6 | Ortak hedefler | Eco Sponsor, Eco Lottery ve Dorm Wars mobil demosu. Uçtan uca kontrol ve PR. | Demo doğrulandı |

## Ekip bağımlılıkları

Mobil uygulama `docs/API.md` sözleşmesini izler. Puan hesabını, tekrar önlemeyi ve doğrulamayı gerçek modda Deniz'in API'si yapar. API sözleşmesinde henüz bulunmayan akışlar demoda açıkça etiketlenir. Bunların gerçek entegrasyonu, kampüs doğrulama kaynağı ve oyun kuralları ekipçe kararlaştırılınca yapılabilir.

## Ali'nin tasarımı

- Ali tasarım üzerinde çalışırken mobil akışlar mevcut tema ve ortak bileşenlerle geliştirilir. Giriş, QR, bakiye ve fiş akışları görsel teslimden bağımsız test edilir.
- Teslim paketi öncelikle demo ekranlarını kapsar: giriş, ana ekran, QR tarama, fiş kataloğu ve fiş detayı. Kaynak tasarıma ekran ölçüleri, renkler, fontlar, ikonlar, logo ve kullanılacak görsel dosyaları eşlik eder.
- Tasarım teslimi geldiğinde görseller `mobile/assets/` altında kullanılır. Ortak renk, tipografi ve boşluk değerleri `mobile/src/theme.ts`, düğme ve kart gibi tekrar eden öğeler `mobile/src/components/ui.tsx` üzerinden uygulanır. Etkileşimli öğeler React Native bileşenleri olarak kalır.
- İlk hazır sürüme tasarım geçişi için ayrı bir çalışma eklenir. Önce demo ekranları tasarımla karşılaştırılır, ardından aynı QR ve fiş testleri çalıştırılır. Ali'nin görsel teslimi beklenirken işlev sürümleri devam eder.

## Sürüm kayıtları

### 0.1 — Geliştirme ortamı

- React ile eşleşen `react-dom@19.3.0` sabitlendi. Önceki kilit dosyası kurulumda 19.3.1 için React eş bağımlılık hatası veriyordu.
- Windows'ta `npm ci`, `npx tsc --noEmit` ve Android/iOS Expo export başarılı. Paketleme cihaz testi yerine geçmez. npm kurulum çıktısında 3 orta seviyeli uyarı raporlandı.
- Sonraki adım QR ve EcoPoint demo akışı.

### 0.2 — QR ve EcoPoint

- QR ekranı tek tarama isteği yapıyor; demo girişi ve kamera aynı `api.scan` yolunu kullanıyor. Demo katalogunda plastik şişe teslimi ve saatlik çöp toplama var.
- Demo servisi geçersiz ve daha önce kullanılan kodu reddediyor. Başarılı tarama bakiye ve geçmiş sorgularını yeniliyor. Demo verisi uygulama oturumu boyunca bellekte tutuluyor.
- `npm test` 2/2, `npx tsc --noEmit` başarılı. Gerçek kamera ve kampüs QR provası sonraki entegrasyon adımında yapılacak.

### 0.3 — Fişler ve API bağlantısı

- Fiş alımı sonrası bakiye, geçmiş, stok ve fişler yenileniyor. Aktif fişin QR kodu gösteriliyor ve yalnız görevli onayıyla kapanıyor.
- Gerçek mod `EXPO_PUBLIC_API_URL` ile seçiliyor. Demo ve gerçek oturum anahtarları ayrı. API'nin süresi dolmuş oturum yanıtı girişe döndürüyor.
- `npm test` 6/6, TypeScript ve Android/iOS Expo export başarılı. QR matrisi bağımsız çözücüyle doğrulandı. Geçici HTTP sunucusu yöntem, adres, gövde, Bearer ve hata davranışını doğruladı.
- Deniz'in ulaşılabilir demo API adresi ve fiziksel telefon testi bekleniyor.

### 0.4 — Kampüs aktiviteleri

- Kutu, kapak, pil ve ağaç dikme mevcut QR akışına eklendi. Gerçek mod aktivite listesini `GET /activities` üzerinden okuyor.
- Last Seat Hero, gruba uygun oda, ödünç/takas ve yurt arızası için yalnızca demo kipinde başvuru → bekliyor → onay akışı var. Puan yalnızca bir kez, onay alındığında yazılıyor. Kampüs rezervasyon ve yönetim sistemleri için doğrulama kaynağı ekipçe belirlenecek.
- `npm test` 8/8 ve TypeScript başarılı.

### 0.5 — Kişisel ilerleme

- Demo Jackpot kampüs takvimine göre günlük belirleniyor ve seçili QR aktivitesine 3× puan veriyor. Seri art arda doğrulanmış günleri sayıyor, yedinci günde yalnızca bir kez 40 puan ekliyor.
- Demo seviye eşikleri Bronze 0, Silver 80, Gold 200, Platinum 400 ve Diamond 700. Fiş harcaması doğrulanmış puanı veya seviyeyi düşürmüyor. Bu eşikler ve seri puanı demo kararıdır; canlı ürün kurallarını ekip onaylayacak.
- `npm test` 10/10 ve TypeScript başarılı. Kampüs gününün değişimi, bonusun tekrarlanmaması ve harcama sonrası seviye kontrol edildi.

### 0.6 — Ortak hedefler

- Eco Sponsor demo katkısı bakiyeden düşülüyor, hedefi aşan katkılar reddediliyor. Eco Lottery demo katılımı 20 puan ve kullanıcı başına tek giriş. Dorm Wars örnek yurt verilerini öğrenci başına doğrulanmış puana göre sıralıyor. Gerçek kipte bu demo işlemleri kapalı.
- Temiz `npm ci`, `npm test` 13/13, `npx tsc --noEmit` ve Android/iOS Expo export başarılı. Mobil ekranların kullandığı API üzerinden kayıt → QR → fiş → topluluk akışı; ayrıca gerçek HTTP sözleşmesi ve fiş QR'ının çözülebilirliği test edildi.
- Ekibe kalanlar: Ali'nin görsel teslimi, Deniz'in canlı API adresiyle fiziksel telefon provası ve demo kurallarının canlı sürüm için onayı. Push ve PR Alp'in onayını bekliyor.

### Canlı test sonrası v1 · 18 Aralık 2026

- Kaynak olarak Alp'in ilettiği Deniz v1 eki kullanıldı. Bu dalda docs/API.md v0. Eski öğrenci fiş tüketimi geçersiz. Organizatör ve görevli ekranları için /me rolü zorunlu. Bildirim merkezi öğrenci çanında, arıza başvuruları Görevler ekranında.
- Yerel mock ve HTTP testleri 28/28 geçti. TypeScript temiz. Lint komutu bulunmuyor. Expo web mock paketiyle Chrome'da 360 px görünümde iki Ece'nin profilleri, filtre, etkinlik, bildirimden taramaya geçiş, tekrar tarama, puan sonrası profil eşleşmesi, boş yurt seçimi, fiş alımı, görevli iptali ve onayı denendi. Aynı anahtar uyarısı görülmedi. 320 px ve büyütülmüş web metninde alt menü iki sıra.
- Yapılandırılmış sunucuda oturumsuz GET kontrolünde /health 200, /me 401, /events, /me/events, /me/notifications ve /competition?scope=global 404 döndü. Veritabanı ve migration durumu doğrulanmadı.
- Deniz ile v1 dağıtımı ve previousWinners dolu dizilerinin biçimi doğrulanmalı. Ali ile küçük ekranda iki satırlı menü, gerçek kamera ve erişilebilirlik provası bekliyor. Fiziksel cihaz senaryoları README.md içinde.
