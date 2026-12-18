# Alp'e tasarım teslimi — Tur 2 (canlı test sonrası)

Hazırlayan: Ali · Dal: `design` · Görsel kaynak: `design/tur2/ekranlar.html` (tarayıcıda aç) · PNG önizlemeler: `design/tur2/onizleme/`

> **GEÇİCİ** yazan renk ve ölçüler bu turda öneridir. Ekip onaylayana kadar `theme.ts`'e "geçici" yorumuyla ekle.
> Bu dosyadaki işler yeni hedeflerdir; mevcut kodda henüz yoktur. Sunucu tarafı gereken uçlar `DENIZ-NOTLARI.md`'de.

---

## 1. Teslim mesajı (Alp'e gönderilecek metin)

> Selam Alp, canlı test sonrası tasarım turu `design` dalında, `design/tur2/` klasöründe hazır.
>
> **Önce bak:** `onizleme/` altındaki 7 PNG (her biri bir bölüm). Ölçü ve metinlere yakından bakmak için `ekranlar.html`'i tarayıcıda aç. Ekranlar 390 ve 360 px genişlikte, bütün metinler gerçek Türkçe metin.
>
> **İlk teslim (iki telefonla test edilecek):**
> 1. Organizatör paneli: etkinlik oluşturma, büyük QR, geçerlilik süresi, katılımcı sayısı (O1–O4). Puan sistemden gelir, alan kilitli.
> 2. Öğrenci tarama sonucu artık ayrı ekran: başarı, zaten katıldın, süresi dolmuş kod, kamera izni reddi, "Kullanıldı" etkinlik detayı (S1–S7).
> 3. Fiş: öğrencide sadece "Fişi göster". **"Kullanıldı olarak işaretle" düğmesi kaldırılıyor** (`vouchers.tsx`). Görevli ekranı: Fişi tara → ödül kontrolü → Kullanımı onayla / Vazgeç (F1–F6).
>
> **İkinci teslim:** ana ekranda bakiyenin altında kompakt haftalık kart (H1–H3), tam sıralama → profil → geri (L1, P2, P3), Dorm Wars yeniden düzeni (D1–D4), durum tablosu (bölüm 7).
>
> **Senden ricam / hata notu:** canlı testte konsolda `same key .8:$14` uyarısı görüldü. Eşit sıradaki iki kişi aynı anahtarı alıyor. `Board.tsx`'te `PodiumPlace key={item.rank}` ve `StudentRow key={i}` var; ikisi de sunucudan gelecek `userId` ile değişmeli. Aynı adı taşıyan iki kişi olabileceği için "benim satırım" eşleşmesi de ad yerine `userId` ile yapılmalı (şu an `item.name === user?.name`).
>
> Sunucudan gereken alanları (userId, haftalık puan, rol, fiş onayı) Deniz'e ayrı not olarak ilettim. API.md'yi Deniz güncelleyince `types.ts`'i birlikte eşlersiniz. Takıldığın yerde ekran kodunu (ör. "F2") yazman yeterli.
> — Ali

---

## 2. Renkler

Mevcut (`theme.ts`, değişmiyor): `primary #087950`, `dark #06583f`, `pale #e3f6eb`, `bg #f6f8f5`, `card #fff`, `muted #687872`, `text #162f27`, `border #e1e9e3`, `danger #b83333`.

