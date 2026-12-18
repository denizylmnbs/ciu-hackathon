# Kullanılabilirlik testi ve iki telefon provası · Tur 3

**Doldurulacak form:** `TEST-FORMU.html` (tarayıcıda açılır, yazılanlar o tarayıcıda saklanır, CSV indirilebilir).
Bu dosya aynı görevlerin okunabilir kopyası ve prova düzenidir. Görev listesi tek kaynaktan gelir: `test/gorevler.js`.

## Durum
- **Saha testleri yapılmadı.** Tüm görevler "Denenmedi". Gözlenen sütunu boş.
- Gerekenler: `0005_events_weekly` ve `0006_event_notifications` migration'larının test veritabanına uygulanması, API v1'in test sunucusunda çalışması, Alp'in v1 ekranlarını içeren build'i, Deniz'in test hesapları (bkz. `DENIZ-NOTU.md`).
- Prototip üzerinde otomatik kontrol yapıldı (`kontrol/sonuc.md`). Bu, **simülasyondur**; gerçek kamera, gerçek ağ, gerçek iki cihaz ve gerçek kullanıcı davranışı yerine geçmez.

## Simüle edilen / sahada denenecek
| Konu | Prototipte | Sahada |
|---|---|---|
| Kamera ve izin penceresi | Sahte vizör, sahte sistem penceresi | Android ve iOS gerçek izin akışı, ayarlardan dönüş |
| QR okuma | Prova panelinden QR seçilir | Organizatör telefonundaki QR'ı başka telefon okur; parlaklık, mesafe, açı |
| İki telefon | Hesap değiştirme düğmesi (her hesap ayrı oturum saklar) | Gerçekten iki/üç cihaz |
| Eşzamanlı onay | Sırayla iki görevli oturumu | İki görevli aynı anda basar |
| Saat ve hafta dönüşü | "+15 dk", "Haftayı bitir" | Gerçek saat; hafta dönüşü test ortamında tetiklenmeli |
| Ağ kesintisi | "Kesik" anahtarı | Uçak modu |
| Bildirim yenileme | Gerçek 30 sn | Ön planda ~30 sn; arka plandan dönüşte |
| Büyük yazı / ekran okuyucu | %130 ölçek, etiket kontrolü | Telefon ayarında en büyük yazı; TalkBack / VoiceOver |

## Prova düzeni (iki telefon, gerektiğinde sırayla rol değişimi)
- **Telefon 1:** Organizatör → sonra Görevli 1.
- **Telefon 2:** Öğrenci A → (çıkış) Öğrenci B gerektiğinde.
- **Üçüncü ekran veya basılı test QR'ı:** eşzamanlı görevli onayında fiş QR'ı iki görevli telefonuna aynı anda gösterilir. Basılı QR yalnız test fişinden üretilir; gerçek fiş kodu basılmaz.
- Her geçişte çıkış yap: bir önceki hesabın rozet ve önbelleği görünmemeli (T26).

### Gözlemci için
1. Görev cümlesini aynen oku. Düğmenin yerini söyleme, yardım etme; takıldığı yeri yaz.
2. "Gözlenen"e ne yaptığını ve ne söylediğini yaz; tahmin yazma.
3. Sonuç: beklenen tam oluştuysa Geçti, oluşmadıysa Kaldı, yapılamadıysa Denenmedi (nedenini yaz).
4. Gerçek ad, e-posta, şifre, fiş kodu yazma. Katılımcıya kod ver: P1, P2…

### Ek kontrol listesi (prototipte geçti, sahada tekrar)
- Eşit 14. sıra: iki aynı görünen satır farklı profilleri açar; yenileme ve puan değişiminden sonra satır kaybolmaz/çiftlenmez.
- Harcamadan sonra haftalık sıra değişmez.
- Hafta dönüşü: geçen haftanın şampiyonları yeni puanlarla karışmaz; birden çok kazanan hepsi görünür.
- Yurt ortalaması: 200/10 yurdu 300/20 yurdunun önünde.
- Gizlilik: görevli önizlemesinde ve profillerde kişisel veri yok.
- Fiş iptali: istek gitmez, fiş aktif kalır.

