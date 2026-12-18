# Alp için uygulama notları · Tur 3

Kaynak: `design/tur3/prototip.html` (tıklanabilir) ve `design/tur3/onizleme/*.png`.
Sözleşme: Deniz'in ilettiği **API v1** kopyası. Repodaki `docs/API.md` tüm dallarda hâlâ v0. Aşağıdaki uç adları v1'den alındı. "VARSAYIM" yazan maddeler v1'de tanımlı değil, Deniz'in teyidi gerekiyor.
Mobil kod okunan sürüm: `origin/mobile` **b704b9a** ("integrate event notifications…"), salt okunur. Mobil koda dokunulmadı.

---

## 1. Mevcut mobil koddaki durum ve kalan farklar

Senin son commit'inde zaten tamam olanlar (koddan okundu, cihazda denenmedi):
- Görevli önizlemesinde fiş kodu yazısı kaldırılmış; yalnız ödül adı ve tür var. Kullanılmış fişte onay yok.
- `mocks/week.ts` `ranked()` eşitlikte publicId artan sıralıyor; rank 1,1,3.
- Sıralama satırları `publicId` anahtarlı; profilden dönüşte satır vurgusu var.
- Çan yalnız öğrencide, `userId` anahtarlı; 30 sn yenileme, ön planda; 404'te satır kalkıyor; okuma açınca gidiyor.

Kalan farklar (önem sırasıyla; 14.00 kuralına göre yalnız küçük düzeltmeleri şimdi yap, gerisi sonraki tur):

| # | Dosya | Şu an | Tasarım | Boyut |
|---|---|---|---|---|
| 1 | `components/Notifications.tsx` uyarı | `announced` yalnız bellekte; uygulama yeniden açılınca aynı okunmamış aşama için `Alert` tekrar çıkar | Uyarı **öğrenci + eventId + phase** başına bir kez: anahtarları AsyncStorage'da tut. Engelleyici `Alert` yerine ana ekranda kapanabilir bant önerilir | Küçük |
| 2 | `Notifications.tsx` rozet | Sayı sınırsız | `count > 99 ? "99+" : count`; rozet çanın sağ üstünde, metin taşmasın | Çok küçük |
| 3 | `Notifications.tsx` 409 metni | "Etkinlik başladı. Yeni bildirimi açabilirsin." | **"Etkinlik durumu değişti"** başlığı + güncel satır (aşama bitmiş de olabilir) | Çok küçük |
| 4 | `Scanner.tsx` sonuç dökümü | `multiplier`/`bonus` null değilse hep yazılıyor ("Çarpan · 1×", "Seri bonusu · 0") | Çarpan yalnız >1 ise "Jackpot ×3 · +fark"; bonus yalnız >0 ise; altında **Toplam** | Çok küçük |
| 5 | `app/(tabs)/events.tsx` tarih | Serbest metin `YYYY-AA-GG SS:DD` (Kıbrıs saati) | Gün listesi + 15 dk'lık saat listesi; hata alan altında | Orta · sonraki tur |
| 6 | Dorm Wars ondalık | (kontrol edilmedi) | Komşu yurtlar 1 ondalıkta eşit görünüyorsa 2 ondalık; 0 puanlı yurda yeni haftada sıra/madalya gösterme | Küçük |

`activities.tsx` içindeki "Bildirim gönder" **arıza bildirimi**dir; çanla karışmasın.

---

## 2. Tema (değişmedi, Tur 2 geçici tokenlarıyla aynı)

- Yazı: Nunito Sans (`NunitoMedium/Bold/Heavy/Black` = 500/700/800/900). Prototipte yerel değişken font kullanıldı.
- Renk: primary `#087950`, dark `#06583f`, bg `#f6f8f5`, kart `#fff`, metin `#162f27`, danger `#b83333`, pale `#e3f6eb`, border `#e1e9e3`.
- Tur 2'de eklenen geçici durum renkleri: mutedStrong `#5b6b65`, dangerBg `#fdecec`, warn `#8a5300`/`#fff4d6`, info `#1f5f9e`/`#e5f1ff`, used `#4b5a55`/`#eef2ef`.
- Boşluk 4/8/16/24/32. Ekran iç boşluğu 18 (mevcut), kartlar arası 16, kart içi 12–16.
- Köşe: düğme/giriş/banner **14**, kart/sayfa **22**.
- Yazı hiyerarşisi: H1 25/900, H2 19/900, H3 16/800, gövde 15/500–800, yardımcı 13, etiket 12/800.
- Dokunma alanı **en az 44×44**. Ana düğme 52 yüksek. Liste satırı 56–64.
- Durum her zaman **renk + metin + simge**. Örn. okunmamış: kırmızı nokta + "Yeni · okunmadı" + kalın başlık.

