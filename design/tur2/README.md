# Tur 2 · Canlı test sonrası tasarım paketi

> **Tur 3 ile geçersiz kalanlar (API v1'e göre).** Güncel paket: `design/tur3/BASLA.html`.
> - Görevli önizlemesinde **fiş sahibinin adı ve fiş kodu gösterilmez**; yalnız ödül adı, tür ve durum.
> - `DENIZ-NOTLARI.md`'deki uç adı önerileri ve `requestId` önerisi geçersiz; v1 uçları kullanılır.
> - Öğrencinin kendi fişini "kullanıldı" işaretlemesi kaldırıldı (`/vouchers/:id/use` → 410).
> - Diğer görsel kararlar (renk, yazı, boşluk, durum dili) Tur 3'te sürüyor.

Sahip: Ali (tasarım ve kullanılabilirlik testi) · Dal: `design` · Uygulama koduna dokunulmadı.

| Dosya | Ne işe yarar |
|---|---|
| `onizleme/*.png` | Bölüm bölüm ekran önizlemeleri (telefonda da açılır) |
| `ekranlar.html` | Düzenlenebilir ekran kaynakları: tarayıcıda aç, metin ve renkler HTML/CSS içinde |
| `assets/demo-qr-*.svg` | **Demo** QR'lar; içerikleri `ECOCAMPUS-DEMO-…`, sunucu geçersiz sayar |
| `ALP-TESLIM.md` | Alp'e teslim mesajı + renk, yazı, boşluk, bileşen, dokunma davranışı, durum tablosu |
| `DENIZ-NOTLARI.md` | Deniz'e sunucu ihtiyaçları (öneri) + test verisi isteği |
| `CANLI-TEST.md` | İki telefonla test adımları; sonuçlar "Bekliyor" |

Önizleme sırası: 1 Organizatör · 2 Öğrenci tarama · 3 Fiş (öğrenci + görevli) · 4 Ana ekran haftalık kart · 5 Sıralama → profil · 6 Dorm Wars · 7 Durum tablosu.

Ekran kodları (O1, S3, F2, H1, L1, P2, D1 …) mesajlarda ortak dil olarak kullanılır.
Önizlemeleri yeniden üretmek gerekirse `ekranlar.html` 1500 px genişlikte açılıp her bölümün ekran görüntüsü alınır.
