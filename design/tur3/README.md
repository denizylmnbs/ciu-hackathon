# Tur 3 · Canlı test sonrası teslim

Sahip: Ali (tasarım ve kullanılabilirlik testi) · Dal: `design` · Yalnız `design/` değişti; mobil ve backend koduna dokunulmadı.
**Başlamak için `BASLA.html`'ye çift tıkla.**

| Dosya | Ne işe yarar |
|---|---|
| `BASLA.html` | Giriş sayfası: prototip bağlantıları, ekran haritası, akışlar, önizlemeler, kontrol sonuçları |
| `prototip.html` + `prototip/` | Tıklanabilir mobil prototip (öğrenci, organizatör, görevli). Çevrimdışı çalışır, sunucuya bağlanmaz. Sağdaki turuncu panel yalnız prova içindir |
| `onizleme/*.png` | Kritik ekranların görüntüleri (390 px, 2×) |
| `ALP-UYGULAMA-NOTLARI.md` | Tema, bileşen, ekran bazında API alanı ve dokunma davranışı; düzeltilecek 5 yer |
| `DENIZ-NOTU.md` | API v1 belirsizlikleri, migration durumu, test verisi isteği |
| `TEST-FORMU.html` | Doldurulabilir kullanılabilirlik formu (CSV, yazdır) |
| `KULLANILABILIRLIK-TESTI.md` | İki telefon provası düzeni, simüle / saha ayrımı, görev tablosu |
| `test/gorevler.js` | Görevlerin tek kaynağı (form ve tablo buradan) |
| `kontrol/kontrol.js` | Prototipin otomatik tarayıcı kontrolü → `kontrol/sonuc.md`, `kontrol/sonuc.js`, `onizleme/` |
| `assets/gorseller/` | Ali'nin görselleri (256 px şeffaf PNG) + mevcut yemek/çamaşır ödül görselleri |
| `assets/orijinal/` | Gönderilen görsellerin orijinalleri (webp) |
| `assets/font/` | Nunito Sans (OFL), çevrimdışı kullanım için |

Örnek veri: tüm adlar, puanlar, kimlikler ve kodlar uydurmadır; e-postalar `@ornek.test`. QR'lar "ÖRNEK · İŞLEVSİZ" damgalı, gerçek veri taşımaz.
Kontrolü yeniden çalıştırma (Playwright gerekir): `node design/tur3/kontrol/kontrol.js`
