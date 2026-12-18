# Canlı test planı — Tur 2 (iki telefon)

Hazırlayan: Ali · Durum: **testler henüz yapılmadı; tüm sonuçlar "Bekliyor".**
Telefonda okurken tabloyu yana kaydır. Her adımdan sonra "Gözlenen" sütununa kısa not, son sütuna **Geçti** / **Kaldı** yaz.

## Genel hazırlık (bir kez)

- Telefon A ve Telefon B, sunucu bilgisayarıyla **aynı Wi-Fi**'da. Uygulama Alp'in son sürümüyle açılıyor.
- Deniz'den test hesapları (`DENIZ-NOTLARI.md` → V1–V10). **Şifreler bu dosyaya yazılmaz.**
- Alp'in bilgisayarında Expo/Metro konsolu açık (Test 1'deki uyarı orada görünür).
- Hesap kısaltmaları: **Öğr-A**, **Öğr-B**, **Org** (organizatör), **Görevli** (fiş görevlisi).
- "Hesap değiştir" = Profil › Çıkış yap → yeni hesapla giriş.
- Her testten önce iki telefonda ekran görüntüsü al (sorun çıkarsa karşılaştırmak için).

---

## T1 · 14. sırada eşitlik, yenileme ve profiller

Hazırlık: V6 verisi yüklü. Telefon A'da **Öğr-A**, Telefon B'de **Öğr-B** girişli.

| Adım | Hazırlık | Telefon A | Telefon B | Beklenen sonuç | Gözlenen sonuç | Geçti/Kaldı |
|---|---|---|---|---|---|---|
| 1.1 | Metro konsolunu temizle | Ana sayfa → haftalık kart | — | Kartta 1–3 ve altta "Sen · …" satırı 14, "Eşit · 2 kişi" yazısı | Bekliyor | Bekliyor |
| 1.2 | — | "Tümünü gör" | Topluluk → sıralama (aynı liste) | İki satır da **14**; sonraki sıra **16**; iki telefonda aynı sıra | Bekliyor | Bekliyor |
| 1.3 | — | Listeyi aşağı çekip yenile ×3 | Listeyi aşağı çekip yenile ×3 | Her yenilemede ikisi de 14'te ve **aynı yerde** kalır; satır kaybolmaz veya çiftlenmez | Bekliyor | Bekliyor |
| 1.4 | — | 14'teki **diğer** kişiye dokun | — | O kişinin profili: aynı ad, "14. sıra · eşit", aynı puan, kendi aktiviteleri | Bekliyor | Bekliyor |
| 1.5 | — | Geri | — | Liste aynı kaydırma konumunda, dokunulan satır kısa vurgulu | Bekliyor | Bekliyor |
| 1.6 | — | **Aynı adı** taşıyan diğer kişiye (farklı sıra) dokun | — | **Farklı** profil açılır (farklı sıra/puan/aktiviteler) | Bekliyor | Bekliyor |
| 1.7 | — | — | Öğr-A'nın satırına dokun | Öğr-A profili; e-posta, bakiye, fiş, konum **görünmez** | Bekliyor | Bekliyor |
| 1.8 | Metro konsoluna bak | — | — | Konsolda **"same key"** / "`.8:$14`" uyarısı **yok** | Bekliyor | Bekliyor |

## T2 · Aynı etkinlik: A iki kez, B bir kez

Hazırlık: V4 açık etkinlik. Etkinlik QR'ı **Org** hesabıyla üçüncü bir ekranda (bilgisayar veya Org telefonu) gösteriliyor. Telefon A'da **Öğr-A**, Telefon B'de **Öğr-B**. İkisinin bakiyesini ve haftalık puanını not et.

| Adım | Hazırlık | Telefon A | Telefon B | Beklenen sonuç | Gözlenen sonuç | Geçti/Kaldı |
|---|---|---|---|---|---|---|
| 2.1 | Org ekranında katılımcı sayısını not et | QR Tara → etkinlik QR'ını okut | — | Başarı ekranı "+30 EcoPoint"; bakiye +30; Org ekranında katılımcı +1 | Bekliyor | Bekliyor |
| 2.2 | — | Hemen tekrar okut | — | "Bu etkinlikten puanını zaten aldın" (mavi, ⓘ); bakiye **değişmez**; katılımcı sayısı **artmaz** | Bekliyor | Bekliyor |
| 2.3 | — | — | Aynı QR'ı okut | Başarı "+30"; B'nin bakiyesi +30; katılımcı +1 | Bekliyor | Bekliyor |
| 2.4 | — | Görevler → etkinliği aç | Görevler → etkinliği aç | İkisinde de "Kullanıldı" + kendi saatleri | Bekliyor | Bekliyor |
| 2.5 | — | Puan geçmişi | Puan geçmişi | Her birinde bu etkinlik için **tek** +30 kaydı | Bekliyor | Bekliyor |
| 2.6 | Süresi dolmuş etkinlik QR'ı (V4) | Okut | — | "Bu QR'ın süresi doldu"; puan yok | Bekliyor | Bekliyor |

## T3 · Fiş: önce Vazgeç, sonra Onayla, sonra tekrar onay

Hazırlık: V5 aktif fiş Öğr-A'da. Telefon A'da **Öğr-A**. Telefon B'de **hesap değiştir → Görevli**.