## 3. Görseller (Ali'nin gönderdikleri)

Hepsi `design/tur3/assets/gorseller/` altında, 256 px şeffaf PNG. 2000 px orijinaller `assets/orijinal/` altında.

| Dosya | Nerede |
|---|---|
| `logo.png` | Üst çubukta "EcoCampus" yazısının solu (32 px); giriş ekranı (88 px); organizatör boş durumu |
| `kupa.png` | "Bu haftanın yarışı" başlığı; Topluluk › Haftalık sıralama; "Geçen haftanın birincisi" alanları |
| `madalya-1/2/3.png` | Kişi ve yurt satırlarında **gerçek rank** 1–3 için sıra çipi (38 px). Rank 4+ için yuvarlak gri numara |
| `fis.png` | Fiş alındı başarı ekranı; Fişlerim boş durumu; görevli ana ekranı; fiş görseli olmayan ödüller |
| `kahve.png` | "Kahve fişi" ödülü görseli |
| `rozet-*.png` | Seviye rozeti: bronze=tohum, silver=gri filiz, gold=altın bitki, platinum=defne, diamond=mavi elmas. **Ali'nin eşlemesi; seviye adlarıyla uyumu sen de bak.** |

Madalya kuralı: madalya numarası `rank` değerinden gelir, satır sırasından değil. İki birinci varsa ikisi de altın, sonraki rank 3 bronz alır; gümüş hiç görünmez.

---

## 4. Ekran bazında: hangi alan gösterilir, dokununca ne olur

### Ortak / oturum
- **Giriş**: rol seçimi yok. Başarılı girişten sonra "Yetkin kontrol ediliyor…" (`GET /me` beklenirken), sonra `user.role`'e göre kök ekran: student → Ana sayfa, organizer → Etkinliklerim, staff → Fiş kontrolü.
- **401** herhangi bir istekte: "Oturumun sona erdi" penceresi, tek düğme "Giriş yap" → token sil, girişe dön.
- **403** (`forbidden`): "Bu ekrana erişimin yok" tam ekran + "Ana ekrana dön". Organizatör fiş onayına gidemez.
- **Çıkış**: Hesabım › Çıkış yap → onay penceresi (Çıkış yap / Vazgeç).

### Öğrenci ana ekranı
| Öğe | Alan | Dokununca |
|---|---|---|
| Çan + rozet | `GET /me/notifications` → `unreadCount` | Bildirim merkezi. 0'da rozet gizli, >99 "99+" |
| Fiş simgesi | — | Fişlerim |
| Bakiye kartı | `GET /me` → `balance` = **harcanabilir bakiye** | — |
| Seviye satırı | `GET /progress` → `level`, `earned` = **ömür boyu kazanım** | — |
| "Bu hafta N puan · K. sıra" | `GET /competition` → `me.points`, `me.rank` = **haftalık puan** | — |
| QR okut | — | QR Tara sekmesi |
| Bu haftanın yarışı | `competition.top` (≤3 satır) + `competition.me` (ilk üçte değilse, "• • •" ile ayrılır) | Satır → kişi profili; "Tümünü gör" → tam sıralama |
| Geri sayım | `competition.weekEndsAt` | — |
| Geçen haftanın birincisi | `competition.previousWinners.people` (eşitse hepsi, "(eşit)") | — |
| Dorm Wars mini | `competition.dorm` (`average`, `rank`) | Dorm Wars |

Üç puanın adı ayrı kalsın: **Harcanabilir bakiye**, **Haftalık puan**, **Ömür boyu kazanım**. Harcama haftalık puanı ve seviyeyi düşürmez; ekranda bir kez yazıyor.