## Görevler
| Görev | Rol | Ön koşul | Adımlar | Beklenen | Gözlenen | Sonuç | Önem | Sorumlu |
|---|---|---|---|---|---|---|---|---|
| T01 · Yarın öğleden sonra bir saatlik ağaç dikimi etkinliği oluştur. | Organizatör | Organizatör test hesabı açık. | Etkinlik oluştur → tür → gün/saat → gönder. Ters saat ve geçmiş bitiş de denensin. | Yalnız QR türleri; puan kilitli; hatalı saatte alan altında uyarı; çift dokunuşta tek etkinlik; başarıda detay ekranı. |  | Denenmedi | Yüksek | Alp |
| T02 · Şu an devam eden etkinliğin QR'ını katılımcılara göster. | Organizatör | Devam eden test etkinliği var. | Etkinliklerim → devam eden kart → detay. | Büyük QR, kalan süre, katılımcı sayısı. Ekran kararmıyor. |  | Denenmedi | Kritik | Alp |
| T03 · Bu etkinliğe katıl ve kaç puan kazandığını söyle. | Öğrenci A | A ilk kez katılıyor. Kamera izni hiç verilmedi. | QR Tara → izin → organizatör telefonundaki QR. | İzin açıklaması → sistem izni → vizör. Sonuçta toplam, çarpan, seri bonusu, yeni bakiye ve 'Kullanıldı'. |  | Denenmedi | Kritik | Alp |
| T04 · Aynı QR'ı bir kez daha okut. | Öğrenci A | T03 bitti. | Tekrar tara → aynı QR. | 'Bu etkinliğe zaten katıldın', bakiye değişmedi. |  | Denenmedi | Yüksek | Deniz |
| T05 · Aynı etkinliğe sen de katıl. | Öğrenci B | B ayrı telefonda ya da A çıkış yapıp B girdi. | QR Tara → aynı QR. | B başarılı. Organizatör ekranında QR açık kalır, 'Kullanıldı' görünmez, katılımcı sayısı arttı. |  | Denenmedi | Kritik | Deniz |
| T06 · Uygulamayı kapatıp aç; bu etkinliğe katıldığını göster. | Öğrenci A | T03 bitti. | Uygulamayı tamamen kapat → aç → QR Tara. | Katılım 'Kullanıldı' olarak duruyor (/me/events). |  | Denenmedi | Yüksek | Alp |
| T07 · Yeni duyurulan etkinliğin ne zaman başlayacağını bul. | Öğrenci A | ~15 dk sonra başlayan test etkinliği var. A ve B okumadı. | Çan → yaklaşan satır. | Yalnız zaman bilgisi, QR yok. Listeyi açmak hepsini okumaz; satırı açınca rozet 1 azalır. |  | Denenmedi | Yüksek | Alp |
| T08 · Bildirimlerine bak; kaç yeni bildirimin var? | Öğrenci B | T07'de A okudu, B okumadı. | Ana ekran → çan. | B'nin rozeti A'nın okumasından etkilenmemiş. |  | Denenmedi | Kritik | Deniz |
| T09 · Etkinlik başlayınca bildirimden katıl. | Öğrenci A | Etkinlik başladı; A ön planda bekliyor. | ~30 sn içinde rozet; çan → aynı satır → QR tara → okut. | Aynı satır 'Etkinlik başladı.' ile yeniden okunmamış; tek uyarı; katılınca satır listeden çıkar. |  | Denenmedi | Yüksek | Alp |
| T10 · İnterneti kapatıp bildirimleri yenile, sonra interneti aç. | Öğrenci A | Uçak modu kullanılabilir. | Uçak modu → çan → yenile → uçak modu kapat → yeniden dene. | Eski liste korunur, hata ve 'Yeniden dene'; bağlantı gelince düzelir. |  | Denenmedi | Orta | Alp |
| T11 · Bir çamaşırhane fişi al ve görevliye göstermeye hazırla. | Öğrenci A | A'nın bakiyesi yeterli. | Ödüller → al → onay → fişi göster. | Fiyat ve yeni bakiye onayda; çift dokunuş tek fiş; fiş ekranında QR, kod ve 'Fiş QR kodunu görevliye göster.'. Fişi tüketen düğme yok. |  | Denenmedi | Kritik | Alp |
| T12 · Öğrencinin fişini kontrol et ama ödülü vermeden vazgeç. | Görevli 1 | T11'deki fiş aktif. | Fiş tara → önizleme → İptal. | Önizlemede yalnız ödül adı, tür, durum. İptalde istek gitmez; öğrencide fiş aktif. |  | Denenmedi | Kritik | Alp |
| T13 · İkiniz aynı fişi aynı anda onaylayın. | Görevli 1 + Görevli 2 | Aktif fiş; iki görevli oturumu; fiş QR'ı üçüncü ekranda ya da basılı test QR'ı. | İkisi de tarar → önizleme → aynı anda onay. | Biri 'Kullanım onaylandı', diğeri 'Bu fiş az önce kullanıldı · Ödülü verme'. Fiş bir kez kullanılır, puan ikinci kez düşmez. |  | Denenmedi | Kritik | Deniz |
| T14 · Fişin kullanıldı mı, kontrol et. | Öğrenci A | T13'te fiş ekranı A'da açıktı. | Hiçbir şeye dokunmadan bekle; gerekirse yenile. | Birkaç saniyede 'Görevli onayladı', 'Kullanıldı', QR gizli. |  | Denenmedi | Yüksek | Alp |
| T15 · Kullanılmış bir fişi tekrar tara. | Görevli 2 | T13 bitti. | Fiş tara → aynı QR. | 'Kullanılmış' durumu; onay düğmesi yok. |  | Denenmedi | Yüksek | Alp |
| T16 · İnternet kesikken bir fişi onayla. | Görevli 1 | Aktif test fişi. | Önizleme sonrası uçak modu → onay. | 'Onay gönderilemedi… fişi yeniden tara'. Yeniden taramada gerçek durum görünür. |  | Denenmedi | Orta | Deniz |
| T17 · Bir öğrencinin fişini onaylamayı dene. | Organizatör | Organizatör hesabı. | Uygulamada fiş onayına giden yol ara. | Fiş onayı yolu yok; derin bağlantıyla açılırsa 'Bu ekrana erişimin yok'. |  | Denenmedi | Yüksek | Alp |
| T18 · Bu haftaki sıranı ve bir üstündekine kaç puan kaldığını söyle. | Öğrenci A | Test sıralaması yüklü. | Ana ekran kartı → Tümünü gör. | Kendi satırı 'Sen' ve vurgulu; fark ve hafta bitiş geri sayımı doğru. |  | Denenmedi | Yüksek | Alp |
| T19 · 14. sıradaki ikinci kişinin son aktivitelerine bak. | Öğrenci A | 14. sırada aynı adlı iki kişi var. | Sıralama → 14'teki ikinci satır → profil → geri → diğeri. | Her satır kendi profilini açar; geri dönünce konum korunur. Profilde e-posta, bakiye, kimlik yok. |  | Denenmedi | Kritik | Alp |
| T20 · Bir ödül al, sonra haftalık sırana tekrar bak. | Öğrenci A | Bakiye yeterli. | Ödüller → al → sıralama. | Bakiye düştü, haftalık puan ve sıra değişmedi. |  | Denenmedi | Yüksek | Deniz |
| T21 · Yurdunun bu haftaki durumunu ve senin katkını bul. | Öğrenci A | A yurtlu; 200/10 ve 300/20 yurtları var. | Ana ekran → Dorm Wars. | Ana ölçü kişi başı ortalama; 20 ortalamalı yurt 15'in önünde; katkı ayrı. |  | Denenmedi | Yüksek | Deniz |
| T22 · Kendine bir yurt seç. | Öğrenci B | B yurtsuz. | Dorm Wars → seç → onay. | Geri alınamazlık onayı; seçim kilitli; üyesiz yurt seçilebilir. |  | Denenmedi | Orta | Alp |
| T23 · Geçen haftanın birincisini bul. | Öğrenci A | Hafta dönüşünden sonra (Pazartesi 00.00 Kıbrıs) ya da test ortamında hafta dönüşü. | Ana ekran kartı. | Eşit liderlerin hepsi; kazanan yoksa boş durum; yeni hafta puanlarıyla karışmıyor. |  | Denenmedi | Orta | Deniz |
| T24 · Yazı boyutunu en büyüğe al; bakiyeni, sıranı ve fişini bul. | Öğrenci A | Telefon ayarı en büyük yazı; mümkünse 360 px genişlikli telefon. | Ana ekran, sıralama, fiş ekranı. | Taşma, üst üste binme yok; düğmeler en az 44 px. |  | Denenmedi | Orta | Alp |
| T25 · Ekran okuyucuyla kendi sıranı ve okunmamış bildirim sayını bul. | Öğrenci A | TalkBack / VoiceOver açık. | Sıralama satırları, çan. | Satır '9. sıra, sen, Ad, 150 haftalık puan' gibi okunur; çan sayıyı söyler. |  | Denenmedi | Orta | Alp |
| T26 · Çıkış yap ve tekrar gir. | Herkes | Her rol için bir kez. | Hesabım → Çıkış → giriş. | Girişte rol seçimi yok; 'Yetkin kontrol ediliyor' sonrası role uygun ana ekran; önceki hesabın bildirim/rozeti görünmez. |  | Denenmedi | Yüksek | Alp |