| Adım | Hazırlık | Telefon A (öğrenci) | Telefon B (görevli) | Beklenen sonuç | Gözlenen sonuç | Geçti/Kaldı |
|---|---|---|---|---|---|---|
| 3.1 | — | Fişlerim → "Fişi göster" | — | Büyük QR + kod; "Onay bekleniyor…"; **tüketme düğmesi yok** | Bekliyor | Bekliyor |
| 3.2 | — | QR'ı göster | "Fişi tara" → A'nın QR'ını okut | B'de ödül adı, sahibi, "Kullanımı onayla" ve "Vazgeç"; A'da fiş **hâlâ Aktif** | Bekliyor | Bekliyor |
| 3.3 | — | Ekranı izle (10 sn) | "Vazgeç" | B: "Vazgeçildi · fiş aktif kalır"; A: değişiklik yok, **Aktif** | Bekliyor | Bekliyor |
| 3.4 | — | QR'ı göster | Tekrar tara → "Kullanımı onayla" | B: "Kullanım onaylandı" | Bekliyor | Bekliyor |
| 3.5 | — | Ekranı izle | — | A'da en geç ~3 sn'de "Kullanıldı" + saat; QR üstünde damga | Bekliyor | Bekliyor |
| 3.6 | — | (A ekran görüntüsünden de olur) QR'ı göster | Aynı fişi tekrar tara | B: "Bu fiş daha önce kullanıldı · Ödülü verme"; **onay düğmesi yok** | Bekliyor | Bekliyor |
| 3.7 | B'de hesap değiştir → **Org** | — | Fiş tarama ekranını aramaya çalış | Org'da fiş görevlisi ekranı **görünmez** ya da "yetki gerekir" der | Bekliyor | Bekliyor |
| 3.8 | (İsteğe bağlı) B'de görevli hesabına dön, yeni bir aktif fiş | QR'ı göster | Tara → uçak modunu aç → "Kullanımı onayla" → uçak modunu kapat → "Tekrar dene" | Önce "Bağlantı kesildi · Ödülü henüz verme"; sonra tek bir başarılı onay; fiş **bir kez** kullanılmış | Bekliyor | Bekliyor |

## T4 · Dorm Wars kişi başı puan ve fiş alımı

Hazırlık: V7 verisi (Yurt X 200/10, Yurt Y 300/20, Yurt Z 0 üye). Telefon A'da **Öğr-A**, Telefon B'de **Öğr-B** (Yurt X üyesi).

| Adım | Hazırlık | Telefon A | Telefon B | Beklenen sonuç | Gözlenen sonuç | Geçti/Kaldı |
|---|---|---|---|---|---|---|
| 4.1 | — | Topluluk → Dorm Wars | Topluluk → Dorm Wars | Yurt X **20,0** ile Yurt Y **15,0**'ın **önünde**; ikisinde aynı sıra | Bekliyor | Bekliyor |
| 4.2 | — | Listeye bak | — | Yurt Z sıra numarası almaz, "Üye yok · sıralanmıyor", en altta | Bekliyor | Bekliyor |
| 4.3 | B'nin bakiyesini, haftalık puanını, yurt puanını not et | — | Ödüller → bir fiş al | Bakiye düşer | Bekliyor | Bekliyor |
| 4.4 | — | Dorm Wars'u yenile | Ana sayfa haftalık kart + Dorm Wars'u yenile | B'nin **haftalık puanı ve sırası aynı**; Yurt X hâlâ **20,0** | Bekliyor | Bekliyor |
| 4.5 | — | — | Dorm Wars üst kart | "Senin katkın" değişmedi; üst sırayla fark ve hafta bitişi görünür | Bekliyor | Bekliyor |

## T5 · Kamera izni reddi (tek telefon yeter)

Hazırlık: Telefon A'da uygulamanın kamera iznini ayarlardan kapat. **Öğr-A** girişli.

| Adım | Hazırlık | Telefon A | Telefon B | Beklenen sonuç | Gözlenen sonuç | Geçti/Kaldı |
|---|---|---|---|---|---|---|
| 5.1 | — | QR Tara → "Kamerayı aç" | — | "Kamera izni kapalı" ekranı; "Ayarları aç" ve "Tekrar dene" | Bekliyor | Bekliyor |
| 5.2 | — | "Ayarları aç" → izni aç → uygulamaya dön | — | Kamera vizörü açılır ya da "Kamerayı aç" çalışır | Bekliyor | Bekliyor |

## T6 · Ekran boyutu ve erişilebilirlik (göz kontrolü)

| Adım | Hazırlık | Telefon A | Telefon B | Beklenen sonuç | Gözlenen sonuç | Geçti/Kaldı |
|---|---|---|---|---|---|---|
| 6.1 | Telefonlardan biri küçük ekran (≈360 px) olsun | Ana sayfa haftalık kart | Ana sayfa haftalık kart | Uzun ad "…" ile kısalır; puan kesilmez; taşma yok | Bekliyor | Bekliyor |
| 6.2 | Yazı boyutunu sistemden büyüt | Ana sayfa, sıralama, fiş | — | Metin üst üste binmez; düğmeler okunur | Bekliyor | Bekliyor |
| 6.3 | — | Durum ekranlarını gez | — | Her durumda ikon + metin var; yalnız renge dayanan durum yok | Bekliyor | Bekliyor |

---

## Sonuç özeti

| Test | Sonuç | Not / hata sahibi |
|---|---|---|
| T1 | Bekliyor | |
| T2 | Bekliyor | |
| T3 | Bekliyor | |
| T4 | Bekliyor | |
| T5 | Bekliyor | |
| T6 | Bekliyor | |

"Kaldı" olan her adım için: ekran görüntüsü + adım numarası + hangi telefonda olduğu. Mobil hata → Alp, sunucu/veri hatası → Deniz.