### Kişi satırı (yurt satırından AYRI bileşen)
- Anahtar: **`publicId`**. Dokununca `GET /profiles/:publicId`.
- Gösterilen: sıra çipi, baş harf avatarı (renk publicId'den), ad, puan. Eşit sırada alt satır "Eşit · N kişi". UUID asla yazılmaz.
- Kendi satırın: `publicId === me.user.publicId` → "Sen · Ad", açık yeşil zemin + solda 4 px yeşil şerit.
- **`rank` yalnız gösterim içindir.** Liste anahtarı, vurgulama, profil açma ve "geri dönünce vurgula" işlemleri publicId ile yapılır. Rank veya ad ile eşleme yaparsan iki "Ada"dan yanlışı açılır.
- Profilden geri dönünce kaydırma konumu korunur, açılan satır 1,4 sn sarı yanıp söner.

### Tam sıralama
- `GET /leaderboard?scope=global|faculty`. Sekmeler: **Genel / Fakültem**.
- Üstte "Sıran" kartı: `rank`, `points`, `gap`. `gap` null ise "Liderdesin" (eşit liderde "Liderliği N kişi paylaşıyor").
- Açılışta kendi satırına kaydır (bir kez).
- Fakülte yoksa sunucu genel listeyi döndürebilir; yanına "Fakülte bilgin tanımlı değilse genel sıralama gösterilir." notu. Fakülte adı uydurulmaz.
- Yenile simgesi → listeyi yeniden çek; satırlar publicId ile eşlendiği için kayıp/çift olmaz (prototipte kontrol edildi).

### Kişi profili
- Yalnız `name`, `points` (haftalık), `activities[]` (son 5, `title` + `createdAt` tarihi). Baş harf avatarı.
- Durumlar: yükleniyor (iskelet), aktivite yok, 404 "Profil bulunamadı", hata "Profil yüklenemedi" + Tekrar dene.
- Kendi profiline sıralamadan girersen üstte "Diğer öğrenciler profilini böyle görür." notu. Özel profil (Hesabım) ayrı kalır.

### Dorm Wars
- `GET /dorms` → `[{id,name,students,points,average,rank,gap}]`. Anahtar **`id`**.
- Büyük sayı: **kişi başı ortalama** (`average`). Ayrıca: sıra, üstteki ortalamaya fark (`gap`), toplam haftalık puan (`points`), kayıtlı üye (`students`), **Benim katkım** (`competition.contribution`).
- Sıralamayı **sunucunun `rank`'i** belirler, ekranda yuvarlanmış sayı değil. Gösterim: 1 ondalık; komşu farklı sıralı yurt aynı 1 ondalığa yuvarlanıyorsa 2 ondalık (örn. 15,04 / 15,00 / 14,96).
- Üyesiz yurt (`average/rank/gap = null`): "Yarış dışı · kayıtlı üye yok" bölümünde, "–" ile.
- Yurt seç: liste (üyesiz yurt da seçilebilir) → Devam → "Bu seçim geri alınamaz" onayı → "Seç ve kilitle". Seçim sonrası "Seçimin kilitli" etiketi. 409 `dorm_locked` mesajı hazır. **Yurt seçme ucu v1 metninde yok; prototipte `PUT /me/dorm` adıyla geçici. Mevcut mobil uç neyse onu kullan.**
- Fakülte sekmesi yurt listesini değiştirmez.

### Bildirim merkezi (çan)
| Öğe | Alan | Dokununca |
|---|---|---|
| Satır | `items[]`, anahtar **`eventId`** | Alt sayfa açılır **ve** `PUT /me/notifications/:eventId/read {phase}` gönderilir |
| Durum etiketi | `phase`: upcoming → "Yaklaşıyor", started → "Başladı" | — |
| Metin | `title`, `message`, `startsAt`–`endsAt` (Kıbrıs) | — |
| Okundu | `read` → "Okundu" / "Yeni · okunmadı" + nokta | — |

- Listeyi açmak hiçbir şeyi okunmuş yapmaz. "Tümünü okundu işaretle", silme, push, izin istemi **yok**.
- Yaklaşan alt sayfa: yalnız zaman bilgisi ve "Başlamasına X". Başlamış: "Etkinlik başladı." + **QR tara** düğmesi → QR Tara sekmesi. Bildirimde QR görseli **yok**.
- PUT yanıtı: 200 → satırı okundu yap, `unreadCount` -1 (iyimser). **409 `phase_changed`** → "Etkinlik durumu değişti" bandı + listeyi yenile. **404** → listeyi yenile (etkinlik bitti/katıldın/pasif).
- Uygulama ön plandayken yaklaşık **30 sn'de bir** `GET /me/notifications`. Ayrıca ekran odağa gelince.
- Ana ekrandaki uyarı bandı: **kullanıcı + eventId + phase** başına bir kez. Aynı aşama her yenilemede yeniden bant çıkarmaz; started gelince bir kez daha çıkar.
- Okundu bilgisi sunucuda öğrenci+phase bazlı; A'nın okuması B'yi etkilemez. İstemcide hesaplar arası önbelleği (React Query) **çıkışta temizle**.

### QR Tara (öğrenci)
- Durum sırası: izin açıklaması ("Kamerayı aç") → işletim sistemi izni → vizör; red → "Ayarları aç" + "Tekrar dene".
- Okununca kamera durur, "QR doğrulanıyor…" katmanı; ikinci okuma bu sırada yok sayılır.
- `POST /activities/scan` başarı: büyük "+awarded EcoPoint", döküm (taban `activity.points`, "Jackpot ×`multiplier`" farkı, "Seri bonusu +`bonus`", toplam), "Yeni bakiyen `newBalance`". `eventId` varsa "Kullanıldı · Bu etkinlikten puanını aldın" (kişiye özel).
- Hatalar ayrı ekran metinleri: `already_scanned` (bilgi, "Kullanıldı" etiketi, bakiye değişmedi), `invalid_qr`, `event_not_started`, `event_expired`, `cooldown`, `daily_limit`, ağ hatası ("puan eklenmedi" + Tekrar dene). Metinler prototipte birebir.
- Tekrar girişte kullanım: `GET /me/events` → `[{eventId, used}]`. **Katalog yok**; başlığı bu cihazda alınan scan yanıtındaki `activity.title`'dan hatırla (AsyncStorage), bilinmiyorsa "Katıldığın etkinlik" yaz. Bildirim alt sayfası açıkken eventId burada varsa QR tara yerine "Kullanıldı".

### Ödüller ve Fişlerim
- Katalog: ad, tür, stok, fiyat. Stok 0 → "Tükendi" pasif; bakiye yetmez → "N puan eksik" pasif; ikisi de 44 px.
- Al → alt sayfa: fiyat, bakiye → yeni bakiye, "Haftalık yarış puanın değişmez." → Satın al (çift basmaya kapalı) / Vazgeç. Hatalar: `insufficient`, `out_of_stock`, ağ ("Puan harcanmadı").
- Fiş detayı (aktif): ödül adı, "Aktif", bilgi bandı **"Fiş QR kodunu görevliye göster."**, büyük QR (232 px, beyaz zemin, siyah kenar), altında kod. 32 karakterli kod 4'lü gruplarla ve satır kaydırarak yazılır; taşmaz (kontrol edildi). 8 karakterli eski kod olduğu gibi.
- Aktif fiş açıkken **3 sn'de bir** `GET /vouchers`. `status` `used` olursa: "Görevli onayladı" bandı, "Kullanıldı", QR gizlenir, kodun üstü çizilir.
- Öğrencide fişi tüketen düğme **yok**.

### Organizatör
- Kök: **Etkinliklerim** (`GET /events`). Bölümler: Devam eden / Yaklaşan / Sona eren (istemci `now` ile `startsAt/endsAt` karşılaştırır). Kart: başlık, Kıbrıs tarih-saat, durum etiketi, `participants`, kalan süre. Boşsa "İlk etkinliğini oluştur".
- **Oluştur**: yalnız `verification === "qr"` aktivite türleri (`GET /activities`, koda gömme). Taban puan türden, salt okunur kilitli alan. Başlangıç/bitiş: gün + saat seçici (Kıbrıs). Kurallar: başlangıç < bitiş, bitiş > şimdi; hata metni alanın altında. Gönderirken düğme "Oluşturuluyor…" ve pasif. Başarı → detaya **replace** ile geç (geri tuşu forma dönmesin) + "Etkinlik oluşturuldu." bildirimi. Serbest puan, kod, konum, özel başlık, düzenleme, silme **yok**.
- **Detay** (`GET /events/:id`): yaklaşan → geri sayım + kilitli QR alanı; devam eden → büyük QR (`qr` alanı, örn. `EVT-…`), altında "N sa M dk kaldı · HH:MM'de kapanır", katılımcı sayısı; biten → "QR kapatıldı". Ekranda **3 sn'de bir** yenile (katılımcı sayısı). İlk öğrenciden sonra QR **kapanmaz**, "Kullanıldı" görünmez. Açık QR ekranında ekran kararmasın: projede uygun bir paket zaten varsa kullan, yoksa yeni bağımlılık eklemeden "parlaklığı artır" notu yeterli. 404/ağ → "Etkinlik açılamadı" + Tekrar dene + Etkinliklere dön.

### Görevli
- Kök: **Fiş kontrolü** → "Fiş tara" → kamera → `POST /vouchers/preview {code}` → önizleme.
- Önizleme: durum etiketi, **ödül adı**, **tür**. Başka bir şey yok.
- Aktif: "Kullanımı onayla" (çift basmaya kapalı) + "İptal". **İptal istek göndermez**, fiş aktif kalır, sonuç "İptal edildi".
- Kullanılmış: onay düğmesi yok, "Bu fiş kullanılmış · Ödülü verme".
- `POST /vouchers/confirm` sonuçları: 200 → "Kullanım onaylandı · ek puan düşmez"; **409 `already_used`** → "Bu fiş az önce kullanıldı · Başka bir görevli onaylamış olabilir. Ödülü verme."; 404 → "Fiş bulunamadı"; 403 → yetki yok; **ağ kesintisi** → "Onay gönderilemedi; kaydedilip kaydedilmediği belli değil. Ödülü vermeden önce fişi yeniden tara." (yeniden preview gerçek durumu söyler).

---

## 5. Anahtarlar ve sıralama kuralları (tek tablo)

| Liste | Anahtar | Not |
|---|---|---|
| Kişi sıralaması, profil | `publicId` | rank yalnız gösterim. Eşitlikte UUID artan (sunucu) |
| Yurtlar | `id` | ortalamaya göre; üyesizde null |
| Bildirimler | `eventId` | okundu: öğrenci + `phase` |
| Etkinlikler | `id` | `/me/events` yalnız `{eventId, used}` |
| Fişler | `id` | kod 8 veya 32 karakter |

Hafta: Pazartesi 00.00 **Asia/Nicosia**. Geri sayım `weekEndsAt`'ten. Hafta dönünce `previousWinners` yeni haftanın puanlarıyla karışmaz; yeni haftada liste boşsa "Yeni hafta başladı" boş durumu.

## 6. Erişilebilirlik
- Her satır tek `accessibilityLabel`: "14. sıra, Ada, 80 haftalık puan, eşit sıra". Kendi satırında "sen".
- Çan: "Bildirimler, 3 okunmamış". Rozet sayısı ayrıca okunmaz.
- Madalya görsellerinin etiketi "1. sıra"; dekoratif görseller (`kupa`, `logo` yazının yanında) etiketsiz.
- Büyük yazı (%130) ve 360 px'te taşma yok; uzun adlar tek satırda üç noktayla kesilir, tam ad etiketle okunur.
- Odak sırası: üst çubuk → içerik → sekme çubuğu. Alt sayfa açılınca odak başlığa.

## 7. Prototipte simüle edilenler (gerçek cihazda ayrıca denenecek)
Kamera ve izin pencereleri, saat ilerletme, ağ kesintisi, ikinci telefonun onayı, 30 sn yenileme (prototipte gerçek 30 sn), fiş ekranının 3 sn yenilemesi. Ayrıntı: `KULLANILABILIRLIK-TESTI.md`.
