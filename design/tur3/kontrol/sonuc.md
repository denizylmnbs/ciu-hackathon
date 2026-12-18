# Prototip kontrol sonucu

Otomatik tarayıcı kontrolü (Playwright/Chromium). 127/127 geçti. Gerçek cihaz testi değildir.

| Grup | Kontrol | Sonuç | Not |
|---|---|---|---|
| P0 Sıralama | Ana ekran açılır, konsol hatası yok | Geçti |  |
| P0 Sıralama | Tam liste 18 satır (ilk 13 dahil) | Geçti | 18 satır |
| P0 Sıralama | Sıralar 1–13, 14, 14, 16, 17, 18 | Geçti | 1,2,3,4,5,6,7,8,9,10,11,12,13,14,14,16,17,18 |
| P0 Sıralama | İki Ada satırı görünüşte birebir aynı (ad, puan, sıra) | Geçti | 14 A Ada Eşit · 2 kişi 80 / 14 A Ada Eşit · 2 kişi 80 |
| P0 Sıralama | İki Ada'nın publicId'si farklı (anahtar) | Geçti |  |
| P0 Sıralama | UUID ekranda yazılmıyor | Geçti |  |
| P0 Sıralama | Kendi satırı tek, 'Sen' yazılı ve vurgulu | Geçti | 9 ED Sen · Elif Demir 150 |
| P0 Sıralama | Eşit satırda 'Eşit · 2 kişi' açıklaması | Geçti |  |
| P0 Sıralama | İkinci Ada → kendi profili (Pil teslimi, Ağaç dikimi yok) | Geçti |  |
| P0 Sıralama | Geri dönünce açılan satır vurgulanır | Geçti |  |
| P0 Sıralama | Birinci Ada → kendi profili (Ağaç dikimi, Pil teslimi yok) | Geçti |  |
| P0 Sıralama | Profilde e-posta/bakiye/kod yok | Geçti |  |
| P0 Sıralama | Puan değişimi + yenileme sonrası satır kaybı/çiftlenme yok | Geçti | 18 satır |
| P0 Sıralama | Fakültem sekmesi filtreler (A: f1) | Geçti | 7 satır |
| P0 Sıralama | Profil durumu: Aktivite yok | Geçti |  |
| P0 Sıralama | Profil durumu: Profil bulunamadı | Geçti |  |
| P0 Sıralama | Profil durumu: Profil yüklenemedi | Geçti |  |
| P2 Haftalık kart | İlk 3 madalyası 1-2-3 | Geçti | 1,2,3 |
| P2 Haftalık kart | İlk üçte değilsem kendi satırım ayrı eklenir | Geçti |  |
| P2 Haftalık kart | İki birinci: altın, altın, bronz (gümüş verilmez) | Geçti | 1,1,3 |
| P2 Haftalık kart | İki kişilik hafta: ilk 3 alanı 2 satır, kendi satırım tekrar edilmez | Geçti | 2 satır |
| P2 Haftalık kart | Eşit geçen hafta liderlerinin hepsi gösterilir | Geçti |  |
| P2 Haftalık kart | Kazanan yoksa hayalî kazanan yok | Geçti |  |
| P1 Bildirimler | A rozet 3 (2 yaklaşan + 1 başlamış) | Geçti | 3 |
| P1 Bildirimler | B rozet 2 (B başlamışı daha önce okudu) | Geçti | 2 |
| P1 Bildirimler | Listeyi açmak tümünü okunmuş yapmaz | Geçti |  |
| P1 Bildirimler | Okunmuş/okunmamış yazıyla da belirtilir | Geçti |  |
| P1 Bildirimler | Yaklaşan bildirimde yalnız zaman, QR yok | Geçti |  |
| P1 Bildirimler | Açılan satır 'Okundu' olur, diğerleri okunmamış kalır | Geçti |  |
| P1 Bildirimler | Satırı açınca rozet 1 azalır (3→2) | Geçti | 2 |
| P1 Bildirimler | A'nın okuması B'yi etkilemez (B hâlâ 2) | Geçti | 2 |
| P1 Bildirimler | started ile aynı satır yeniden okunmamış (rozet 3) | Geçti | 3 |
| P1 Bildirimler | Ana ekranda tek seferlik uyarı bandı | Geçti |  |
| P1 Bildirimler | Satır anahtarı eventId: aynı etkinlik tek satır | Geçti | 1 satır |
| P1 Bildirimler | Başlayan bildirimde 'Etkinlik başladı.' ve 'QR tara' | Geçti |  |
| P1 Bildirimler | Bildirimden taramaya: katılım doğrulandı | Geçti |  |
| P1 Bildirimler | Katılınca satır listeden çıkar | Geçti |  |
| P1 Bildirimler | Aynı aşama yenilemede yeni uyarı/rozet artışı yapmaz | Geçti | 2 → 2 |
| P1 Bildirimler | Okuma sırasında aşama değişirse 'Etkinlik durumu değişti' | Geçti |  |
| P1 Bildirimler | Ağ hatası: eski liste korunur + Yeniden dene | Geçti |  |
| P1 Bildirimler | Büyük sayı: 120 → '99+' | Geçti | 99+ |
| P1 Bildirimler | 99+ rozeti çanın üstünde ve telefon içinde | Geçti | 34 px |
| P1 Bildirimler | Boş durum: 'Şu an etkinlik bildirimi yok' | Geçti |  |
| P1 Bildirimler | Sıfırda rozet gizli | Geçti | yok |
| P1 Bildirimler | Çan yalnız öğrenci ana ekranında (organizatörde yok) | Geçti |  |
| P1 Tarama | İzin öncesi açıklama | Geçti |  |
| P1 Tarama | İzin reddi: Ayarlar + Tekrar dene | Geçti |  |
| P1 Tarama | Ayarlardan izin → vizör | Geçti |  |
| P1 Tarama | Sonuç: Jackpot ×3 + seri bonusu + yeni bakiye | Geçti |  |
| P1 Tarama | Sonuç: already_scanned | Geçti |  |
| P1 Tarama | Sonuç: invalid_qr | Geçti |  |
| P1 Tarama | Sonuç: event_not_started | Geçti |  |
| P1 Tarama | Sonuç: event_expired | Geçti |  |
| P1 Tarama | Sonuç: daily_limit | Geçti |  |
| P1 Tarama | Sonuç: kampüs QR başarı | Geçti |  |
| P1 Tarama | Sonuç: cooldown | Geçti |  |
| P1 Tarama | Uygulama yeniden açılınca kullanım korunur (/me/events) | Geçti |  |
| P1 Tarama | Ağ kesik: puan eklenmedi + Tekrar dene | Geçti |  |
| P1 Organizatör | Organizatör ana ekranı: Etkinliklerim + Etkinlik oluştur | Geçti |  |
| P1 Organizatör | Bölümler: Devam eden / Yaklaşan / Sona eren | Geçti |  |
| P1 Organizatör | Kartta katılımcı ve Kıbrıs saati | Geçti |  |
| P1 Organizatör | Devam eden: QR + 'ÖRNEK · İŞLEVSİZ' damgası | Geçti |  |
| P1 Organizatör | B aynı QR ile katılır | Geçti |  |
| P1 Organizatör | Organizatörde QR açık kalır, sayaç artar ('Kullanıldı' olmaz) | Geçti | 23 → 24 |
| P1 Organizatör | Yaklaşan: geri sayım, QR kapalı | Geçti |  |
| P1 Organizatör | Biten: kapalı durum | Geçti |  |
| P1 Organizatör | Form: serbest puan/başlık/kod/konum alanı yok | Geçti |  |
| P1 Organizatör | Rapor türü (QR olmayan) listelenmez | Geçti |  |
| P1 Organizatör | Tür seçilmeden: 'Bir aktivite türü seç.' | Geçti |  |
| P1 Organizatör | Taban puan türden gelir, salt okunur | Geçti |  |
| P1 Organizatör | Başlangıç ≥ bitiş hatası | Geçti |  |
| P1 Organizatör | Geçmiş bitiş hatası | Geçti |  |
| P1 Organizatör | Çift basma tek etkinlik oluşturur | Geçti | 4 → 5 |
| P1 Organizatör | Başarı: yeni etkinlik detayı açılır (yaklaşan) | Geçti |  |
| P1 Organizatör | Boş durum: ilk etkinliği oluşturma çağrısı | Geçti |  |
| P1 Organizatör | Organizatör fiş onay ekranına giremez (erişim yok) | Geçti |  |
| P1 Fişler | Stok 0: 'Tükendi' pasif | Geçti |  |
| P1 Fişler | Yetersiz puan: eksik puan yazılı ve pasif | Geçti |  |
| P1 Fişler | Satın alma tek fiş üretir (çift basma korumalı) | Geçti | 4 fiş |
| P1 Fişler | Başarı ekranı ve yeni bakiye | Geçti |  |
| P1 Fişler | Aktif fiş: ad, kod, QR, 'Fiş QR kodunu görevliye göster.' | Geçti |  |
| P1 Fişler | Öğrencide fişi tüketen düğme yok | Geçti |  |
| P1 Fişler | 32 karakterli kod taşmaz | Geçti | 318/354 px |
| P1 Fişler | 8 karakterli kod görünür | Geçti |  |
| P1 Görevli | Görevli ana eylemi 'Fiş tara' | Geçti |  |
| P1 Görevli | Önizleme: ödül adı, tür, durum | Geçti |  |
| P1 Görevli | Önizlemede kişisel veri/bakiye/fiyat/kod yok | Geçti |  |
| P1 Görevli | Tarama fişi tüketmez | Geçti |  |
| P1 Görevli | İptal: istek gitmez, fiş aktif kalır | Geçti |  |
| P1 Görevli | Onay: 'Kullanım onaylandı', ek puan düşülmez metni | Geçti |  |
| P1 Görevli | Fişlerim listesinde onaylanan fiş 'Kullanıldı' ve 'Fişi göster' yok | Geçti |  |
| P1 Görevli | Öğrencide 'Kullanıldı' ve QR gizli | Geçti |  |
| P1 Görevli | Başka cihazda onay → ekran kendiliğinden 'Görevli onayladı' | Geçti |  |
| P1 Görevli | S2 onaylar | Geçti |  |
| P1 Görevli | S1 hâlâ eski önizlemede (aktif görünüyor) | Geçti |  |
| P1 Görevli | S1 ikinci onay: 'Bu fiş az önce kullanıldı', ödülü verme | Geçti |  |
| P1 Görevli | Kullanılmış fişte onay düğmesi yok | Geçti |  |
| P1 Görevli | Geçersiz kod mesajı | Geçti |  |
| P1 Görevli | Ağ kesik (tarama) mesajı | Geçti |  |
| P1 Görevli | Ağ kesik (onay): belirsizlik + yeniden tara | Geçti |  |
| P2 Dorm Wars | Alasya (200/10=20) Girne'nin (300/20=15) önünde | Geçti | 1. sıra, Alasya Yurdu, senin yurdun, kişi başı 20,0 / 2. sıra, Lefke Evleri, kişi başı 15,04 / 3. sıra, Girne Yurdu, kişi başı 15,00 |
| P2 Dorm Wars | Yakın ortalamalar 2 ondalıkla ayrışır (15,04 / 15,00 / 14,96) | Geçti |  |
| P2 Dorm Wars | Üyesiz yurt yarış dışı | Geçti |  |
| P2 Dorm Wars | Ayrı göstergeler: ortalama, toplam, üye, sıra, fark, Benim katkım | Geçti |  |
| P2 Dorm Wars | Geri alınamazlık onayı | Geçti |  |
| P2 Dorm Wars | Seçim kaydedildi ve kilitli | Geçti |  |
| P2 Hafta dönüşü | Yeni hafta: eski puanlar listede yok | Geçti |  |
| P2 Hafta dönüşü | Yeni hafta: yurtlara puansız sıra verilmez | Geçti |  |
| P2 Hafta dönüşü | Geçen haftanın birincisi doğru (Zeynep Arslan) | Geçti |  |
| P2 Hafta dönüşü | Harcanabilir bakiye haftayla sıfırlanmaz | Geçti |  |
| Oturum | Oturum süresi doldu penceresi | Geçti |  |
| Oturum | Giriş ekranında rol seçimi yok | Geçti |  |
| Oturum | Giriş → 'Yetkin kontrol ediliyor' → ana ekran | Geçti |  |
| Oturum | Çıkış onaylı ve giriş ekranına döner | Geçti |  |
| Yerleşim | 360 px: taşma/yatay kaydırma/etiket | Geçti |  |
| Yerleşim | 360 px: dokunma alanları ≥ 44 px | Geçti |  |
| Yerleşim | 360 px + büyük yazı: taşma/yatay kaydırma/etiket | Geçti |  |
| Yerleşim | 360 px + büyük yazı: dokunma alanları ≥ 44 px | Geçti |  |
| Yerleşim | 390 px: taşma/yatay kaydırma/etiket | Geçti |  |
| Yerleşim | 390 px: dokunma alanları ≥ 44 px | Geçti |  |
| Yerleşim | 390 px + büyük yazı: taşma/yatay kaydırma/etiket | Geçti |  |
| Yerleşim | 390 px + büyük yazı: dokunma alanları ≥ 44 px | Geçti |  |
| Yerleşim | 430 px: taşma/yatay kaydırma/etiket | Geçti |  |
| Yerleşim | 430 px: dokunma alanları ≥ 44 px | Geçti |  |
| Yerleşim | 430 px + büyük yazı: taşma/yatay kaydırma/etiket | Geçti |  |
| Yerleşim | 430 px + büyük yazı: dokunma alanları ≥ 44 px | Geçti |  |
| Genel | Konsol hatası yok, dış ağ isteği yok | Geçti |  |