| Token | Değer | Kullanım | Kontrast | Durum |
|---|---|---|---|---|
| `mutedStrong` | `#5b6b65` | `bg` üstündeki 12–13 px yardımcı metin (`muted` bg'de 4.35:1, sınırın altında) | 5.6:1 beyaz | GEÇİCİ |
| `dangerBg` | `#fdecec` | hata kutusu zemini, metin `danger` | 5.2:1 | GEÇİCİ |
| `warn` / `warnBg` | `#8a5300` / `#fff4d6` | süre doldu, bağlantı kesildi, kalıcı seçim uyarısı | 5.8:1 | GEÇİCİ |
| `info` / `infoBg` | `#1f5f9e` / `#e5f1ff` | zaten katıldın, eşitlik, bilgi | 5.8:1 | GEÇİCİ |
| `used` / `usedBg` | `#4b5a55` / `#eef2ef` | kullanıldı, pasif düğme, salt okunur alan | 6.4:1 | GEÇİCİ |
| madalya altın | zemin `#fff4cf`, halka `#f6bb31`, yazı `#805000` | 1. sıra rozeti (Board.tsx'teki değerler) | 6.2:1 | mevcut |
| madalya gümüş | `#edf2fa` / `#9fb2cb` / `#3b526e` | 2. sıra | — | mevcut |
| madalya bronz | `#ffebe0` / `#e89868` / `#883f19` | 3. sıra | — | mevcut |
| QR | saf `#000` modül, `#fff` zemin | etkinlik ve fiş QR'ı; renkli QR yok | 21:1 | GEÇİCİ kural |

`orange #f87922` beyaz üstünde 2.7:1 → **metin rengi olarak kullanma**, sadece süsleme ve çizgide kullan.

## 3. Yazı (Nunito Sans, mevcut `fonts`)

| Rol | Boyut / ağırlık | Nerede |
|---|---|---|
| Ekran başlığı | 25 / black (360 px'te 22) | "QR Tara", "Merhaba, Ece!" |
| Bölüm başlığı | 19 / black (kart içinde 17, 360'ta 16) | "Bu haftanın yarışı" |
| Kart başlığı | 16 / heavy | etkinlik adı, ödül adı |
| Gövde | 15 / regular | açıklamalar, banner metni |
| Yardımcı | 13 / regular-bold, renk `mutedStrong` | tarih, ipucu |
| Etiket | 12 / heavy, büyük harf istatistik etiketi | "PUAN / KİŞİ" |
| Büyük puan | 40 / black, -1.5 harf aralığı | "+30 EcoPoint" |
| Bakiye | 36 / black | bakiye kartı |
| Fiş kodu | 20 / black, harf aralığı 3 | "EC-7K3P-92" |
| Düğme | 16 / heavy (küçük düğme 15) | tüm düğmeler |

## 4. Boşluk, köşe, ölçü

- Mevcut `spacing` (4/8/16/24/32) korunur; **GEÇİCİ** ek: `12` (kart içi sık liste, banner iç boşluğu 14).
- Sayfa kenarı 18, bölümler arası 16 (sık ekranlarda 12). Kart iç boşluğu 16, liste kartı 12.
- Köşe: kart 22 (`radius.lg`), düğme/alan/banner 14 (`radius.md`), QR çerçevesi 18, pill 99.
- Düğme yüksekliği **52** (küçük düğme 44). Form alanı 52. Liste satırı en az **48**. Geri, kapat, fener, "Tümünü gör": en az **44×44**.
- Sıra rozeti 34×30, avatar 34 (profilde 84). Ortadaki QR sekme düğmesi 58×58.
- QR: etkinlik 248×248, fiş 210×210; 4 modül beyaz sessiz alan + 18 px beyaz iç boşluk + 2 px `text` renkli çerçeve.

## 5. Bileşenler (ui.tsx / Board.tsx için)

| Bileşen | Açıklama | Ekran |
|---|---|---|
| `StatusBanner` | tür: `ok · info · warn · err · used`. **Her zaman ikon + kalın başlık + metin.** | S, F, D |
| `ResultScreen` | 84 px yuvarlak ikon rozeti + başlık + alt metin + altta 1–2 düğme | S3–S5, F2–F5 |
| `Pill` | ikon + kısa metin (Aktif, Kullanıldı, Eşit · 2 kişi, Geçen hafta 1.) | her yer |
| `RankChip` | 1–3 madalya renk + halka, diğerleri gri; **numara her zaman yazılı**; sıralanmayan "–" | H, L, D |
| `LeaderRow` | rozet + avatar + ad (tek satır, …) + puan (asla kısalmaz) + isteğe bağlı alt satır | H, L, D |
| `MyRow` vurgusu | `pale` zemin + sol 3 px `primary` şerit + "Sen ·" öneki | H, L, D |
| `DormRow` | `LeaderRow` ile aynı + ilerleme çubuğu (6 px) + "200 puan · 10 üye" alt satırı | D |
| `WeeklyCard` | başlık + "Tümünü gör" + tarih aralığı/kalan süre + en fazla 3+1 satır | H |
| `QrFrame` | beyaz kutu, siyah QR, altta kod veya ipucu; `demo` bayrağında sarı çizgili "DEMO" etiketi | O3, F |
| `UsedOverlay` | QR üstünde yarı saydam beyaz + çerçeveli "KULLANILDI" damgası | F4 |
| `StatGrid` | 2 sütun; değer 22/black, etiket 12/heavy | O3, D |
| `LockedField` | `usedBg` zemin + kilit ikonu + açıklama satırı | O2 |
| `Skeleton` | satır/kart iskeleti; spinner yerine liste ekranlarında | bölüm 7 |
| `Segmented` | "Öğrenciler / Yurtlar", 40 yükseklik, kap 48 | L1 |
| `ConfirmSheet` | alttan açılan pencere; kalıcı işlemler (yurt seçimi, etkinliği erken bitir) | D3, O3 |

İkonlar (MaterialCommunityIcons karşılığı): başarı `check-circle`, bilgi `information-outline`, süre `clock-outline`, hata `alert-outline`, ağ `wifi-off`, kilit `lock-outline`, eşitlik `equal`, taç `crown-outline`, kamera kapalı `camera-off-outline`, tara `qrcode-scan`, fiş `ticket-confirmation-outline`.

## 6. Dokunma sonrası davranış

| Öğe | Davranış |
|---|---|
| Tüm düğmeler | basılıyken opaklık 0.7 (mevcut `Tap`), istek sürerken pasif + metin "…ılıyor…" (çift dokunma engeli) |
| Kamera ilk okuma | kilitlenir, tek istek gider; başarıda kısa titreşim (Expo Go'da var olan bir paketle yapılamıyorsa atla, yeni paket ekleme) |
| Tarama sonucu | ayrı ekran; "Yeni QR okut" kamerayı yeniden açar; başarıda `me`, `history`, `progress`, `leaderboard`, `community` yenilenir |
| Kamera izni reddi | "Ayarları aç" → `Linking.openSettings()`; uygulamaya dönünce izin yeniden kontrol |
| Öğrenci fiş ekranı | açıkken 3 sn'de bir durum sorgusu; `used` gelince 200 ms geçişle "Kullanıldı" görünümü; **tüketme düğmesi yok** |
| Görevli "Kullanımı onayla" | tek dokunuş, ikinci onay penceresi yok (kontrol ekranı zaten onay adımı); istekte `requestId` gönderilir, ağ hatasında "Tekrar dene" aynı `requestId` ile |
| Görevli "Vazgeç" | sunucuya tüketme isteği gitmez; "Vazgeçildi" ekranı |
| Haftalık kart satırı | o kişinin profiline (`userId`) gider; "Tümünü gör" → tam sıralama |
| Tam sıralama | açılışta benim satırıma kaydırılır; aşağı çek → yenile; profilden dönünce aynı kaydırma konumu + açılan satır 1 sn vurgu |
| Profil geri | navbar "‹ Sıralama", Android geri tuşu, iOS kaydırma: hepsi aynı yere döner |
| Yurt seçimi | sadece alt pencereden ve "X Yurdu'nu seç" onayıyla; listede "Seç" düğmesi kaldırılır |
| Organizatör QR ekranı | ekran açıkken parlaklık yüksek ve ekran kararmaz (Expo Go'da destekleniyorsa); katılımcı sayısı 10 sn'de bir |

## 7. Yükleme · boş · hata (özet tablo)

| Ekran | Yükleniyor | Boş | Hata |
|---|---|---|---|
| Organizatör paneli | 3 iskelet kart | "Henüz etkinlik oluşturmadın." + Etkinlik oluştur | ⚠ "Etkinlikler yüklenemedi." + Tekrar dene |
| Etkinlik oluştur | tür alanı iskelet; "Oluşturuluyor…" | "Aktivite türü bulunamadı." (düğme pasif) | alan altı kırmızı metin; sunucu hatasında ⚠ kutu, form korunur |
| Etkinlik QR | 248 px iskelet kare | "Henüz katılan yok." | ⚠ "Katılımcı sayısı güncellenemedi · 14:18 verisi" (QR kalır) |
| QR Tara | "Doğrulanıyor…" | — | S4/S5/S6, geçersiz kod, ağ yok "Bağlantı yok, puan işlenmedi." |
| Etkinlik detayı | 2 satır iskelet | — | ⚠ "Etkinlik açılamadı." + Tekrar dene |
| Fişlerim | 2 iskelet kart | "Henüz fişin yok." + Ödüllere git | ⚠ "Fişler yüklenemedi." + Tekrar dene |
| Görevli fiş kontrol | "Fiş kontrol ediliyor…" | — | kullanılmış, geçersiz QR, yetki yok 🔒, ağ kesintisi |
| Ana ekran haftalık kart | 3 iskelet satır | "Hafta yeni başladı…" + QR okut | kart içinde ⚠ + Tekrar dene |
| Tam sıralama | 8 iskelet satır | aynı boş metin | ⚠ + Tekrar dene; yenileme başarısızsa eski liste + uyarı şeridi |
| Profil | avatar + 5 iskelet | "Henüz doğrulanmış aktivite yok" | ⚠ "Profil açılamadı." + Tekrar dene / Sıralamaya dön |
| Dorm Wars | üst kart + 4 iskelet | "Bu hafta henüz yurt puanı yok." | ⚠ "Yurt sıralaması yüklenemedi." + Tekrar dene |

Kural: durum hiçbir yerde yalnız renkle anlatılmaz; ikon + metin her zaman var.

## 8. Alp'in alanında değişmesi gereken yerler (not)

- `app/(tabs)/vouchers.tsx`: "Kullanıldı olarak işaretle" düğmesini kaldır; "Fişi göster" tam ekran görünümü ekle.
- `app/(tabs)/scan.tsx`: sonuç metni yerine sonuç ekranı (S3–S5), izin reddi ekranı (S6).
- `src/components/Board.tsx`: `key` olarak `userId`; "benim" eşleşmesi `userId`; haftalık kart (H1/H2) ve tam sıralama sayfası; `DormBoard` satırındaki "Seç" düğmesi yerine alt pencere.
- `src/theme.ts`: bölüm 2'deki GEÇİCİ tokenlar.
- Yeni ekranlar: organizatör paneli (rol varsa profil menüsünde), görevli fiş kontrol (rol varsa), üye profili.
